import { useState } from "react";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { Package, Search, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const formatPrice = (price: number) => `NT$ ${price.toLocaleString()}`;

export function ProductsBrowse() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: products, isLoading } = useListProducts({
    query: { queryKey: getListProductsQueryKey() },
  });

  const filtered = (products ?? [])
    .filter((p) => p.active)
    .filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl tracking-tight">嚴選商品</h1>
        <p className="text-muted-foreground mt-1">為您精心挑選的保養品與美業周邊。</p>
      </div>

      <div className="flex items-center max-w-md bg-card border border-border/50 rounded-full px-4 shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜尋商品名稱或分類..."
          className="border-0 shadow-none focus-visible:ring-0"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-card border border-border/50 rounded-xl shadow-sm">
          <Package className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
          <h3 className="text-lg font-medium">目前沒有商品</h3>
          <p className="text-muted-foreground max-w-sm mt-2">敬請期待我們即將上架的精選商品。</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <Card
              key={product.id}
              className="overflow-hidden flex flex-col group border-border/50 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-muted relative flex items-center justify-center overflow-hidden">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                )}
              </div>
              <CardContent className="p-4 flex-1 flex flex-col">
                <h3 className="font-medium leading-tight line-clamp-2">{product.name}</h3>
                <div className="text-xs text-muted-foreground mt-1">{product.category}</div>
                {product.description && (
                  <p className="text-sm text-muted-foreground/80 mt-2 line-clamp-2">
                    {product.description}
                  </p>
                )}
                <div className="mt-auto pt-4">
                  <span className="font-semibold text-primary">{formatPrice(product.price)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
