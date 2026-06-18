import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import {
  Sparkles,
  CalendarClock,
  LogIn,
  LayoutDashboard,
  History,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const statusMap: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  pending: {
    label: "待確認",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    icon: Clock,
  },
  confirmed: {
    label: "已確認",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    icon: CheckCircle2,
  },
  completed: {
    label: "已完成",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "已取消",
    className: "bg-muted text-muted-foreground",
    icon: XCircle,
  },
};

function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status] ?? statusMap.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.className}`}>
      <Icon className="h-3 w-3" /> {s.label}
    </span>
  );
}

export function MyPage() {
  const { isSignedIn, user, isLoaded } = useUser();
  const { data: me, isLoading } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn },
  });

  if (isLoaded && !isSignedIn) {
    return (
      <div className="max-w-md mx-auto text-center space-y-6 py-12 animate-in fade-in duration-500">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
          <LogIn className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl">會員專區</h1>
          <p className="text-muted-foreground">
            登入後即可查看您的累積點數與服務紀錄，並輕鬆管理預約。
          </p>
        </div>
        <Button asChild className="rounded-full gap-2">
          <Link href="/sign-in">
            <LogIn className="h-4 w-4" /> 登入 / 註冊
          </Link>
        </Button>
      </div>
    );
  }

  const appointments = me?.appointments ?? [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile + points */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Card className="border-border/50 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            {user?.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={user.fullName ?? "會員"}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="h-14 w-14 rounded-full bg-primary/15 text-primary flex items-center justify-center text-lg font-medium">
                {(user?.firstName ?? me?.name ?? "會").slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">
                {user?.fullName ?? me?.name ?? "會員"}
              </p>
              <p className="text-sm text-muted-foreground truncate">
                {me?.email ?? user?.primaryEmailAddress?.emailAddress}
              </p>
              {me?.member?.membershipLevel && (
                <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                  {me.member.membershipLevel}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm overflow-hidden bg-gradient-to-br from-primary/15 to-secondary/40">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">累積點數</span>
            </div>
            {isLoading ? (
              <Skeleton className="mt-3 h-9 w-24" />
            ) : (
              <p className="mt-2 font-serif text-4xl tracking-tight text-foreground">
                {(me?.points ?? 0).toLocaleString()}
                <span className="ml-1 text-base text-muted-foreground">點</span>
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">點數規則將於日後公布</p>
          </CardContent>
        </Card>
      </section>

      {me?.isAdmin && (
        <Card className="border-border/50 shadow-sm">
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-foreground">管理後台</p>
                <p className="text-sm text-muted-foreground">管理會員、預約與商品</p>
              </div>
            </div>
            <Button asChild variant="secondary" className="rounded-full">
              <Link href="/admin">進入後台</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Service history */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          <h2 className="font-serif text-xl">服務紀錄</h2>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <Card className="border-dashed border-border/60 shadow-none">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <CalendarClock className="h-10 w-10 text-muted-foreground/60" />
              <p className="text-muted-foreground">尚無服務紀錄</p>
              <Button asChild className="rounded-full gap-2">
                <Link href="/appointments">
                  <CalendarClock className="h-4 w-4" /> 立即預約
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt) => (
              <Card key={apt.id} className="border-border/50 shadow-sm">
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {apt.serviceName ?? "服務項目"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(apt.appointmentAt), "yyyy/MM/dd HH:mm")}
                    </p>
                    {apt.notes && (
                      <p className="text-sm text-muted-foreground/80 mt-0.5 line-clamp-1">
                        備註：{apt.notes}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={apt.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
