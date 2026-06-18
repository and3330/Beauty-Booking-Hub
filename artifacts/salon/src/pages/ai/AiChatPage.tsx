import { useState, useRef, useEffect } from "react";
import { 
  useListOpenaiConversations, getListOpenaiConversationsQueryKey,
  useGetOpenaiConversation, getGetOpenaiConversationQueryKey,
  useListOpenaiMessages, getListOpenaiMessagesQueryKey,
  useCreateOpenaiConversation, useDeleteOpenaiConversation 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, Send, Plus, Trash2, Loader2, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

export function AiChatPage() {
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedResponse, setStreamedResponse] = useState("");
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: isLoadingConvs } = useListOpenaiConversations({
    query: { queryKey: getListOpenaiConversationsQueryKey() }
  });

  const { data: messages, isLoading: isLoadingMsgs } = useListOpenaiMessages(activeConvId!, {
    query: { 
      queryKey: getListOpenaiMessagesQueryKey(activeConvId!),
      enabled: !!activeConvId 
    }
  });

  // Set initial active conversation
  useEffect(() => {
    if (conversations && conversations.length > 0 && !activeConvId) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamedResponse]);

  const createConv = useCreateOpenaiConversation({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveConvId(data.id);
      }
    }
  });

  const deleteConv = useDeleteOpenaiConversation({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
        setActiveConvId(null);
      }
    }
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeConvId || isStreaming) return;

    const content = input.trim();
    setInput("");
    setIsStreaming(true);
    setStreamedResponse("");

    // Optimistically add user message to cache to feel instant
    const prevMsgs = queryClient.getQueryData(getListOpenaiMessagesQueryKey(activeConvId)) as any[];
    if (prevMsgs) {
      queryClient.setQueryData(getListOpenaiMessagesQueryKey(activeConvId), [
        ...prevMsgs,
        { id: Date.now(), role: "user", content, createdAt: new Date().toISOString() }
      ]);
    }

    try {
      const res = await fetch(`/api/openai/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });

      if (!res.ok) throw new Error("Network response was not ok");
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter(line => line.startsWith("data: "));
        
        for (const line of lines) {
          const data = line.replace("data: ", "");
          if (!data) continue;
          
          try {
            const parsed = JSON.parse(data);
            if (parsed.done) break;
            if (parsed.content) {
              assistantContent += parsed.content;
              setStreamedResponse(assistantContent);
            }
          } catch (e) {
            // ignore parse errors for partial chunks
          }
        }
      }
    } catch (error) {
      console.error("Stream failed:", error);
    } finally {
      setIsStreaming(false);
      setStreamedResponse("");
      queryClient.invalidateQueries({ queryKey: getListOpenaiMessagesQueryKey(activeConvId) });
    }
  };

  const startNewChat = () => {
    createConv.mutate({ data: { title: "美容諮詢 " + new Date().toLocaleTimeString() } });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6 animate-in fade-in duration-500">
      {/* Sidebar for conversations */}
      <div className="w-full md:w-64 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-medium">諮詢紀錄</h2>
          <Button variant="ghost" size="icon" onClick={startNewChat} disabled={createConv.isPending}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex-1 bg-card border border-border/50 rounded-xl overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-2">
            {isLoadingConvs ? (
              <div className="space-y-2 p-2">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : conversations?.length === 0 ? (
              <div className="text-center p-4 text-sm text-muted-foreground mt-4">
                尚無對話紀錄
              </div>
            ) : (
              <div className="space-y-1">
                {conversations?.map(conv => (
                  <div 
                    key={conv.id}
                    className={`flex items-center justify-between p-3 text-sm rounded-md cursor-pointer transition-colors ${
                      activeConvId === conv.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                    }`}
                    onClick={() => setActiveConvId(conv.id)}
                  >
                    <span className="truncate flex-1">{conv.title}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConv.mutate({ id: conv.id });
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-card border border-border/50 rounded-xl overflow-hidden flex flex-col shadow-sm">
        <div className="h-14 border-b border-border/50 flex items-center px-4 bg-muted/20">
          <Sparkles className="h-5 w-5 text-primary mr-2" />
          <span className="font-medium">美業智慧助理</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {!activeConvId ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
              <Bot className="h-12 w-12 mb-4 opacity-20" />
              <p>請選擇左側紀錄，或開啟新對話</p>
            </div>
          ) : isLoadingMsgs ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-[80%] rounded-2xl rounded-tl-sm" />
              <Skeleton className="h-12 w-[60%] ml-auto rounded-2xl rounded-tr-sm" />
            </div>
          ) : (
            <>
              {messages?.length === 0 && !streamedResponse && (
                <div className="text-center p-8 text-muted-foreground">
                  <p>您好！我是您的專屬美容顧問。有什麼關於皮膚保養、療程選擇或沙龍管理的問題嗎？</p>
                </div>
              )}
              
              {messages?.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                      msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'
                    }`}>
                      {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div className={`px-4 py-3 rounded-2xl ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                        : 'bg-muted rounded-tl-sm'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                </div>
              ))}

              {isStreaming && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] flex gap-3">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-muted rounded-tl-sm min-h-[44px]">
                      {streamedResponse ? (
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{streamedResponse}</p>
                      ) : (
                        <div className="flex gap-1 h-full items-center">
                          <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-4 border-t border-border/50 bg-background/50">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="輸入訊息詢問美業知識..." 
              disabled={!activeConvId || isStreaming}
              className="bg-card shadow-sm"
            />
            <Button type="submit" size="icon" disabled={!input.trim() || !activeConvId || isStreaming} className="shadow-sm">
              {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
