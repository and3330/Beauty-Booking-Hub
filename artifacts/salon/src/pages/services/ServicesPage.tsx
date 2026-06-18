import { useState } from "react";
import { 
  useListServices, getListServicesQueryKey,
  useCreateService, useUpdateService, useDeleteService,
  Service 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Scissors, Plus, Edit, Trash2, Search, MoreHorizontal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

export function ServicesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "臉部保養",
    durationMinutes: 60,
    price: 1500,
    active: true
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null);

  const { data: services, isLoading } = useListServices({
    query: { queryKey: getListServicesQueryKey() }
  });

  const createService = useCreateService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "成功", description: "服務項目已新增" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法新增服務" })
    }
  });

  const updateService = useUpdateService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "成功", description: "服務項目已更新" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法更新服務" })
    }
  });

  const deleteService = useDeleteService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "成功", description: "服務項目已刪除" });
        setIsDeleteDialogOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法刪除服務" })
    }
  });

  const handleOpenCreate = () => {
    setEditingService(null);
    setFormData({ name: "", description: "", category: "臉部保養", durationMinutes: 60, price: 1500, active: true });
    setIsSheetOpen(true);
  };

  const handleOpenEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || "",
      category: service.category,
      durationMinutes: service.durationMinutes,
      price: service.price,
      active: service.active
    });
    setIsSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService) {
      updateService.mutate({ id: editingService.id, data: formData });
    } else {
      createService.mutate({ data: formData });
    }
  };

  const filteredServices = services?.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number) => `NT$ ${price.toLocaleString()}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-tight">服務項目</h1>
          <p className="text-muted-foreground mt-1">管理可預約的保養與療程服務</p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" /> 新增服務
        </Button>
      </div>

      <div className="flex items-center max-w-md bg-card border border-border/50 rounded-md px-3 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜尋服務名稱或分類..." 
          className="border-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>服務名稱</TableHead>
              <TableHead>分類</TableHead>
              <TableHead>時長</TableHead>
              <TableHead>價格</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : filteredServices?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                  <Scissors className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>沒有找到符合的服務</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredServices?.map((service) => (
                <TableRow key={service.id} className={`group ${!service.active ? 'opacity-60' : ''}`}>
                  <TableCell className="font-medium">
                    {service.name}
                    {service.description && <div className="text-xs text-muted-foreground font-normal mt-0.5 line-clamp-1">{service.description}</div>}
                  </TableCell>
                  <TableCell>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                      {service.category}
                    </span>
                  </TableCell>
                  <TableCell>{service.durationMinutes} 分鐘</TableCell>
                  <TableCell>{formatPrice(service.price)}</TableCell>
                  <TableCell>
                    {service.active ? 
                      <span className="text-emerald-600 text-sm font-medium">上架中</span> : 
                      <span className="text-muted-foreground text-sm">已下架</span>
                    }
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenEdit(service)}>
                          <Edit className="h-4 w-4 mr-2" /> 編輯服務
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          onClick={() => {
                            setServiceToDelete(service.id);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> 刪除服務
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
            <SheetTitle className="font-serif">{editingService ? "編輯服務項目" : "新增服務項目"}</SheetTitle>
            <SheetDescription>設定服務的名稱、時長與價格</SheetDescription>
          </SheetHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">服務名稱 <span className="text-destructive">*</span></Label>
                <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">分類</Label>
                <Input id="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="例如: 臉部保養、身體SPA" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">時長 (分鐘) <span className="text-destructive">*</span></Label>
                  <Input id="duration" type="number" min={1} value={formData.durationMinutes} onChange={e => setFormData({...formData, durationMinutes: Number(e.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">價格 (NT$) <span className="text-destructive">*</span></Label>
                  <Input id="price" type="number" min={0} value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">詳細說明</Label>
                <Textarea id="description" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="space-y-0.5">
                  <Label>狀態</Label>
                  <p className="text-xs text-muted-foreground">開啟表示顧客可以預約此服務</p>
                </div>
                <Switch checked={formData.active} onCheckedChange={(v) => setFormData({...formData, active: v})} />
              </div>
            </div>

            <SheetFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>取消</Button>
              <Button type="submit" disabled={createService.isPending || updateService.isPending}>
                {editingService ? "儲存變更" : "新增服務"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此服務嗎？</AlertDialogTitle>
            <AlertDialogDescription>這將會永久刪除該服務。如果已有顧客預約此服務，建議將其設為「下架」而非刪除。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => serviceToDelete && deleteService.mutate({ id: serviceToDelete })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteService.isPending}
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
