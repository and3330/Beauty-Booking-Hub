import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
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
  LogOut,
  Menu,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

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

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
      <img
        src={`${import.meta.env.BASE_URL}logo-shishi.webp`}
        alt="蒔蒔教育學院 SHI SHI SCHOOL"
        className="h-7 w-auto dark:invert dark:brightness-0 dark:contrast-200"
      />
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const [location] = useLocation();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = isActive(location, item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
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
  );
}

function UserMenu({ email }: { email?: string | null }) {
  const { user } = useUser();
  const { signOut } = useClerk();

  const handleSignOut = () => {
    signOut(() => {
      window.location.href = basePath || "/";
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="開啟管理員選單">
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt={user.fullName ?? "管理員"}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-medium">
              {(user?.firstName ?? email ?? "管")
                .slice(0, 1)
                .toUpperCase()}
            </div>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">
          {user?.fullName ?? email ?? "管理員"}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/me">
            <UserRound className="h-4 w-4 mr-2" /> 我的會員
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" /> 返回前台
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" /> 登出
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useUser();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
    <div className="min-h-[100dvh] bg-muted/30">
      <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:w-60 border-r border-border/50 bg-card">
        <div className="px-5 py-5 border-b border-border/50">
          <Brand />
          <p className="mt-3 font-serif text-base">管理後台</p>
          {me?.email && (
            <p className="text-xs text-muted-foreground truncate">{me.email}</p>
          )}
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <NavLinks />
        </div>
        <div className="px-3 py-4 border-t border-border/50">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> 返回前台
          </Link>
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-40 h-14 border-b border-border/50 bg-card/80 backdrop-blur-md">
          <div className="h-full px-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label="開啟選單"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <SheetTitle className="sr-only">管理後台選單</SheetTitle>
                  <div className="px-5 py-5 border-b border-border/50">
                    <Brand />
                    <p className="mt-3 font-serif text-base">管理後台</p>
                    {me?.email && (
                      <p className="text-xs text-muted-foreground truncate">{me.email}</p>
                    )}
                  </div>
                  <div className="px-3 py-4">
                    <NavLinks onNavigate={() => setMobileNavOpen(false)} />
                  </div>
                  <div className="px-3 pt-2 border-t border-border/50">
                    <Link
                      href="/"
                      onClick={() => setMobileNavOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" /> 返回前台
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
              <div className="md:hidden">
                <Brand />
              </div>
            </div>
            <UserMenu email={me?.email} />
          </div>
        </header>

        <main className="min-w-0">
          <div className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
