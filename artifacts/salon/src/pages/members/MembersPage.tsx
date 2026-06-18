import { useState } from "react";
import { 
  useListMembers, 
  getListMembersQueryKey, 
  useCreateMember, 
  useUpdateMember, 
  useDeleteMember,
  Member 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { format } from "date-fns";
import { Users, Plus, Edit, Trash2, Search, MoreHorizontal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export function MembersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isSignedIn } = useUser();
  const [searchQuery, setSearchQuery] = useState("");
  
  // Sheet state
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    membershipLevel: "一般會員",
    notes: ""
  });

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<number | null>(null);

  const { data: members, isLoading } = useListMembers({
    query: { queryKey: getListMembersQueryKey() }
  });

  const createMember = useCreateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
        toast({ title: "成功", description: "會員已新增" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法新增會員" })
    }
  });

  const updateMember = useUpdateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
        toast({ title: "成功", description: "會員資料已更新" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法更新會員資料" })
    }
  });

  const deleteMember = useDeleteMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
        toast({ title: "成功", description: "會員已刪除" });
        setIsDeleteDialogOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法刪除會員" })
    }
  });

  const handleOpenCreate = () => {
    setEditingMember(null);
    setFormData({ name: "", phone: "", email: "", membershipLevel: "一般會員", notes: "" });
    setIsSheetOpen(true);
  };

  const handleOpenEdit = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      phone: member.phone,
      email: member.email || "",
      membershipLevel: member.membershipLevel,
      notes: member.notes || ""
    });
    setIsSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      updateMember.mutate({ id: editingMember.id, data: formData });
    } else {
      createMember.mutate({ data: formData });
    }
  };

  const filteredMembers = members?.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-tight">會員管理</h1>
          <p className="text-muted-foreground mt-1">管理顧客資料與會員等級</p>
        </div>
        {isSignedIn && (
          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="h-4 w-4" /> 新增會員
          </Button>
        )}
      </div>

      <div className="flex items-center max-w-md bg-card border border-border/50 rounded-md px-3 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜尋姓名或電話..." 
          className="border-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>姓名</TableHead>
              <TableHead>電話</TableHead>
              <TableHead>等級</TableHead>
              <TableHead>加入時間</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : filteredMembers?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>沒有找到符合的會員</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredMembers?.map((member) => (
                <TableRow key={member.id} className="group">
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      member.membershipLevel === "金卡會員" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" :
                      member.membershipLevel === "銀卡會員" ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" :
                      "bg-primary/10 text-primary"
                    }`}>
                      {member.membershipLevel}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(member.createdAt), "yyyy/MM/dd")}
                  </TableCell>
                  <TableCell>
                    {isSignedIn && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenEdit(member)}>
                          <Edit className="h-4 w-4 mr-2" /> 編輯資料
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          onClick={() => {
                            setMemberToDelete(member.id);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> 刪除會員
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-md border-l-0 shadow-2xl">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-serif">{editingMember ? "編輯會員資料" : "新增會員"}</SheetTitle>
            <SheetDescription>
              {editingMember ? "修改現有會員的詳細資訊" : "填寫新會員的基本資料"}
            </SheetDescription>
          </SheetHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">姓名 <span className="text-destructive">*</span></Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">電話 <span className="text-destructive">*</span></Label>
                <Input 
                  id="phone" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">會員等級</Label>
                <Select value={formData.membershipLevel} onValueChange={(v) => setFormData({...formData, membershipLevel: v})}>
                  <SelectTrigger id="level">
                    <SelectValue placeholder="選擇等級" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="一般會員">一般會員</SelectItem>
                    <SelectItem value="銀卡會員">銀卡會員</SelectItem>
                    <SelectItem value="金卡會員">金卡會員</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">備註</Label>
                <Textarea 
                  id="notes" 
                  rows={4}
                  value={formData.notes} 
                  onChange={e => setFormData({...formData, notes: e.target.value})} 
                  placeholder="客戶偏好、膚質狀況等..."
                />
              </div>
            </div>

            <SheetFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>取消</Button>
              <Button type="submit" disabled={createMember.isPending || updateMember.isPending}>
                {editingMember ? "儲存變更" : "新增會員"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此會員嗎？</AlertDialogTitle>
            <AlertDialogDescription>
              此動作無法復原。這將會永久刪除該會員資料以及相關紀錄。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => memberToDelete && deleteMember.mutate({ id: memberToDelete })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMember.isPending}
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
