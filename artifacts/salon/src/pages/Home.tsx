import { Link } from "wouter";
import { useUser } from "@clerk/react";
import {
  useListServices,
  getListServicesQueryKey,
  useListProducts,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import {
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  Package,
  Scissors,
  Users,
  LayoutDashboard,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const formatPrice = (price: number) => `NT$ ${price.toLocaleString()}`;

const bannerUrl = `${import.meta.env.BASE_URL}home-banner.jpg`;

export function Home() {
  const { isSignedIn, user } = useUser();

  const { data: services, isLoading: loadingServices } = useListServices({
    query: { queryKey: getListServicesQueryKey() },
  });
  const { data: products, isLoading: loadingProducts } = useListProducts({
    query: { queryKey: getListProductsQueryKey() },
  });

  const featuredServices = services?.filter((s) => s.active).slice(0, 4);
  const featuredProducts = products?.filter((p) => p.active).slice(0, 4);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl min-h-[340px] sm:min-h-[420px] flex items-end">
        <img
          src={bannerUrl}
          alt="蒔蒔教育學院"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
        <div className="relative z-10 max-w-xl space-y-5 p-8 sm:p-12">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" /> 優雅美業．從容預約
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl leading-tight tracking-tight text-white">
            {isSignedIn
              ? `歡迎回來，${user?.firstName ?? "貴賓"}`
              : "讓美麗的事業，優雅且從容"}
          </h1>
          <p className="text-white/85 leading-relaxed">
            探索我們的專業療程與精選保養品，線上即可輕鬆預約，還有 AI 美容顧問隨時為您解答各種肌膚保養問題。
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild className="rounded-full gap-2">
              <Link href="/appointments">
                <Calendar className="h-4 w-4" /> 立即預約
              </Link>
            </Button>
            <Button asChild variant="secondary" className="rounded-full gap-2">
              <Link href="/ai-chat">
                <Sparkles className="h-4 w-4" /> AI 美容諮詢
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* AI banner */}
      <Link href="/ai-chat" className="block group">
        <Card className="border-border/50 shadow-sm overflow-hidden bg-gradient-to-r from-secondary/40 to-primary/10 hover:shadow-md transition-shadow">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="h-12 w-12 shrink-0 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-foreground">AI 小問答</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">
                有任何保養、膚質或療程的疑問？立即詢問專屬美容顧問。
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
          </CardContent>
        </Card>
      </Link>

      {/* Featured services */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl tracking-tight">熱門服務</h2>
            <p className="text-sm text-muted-foreground mt-1">精選專業療程，呵護您的每一刻</p>
          </div>
          <Link
            href="/appointments"
            className="text-sm text-primary hover:underline flex items-center gap-1 shrink-0"
          >
            預約服務 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loadingServices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : featuredServices && featuredServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredServices.map((service) => (
              <Card
                key={service.id}
                className="border-border/50 shadow-sm hover:shadow-md transition-shadow"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground mb-2">
                        {service.category}
                      </div>
                      <h3 className="font-medium leading-tight">{service.name}</h3>
                      {service.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <Scissors className="h-5 w-5 text-primary/40 shrink-0" />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> {service.durationMinutes} 分鐘
                    </span>
                    <span className="font-semibold text-primary">{formatPrice(service.price)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground py-8 text-center">目前尚無上架服務</p>
        )}
      </section>

      {/* Featured products */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl tracking-tight">精選商品</h2>
            <p className="text-sm text-muted-foreground mt-1">嚴選保養好物，延續沙龍級呵護</p>
          </div>
          <Link
            href="/products"
            className="text-sm text-primary hover:underline flex items-center gap-1 shrink-0"
          >
            全部商品 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : featuredProducts && featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <Link key={product.id} href="/products" className="group">
                <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow overflow-hidden h-full flex flex-col">
                  <div className="aspect-square bg-muted relative flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                    )}
                  </div>
                  <CardContent className="p-3 flex-1 flex flex-col">
                    <h3 className="text-sm font-medium leading-tight line-clamp-2">{product.name}</h3>
                    <span className="mt-auto pt-2 font-semibold text-primary text-sm">
                      {formatPrice(product.price)}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground py-8 text-center">目前尚無上架商品</p>
        )}
      </section>

      {/* Admin quick links */}
      {isSignedIn && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl tracking-tight">管理專區</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { href: "/dashboard", label: "管理後台", icon: LayoutDashboard },
              { href: "/appointments", label: "預約管理", icon: Calendar },
              { href: "/members", label: "會員管理", icon: Users },
              { href: "/services", label: "服務項目", icon: Scissors },
              { href: "/products", label: "商品上架", icon: Package },
            ].map((item) => (
              <Link key={item.href} href={item.href}>
                <Card className="border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
                  <CardContent className="flex flex-col items-center justify-center gap-2 py-6 text-center">
                    <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium">{item.label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
