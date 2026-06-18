import { useState } from "react";
import { 
  useListProducts, getListProductsQueryKey,
  useCreateProduct, useUpdateProduct, useDeleteProduct,
  Product 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Package, Plus, Edit, Trash2, Search, MoreHorizontal, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "保養品",
    price: 1000,
    stock: 10,
    imageUrl: "",
    active: true
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);

  const { data: products, isLoading } = useListProducts({
    query: { queryKey: getListProductsQueryKey() }
  });

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "成功", description: "商品已新增" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法新增商品" })
    }
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "成功", description: "商品已更新" });
        setIsSheetOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法更新商品" })
    }
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "成功", description: "商品已刪除" });
        setIsDeleteDialogOpen(false);
      },
      onError: () => toast({ variant: "destructive", title: "錯誤", description: "無法刪除商品" })
    }
  });

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({ name: "", description: "", category: "保養品", price: 1000, stock: 10, imageUrl: "", active: true });
    setIsSheetOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      category: product.category,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || "",
      active: product.active
    });
    setIsSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct.mutate({ id: editingProduct.id, data: formData });
    } else {
      createProduct.mutate({ data: formData });
    }
  };

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number) => `NT$ ${price.toLocaleString()}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif tracking-tight">商品上架</h1>
          <p className="text-muted-foreground mt-1">管理實體保養品與周邊商品庫存</p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" /> 新增商品
        </Button>
      </div>

      <div className="flex items-center max-w-md bg-card border border-border/50 rounded-md px-3 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜尋商品名稱或分類..." 
          className="border-0 shadow-none focus-visible:ring-0"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : filteredProducts?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border/50 rounded-xl shadow-sm">
          <Package className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
          <h3 className="text-lg font-medium">沒有找到商品</h3>
          <p className="text-muted-foreground max-w-sm mt-2">您可以點擊右上方的新增按鈕來上架新的商品。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts?.map(product => (
            <Card key={product.id} className={`overflow-hidden flex flex-col group border-border/50 shadow-sm hover:shadow-md transition-shadow ${!product.active ? 'opacity-70' : ''}`}>
              <div className="aspect-square bg-muted relative flex items-center justify-center overflow-hidden">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                )}
                {!product.active && (
                  <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="bg-background px-3 py-1 rounded-full text-xs font-medium shadow-sm">已下架</span>
                  </div>
                )}
                {product.stock <= 5 && product.active && (
                  <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground px-2 py-0.5 rounded text-[10px] font-bold">
                    庫存緊張
                  </div>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full shadow-sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleOpenEdit(product)}>
                        <Edit className="h-4 w-4 mr-2" /> 編輯商品
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                        onClick={() => {
                          setProductToDelete(product.id);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" /> 刪除商品
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardContent className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <h3 className="font-medium text-lg leading-tight line-clamp-2">{product.name}</h3>
                </div>
                <div className="text-xs text-muted-foreground mb-3">{product.category}</div>
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-border/50">
                  <span className="font-semibold text-primary">{formatPrice(product.price)}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">庫存 {product.stock}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-md border-l-0 shadow-2xl">
          <SheetHeader className="mb-6">
            <SheetTitle className="font-serif">{editingProduct ? "編輯商品" : "新增商品"}</SheetTitle>
            <SheetDescription>設定商品的基本資訊、庫存與價格</SheetDescription>
          </SheetHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">商品名稱 <span className="text-destructive">*</span></Label>
                <Input id="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">分類</Label>
                <Input id="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="例如: 洗面乳、精華液" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">價格 (NT$) <span className="text-destructive">*</span></Label>
                  <Input id="price" type="number" min={0} value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">庫存數量 <span className="text-destructive">*</span></Label>
                  <Input id="stock" type="number" min={0} value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">商品圖片 URL</Label>
                <Input id="imageUrl" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://..." />
                {formData.imageUrl && (
                  <div className="mt-2 w-full h-32 bg-muted rounded-md overflow-hidden flex items-center justify-center border border-border">
                    <img src={formData.imageUrl} alt="預覽" className="max-h-full max-w-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">詳細說明</Label>
                <Textarea id="description" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="space-y-0.5">
                  <Label>上架狀態</Label>
                  <p className="text-xs text-muted-foreground">開啟表示顧客可以看到此商品</p>
                </div>
                <Switch checked={formData.active} onCheckedChange={(v) => setFormData({...formData, active: v})} />
              </div>
            </div>

            <SheetFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>取消</Button>
              <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending}>
                {editingProduct ? "儲存變更" : "新增商品"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要刪除此商品嗎？</AlertDialogTitle>
            <AlertDialogDescription>這將會永久刪除該商品。建議將其設為「下架」以保留歷史紀錄。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => productToDelete && deleteProduct.mutate({ id: productToDelete })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteProduct.isPending}
            >
              確認刪除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
