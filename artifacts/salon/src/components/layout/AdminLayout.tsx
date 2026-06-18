import { Link, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Scissors,
  Package,
  ArrowLeft,
  ShieldAlert,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { href: "/admin", label: "總覽", icon: LayoutDashboard, exact: true },
  { href: "/admin/members", label: "會員管理", icon: Users },
  { href: "/admin/appointments", label: "預約管理", icon: Calendar },
  { href: "/admin/services", label: "服務項目", icon: Scissors },
  { href: "/admin/products", label: "商品上架", icon: Package },
];

function isActive(location: string, href: string, exact?: boolean) {
  if (exact) return location === href;
  return location === href || location.startsWith(`${href}/`);
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center space-y-6">{children}</div>
    </div>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { isSignedIn, isLoaded } = useUser();
  const { data: me, isLoading } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn },
  });

  if (isLoaded && !isSignedIn) {
    return (
      <Centered>
        <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
          <LogIn className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl">管理後台</h1>
          <p className="text-muted-foreground">請以管理員帳號登入後再進入後台。</p>
        </div>
        <div className="flex flex-col gap-2">
          <Button asChild className="rounded-full gap-2">
            <Link href="/sign-in">
              <LogIn className="h-4 w-4" /> 登入
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" /> 返回前台
            </Link>
          </Button>
        </div>
      </Centered>
    );
  }

  if (!isLoaded || (isSignedIn && isLoading)) {
    return (
      <Centered>
        <Skeleton className="mx-auto h-16 w-16 rounded-2xl" />
        <Skeleton className="mx-auto h-6 w-40" />
        <Skeleton className="mx-auto h-4 w-56" />
      </Centered>
    );
  }

  if (!me?.isAdmin) {
    return (
      <Centered>
        <div className="mx-auto h-16 w-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl">無權限存取</h1>
          <p className="text-muted-foreground">此後台僅限管理員使用。如有需要請聯絡管理員。</p>
        </div>
        <Button asChild variant="secondary" className="rounded-full gap-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> 返回前台
          </Link>
        </Button>
      </Centered>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-muted/30 flex flex-col md:flex-row">
      <aside className="md:w-60 md:shrink-0 border-b md:border-b-0 md:border-r border-border/50 bg-card md:min-h-[100dvh]">
        <div className="px-4 py-5 hidden md:block">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" /> 返回前台
          </Link>
          <p className="mt-4 font-serif text-lg">管理後台</p>
          {me?.email && <p className="text-xs text-muted-foreground truncate">{me.email}</p>}
        </div>
        <nav className="flex md:flex-col gap-1 px-2 py-2 md:py-0 overflow-x-auto">
          {NAV.map((item) => {
            const active = isActive(location, item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</div>
      </main>
    </div>
  );
}
