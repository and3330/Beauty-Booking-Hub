import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Users, Package, Scissors, TrendingUp, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export function Dashboard() {
  const { data: summary, isLoading, isError } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <h1 className="text-3xl font-serif tracking-tight">管理後台</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-96 rounded-xl mt-6" />
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <TrendingUp className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-medium">無法載入儀表板數據</h2>
        <p className="text-muted-foreground">請稍後再試或聯繫系統管理員。</p>
      </div>
    );
  }

  const statCards = [
    { title: "總會員數", value: summary.memberCount, icon: Users, desc: "登記的會員總數", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/20" },
    { title: "本月預約", value: summary.appointmentCount, icon: Calendar, desc: "全部預約紀錄", color: "text-primary", bg: "bg-primary/10" },
    { title: "即將到來", value: summary.upcomingAppointmentCount, icon: Clock, desc: "尚未完成的預約", color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/20" },
    { title: "服務與商品", value: summary.serviceCount + summary.productCount, icon: Package, desc: "架上的服務與商品數", color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/20" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif tracking-tight">管理後台</h1>
          <p className="text-muted-foreground mt-1">歡迎回來！這是您沙龍的營運概況。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className={`p-2 rounded-full ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>近期預約</CardTitle>
            <CardDescription>即將到來的客戶預約列表</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.recentAppointments.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Calendar className="h-10 w-10 mx-auto mb-3 opacity-20" />
                <p>目前沒有近期預約</p>
              </div>
            ) : (
              <div className="space-y-4">
                {summary.recentAppointments.map(apt => (
                  <div key={apt.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {apt.memberName?.[0] || "?"}
                      </div>
                      <div>
                        <div className="font-medium">{apt.memberName}</div>
                        <div className="text-sm text-muted-foreground">{apt.serviceName}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-sm">
                        {format(new Date(apt.appointmentAt), "MM/dd HH:mm")}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {apt.status === "pending" ? "待確認" : apt.status === "confirmed" ? "已確認" : apt.status === "completed" ? "已完成" : "已取消"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>預約狀態分佈</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mt-2">
              {summary.appointmentsByStatus.map(stat => (
                <div key={stat.status} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {stat.status === "pending" ? "待確認" : stat.status === "confirmed" ? "已確認" : stat.status === "completed" ? "已完成" : "已取消"}
                  </span>
                  <span className="font-medium">{stat.count}</span>
                </div>
              ))}
              {summary.appointmentsByStatus.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-4">暫無數據</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
