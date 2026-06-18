import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import {
  Home,
  Calendar,
  Package,
  UserRound,
  Sparkles,
  LayoutDashboard,
  LogOut,
  LogIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const TABS = [
  { href: "/", label: "首頁", icon: Home },
  { href: "/appointments", label: "預約", icon: Calendar },
  { href: "/products", label: "商品", icon: Package },
  { href: "/me", label: "會員", icon: UserRound },
];

function isActive(location: string, href: string) {
  if (href === "/") return location === "/";
  return location === href || location.startsWith(`${href}/`);
}

function TopBar() {
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const { data: me } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn },
  });
  const isAdmin = !!me?.isAdmin;

  const handleSignOut = () => {
    signOut(() => {
      window.location.href = basePath || "/";
    });
  };

  return (
    <header className="h-14 border-b border-border/50 bg-card/80 backdrop-blur-md sticky top-0 z-40">
      <div className="mx-auto max-w-5xl h-full px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
          <img
            src={`${import.meta.env.BASE_URL}logo-shishi.webp`}
            alt="蒔蒔教育學院 SHI SHI SCHOOL"
            className="h-8 w-auto dark:invert dark:brightness-0 dark:contrast-200"
          />
        </Link>

        <div className="flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Link href="/ai-chat">
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">AI 小問答</span>
            </Link>
          </Button>

          {isSignedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  {user?.imageUrl ? (
                    <img
                      src={user.imageUrl}
                      alt={user.fullName ?? "會員"}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-medium">
                      {(user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? "會")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">
                  {user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? "會員"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/me">
                    <UserRound className="h-4 w-4 mr-2" /> 我的會員
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <LayoutDashboard className="h-4 w-4 mr-2" /> 管理後台
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-2" /> 登出
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" className="gap-1.5 rounded-full">
              <Link href="/sign-in">
                <LogIn className="h-4 w-4" /> 登入
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border/50 bg-card/90 backdrop-blur-md">
      <div className="mx-auto max-w-md grid grid-cols-4">
        {TABS.map((tab) => {
          const active = isActive(location, tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs transition-colors ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon
                className={`h-5 w-5 transition-transform ${active ? "scale-110" : ""}`}
              />
              <span className={active ? "font-medium" : ""}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <TopBar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-5xl px-4 py-6 pb-28">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
