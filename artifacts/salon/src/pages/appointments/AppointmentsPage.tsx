import { useState } from "react";
import { 
  useListAppointments, getListAppointmentsQueryKey,
  useListMembers, getListMembersQueryKey,
  useListServices, getListServicesQueryKey,
  useCreateAppointment, useUpdateAppointment, useDeleteAppointment,
  Appointment 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Calendar, Plus, Edit, Trash2, MoreHorizontal, CheckCircle2, Clock, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export function AppointmentsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  
  const [formData, setFormData] = useState({
    memberId: 0,
    serviceId: 0,
    appointmentAt: "",
    status: "pending",
    notes: ""
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [aptToDelete, setAptToDelete] = useState<number | null>(null);

  const { data: appointments, isLoading: isLoadingApt } = useListAppointments({
    query: { queryKey: getListAppointmentsQueryKey() }
  });

  const { data: members } = useListMembers({ query: { queryKey: getListMembersQueryKey() } });
  const { data: services } = useListServices({ query: { queryKey: getListServicesQueryKey() } });

  const createApt = useCreateAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        toast({ title: "成功", description: "預約已建立" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法建立預約" })
    }
  });

  const updateApt = useUpdateAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        toast({ title: "成功", description: "預約已更新" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法更新預約" })
    }
  });

  const deleteApt = useDeleteAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        toast({ title: "成功", description: "預約已刪除" });
        setIsDeleteDialogOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法刪除預約" })
    }
  });

  const updateStatus = (id: number, status: string) => {
    updateApt.mutate({ id, data: { status } });
  };

  const handleOpenCreate = () => {
    setEditingApt(null);
    setFormData({ 
      memberId: members?.[0]?.id || 0, 
      serviceId: services?.[0]?.id || 0, 
      appointmentAt: new Date().toISOString().slice(0, 16), 
      status: "pending", 
      notes: "" 
    });
    setIsSheetOpen(true);
  };

  const handleOpenEdit = (apt: Appointment) => {
    setEditingApt(apt);
    setFormData({
      memberId: apt.memberId,
      serviceId: apt.serviceId,
      appointmentAt: new Date(apt.appointmentAt).toISOString().slice(0, 16),
      status: apt.status,
      notes: apt.notes || ""
    });
    setIsSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      appointmentAt: new Date(formData.appointmentAt).toISOString()
    };

    if (editingApt) {
      updateApt.mutate({ id: editingApt.id, data });
    } else {
      createApt.mutate({ data });
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "pending": return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"><Clock className="h-3 w-3" /> 待確認</span>;
      case "confirmed": return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"><CheckCircle2 className="h-3 w-3" /> 已確認</span>;
      case "completed": return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"><CheckCircle2 className="h-3 w-3" /> 已完成</span>;
      case "cancelled": return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground"><XCircle className="h-3 w-3" /> 已取消</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-tight">預約管理</h1>
          <p className="text-muted-foreground mt-1">安排與追蹤客戶預約行程</p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" /> 新增預約
        </Button>
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>時間</TableHead>
              <TableHead>會員</TableHead>
              <TableHead>服務項目</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingApt ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : appointments?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                  <Calendar className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>目前沒有任何預約紀錄</p>
                </TableCell>
              </TableRow>
            ) : (
              appointments?.map((apt) => (
                <TableRow key={apt.id} className="group">
                  <TableCell className="font-medium whitespace-nowrap">
                    {format(new Date(apt.appointmentAt), "yyyy/MM/dd HH:mm")}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{apt.memberName}</div>
                  </TableCell>
                  <TableCell>{apt.serviceName}</TableCell>
                  <TableCell>{getStatusBadge(apt.status)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {apt.status === "pending" && (
                          <DropdownMenuItem onClick={() => updateStatus(apt.id, "confirmed")}>
                            <CheckCircle2 className="h-4 w-4 mr-2 text-blue-500" /> 確認預約
                          </DropdownMenuItem>
                        )}
                        {apt.status === "confirmed" && (
                          <DropdownMenuItem onClick={() => updateStatus(apt.id, "completed")}>
                            <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> 標記為完成
                          </DropdownMenuItem>
                        )}
                        {apt.status !== "cancelled" && (
                          <DropdownMenuItem onClick={() => updateStatus(apt.id, "cancelled")}>
                            <XCircle className="h-4 w-4 mr-2 text-muted-foreground" /> 取消預約
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleOpenEdit(apt)}>
                          <Edit className="h-4 w-4 mr-2" /> 編輯內容
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          onClick={() => {
                            setAptToDelete(apt.id);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> 刪除紀錄
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
            <SheetTitle className="font-serif">{editingApt ? "編輯預約" : "新增預約"}</SheetTitle>
            <SheetDescription>安排會員的美容或保養時段</SheetDescription>
          </SheetHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="memberId">會員 <span className="text-destructive">*</span></Label>
                <Select value={formData.memberId.toString()} onValueChange={(v) => setFormData({...formData, memberId: Number(v)})}>
                  <SelectTrigger id="memberId">
                    <SelectValue placeholder="選擇會員" />
                  </SelectTrigger>
                  <SelectContent>
                    {members?.map(m => (
                      <SelectItem key={m.id} value={m.id.toString()}>{m.name} ({m.phone})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="serviceId">服務項目 <span className="text-destructive">*</span></Label>
                <Select value={formData.serviceId.toString()} onValueChange={(v) => setFormData({...formData, serviceId: Number(v)})}>
                  <SelectTrigger id="serviceId">
                    <SelectValue placeholder="選擇服務" />
                  </SelectTrigger>
                  <SelectContent>
                    {services?.map(s => (
                      <SelectItem key={s.id} value={s.id.toString()}>{s.name} ({s.durationMinutes}分)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="appointmentAt">預約時間 <span className="text-destructive">*</span></Label>
                <Input 
                  id="appointmentAt" 
                  type="datetime-local" 
                  value={formData.appointmentAt} 
                  onChange={e => setFormData({...formData, appointmentAt: e.target.value})} 
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">狀態</Label>
                <Select value={formData.status} onValueChange={(v) => setFormData({...formData, status: v})}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">待確認</SelectItem>
                    <SelectItem value="confirmed">已確認</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                    <SelectItem value="cancelled">已取消</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">備註</Label>
                <Textarea id="notes" rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
            </div>

            <SheetFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>取消</Button>
              <Button type="submit" disabled={createApt.isPending || updateApt.isPending || !formData.memberId || !formData.serviceId}>
                {editingApt ? "儲存變更" : "新增預約"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此預約嗎？</AlertDialogTitle>
            <AlertDialogDescription>這將會永久刪除該預約紀錄。如果顧客只是無法前來，建議將狀態改為「已取消」。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => aptToDelete && deleteApt.mutate({ id: aptToDelete })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteApt.isPending}
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
