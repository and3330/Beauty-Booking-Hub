import { useState } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListServices,
  getListServicesQueryKey,
  useGetMe,
  getGetMeQueryKey,
  useCreateMyAppointment,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { CalendarClock, Clock, LogIn, Check, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const formatPrice = (price: number) => `NT$ ${price.toLocaleString()}`;

const statusLabel: Record<string, string> = {
  pending: "待確認",
  confirmed: "已確認",
  completed: "已完成",
  cancelled: "已取消",
};

export function Booking() {
  const { isSignedIn, isLoaded } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [dateTime, setDateTime] = useState("");
  const [notes, setNotes] = useState("");

  const { data: services, isLoading: loadingServices } = useListServices({
    query: { queryKey: getListServicesQueryKey() },
  });
  const { data: me } = useGetMe({
    query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn },
  });

  const createBooking = useCreateMyAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "預約成功", description: "我們將盡快為您確認預約時間。" });
        setSelectedServiceId(null);
        setDateTime("");
        setNotes("");
      },
      onError: () => {
        toast({ title: "預約失敗", description: "請稍後再試一次。", variant: "destructive" });
      },
    },
  });

  const activeServices = services?.filter((s) => s.active) ?? [];
  const upcoming = (me?.appointments ?? [])
    .filter((a) => new Date(a.appointmentAt) >= new Date() && a.status !== "cancelled")
    .sort((a, b) => +new Date(a.appointmentAt) - +new Date(b.appointmentAt));

  const handleSubmit = () => {
    if (!selectedServiceId || !dateTime) {
      toast({ title: "請完成預約資訊", description: "請選擇服務項目與預約時間。", variant: "destructive" });
      return;
    }
    createBooking.mutate({
      data: {
        serviceId: selectedServiceId,
        appointmentAt: new Date(dateTime).toISOString(),
        notes: notes.trim() || undefined,
      },
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl tracking-tight">線上預約</h1>
        <p className="text-muted-foreground mt-1">選擇喜歡的療程，挑選時段，輕鬆完成預約。</p>
      </div>

      {/* Upcoming appointments */}
      {isSignedIn && upcoming.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-lg">即將到來的預約</h2>
          </div>
          <div className="space-y-2">
            {upcoming.map((apt) => (
              <Card key={apt.id} className="border-border/50 shadow-sm">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium text-foreground">{apt.serviceName ?? "服務項目"}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(apt.appointmentAt), "yyyy/MM/dd HH:mm")}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{statusLabel[apt.status] ?? apt.status}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Service picker */}
      <section className="space-y-3">
        <h2 className="font-serif text-lg">選擇服務</h2>
        {loadingServices ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {activeServices.map((service) => {
              const selected = selectedServiceId === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`text-left rounded-xl border p-4 transition-all ${
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border/50 bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{service.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{service.category}</p>
                    </div>
                    {selected && (
                      <span className="shrink-0 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> {service.durationMinutes} 分鐘
                    </span>
                    <span className="font-medium text-foreground">{formatPrice(service.price)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Booking form */}
      <section className="space-y-4">
        <h2 className="font-serif text-lg">預約時段</h2>
        <Card className="border-border/50 shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="space-y-2">
              <Label htmlFor="datetime">預約日期與時間</Label>
              <input
                id="datetime"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">備註（選填）</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="想告訴我們的需求或偏好"
                rows={3}
              />
            </div>

            {isLoaded && !isSignedIn ? (
              <div className="rounded-lg bg-secondary/60 p-4 text-center space-y-3">
                <p className="text-sm text-muted-foreground">預約前請先登入，以便我們為您保留時段。</p>
                <Button asChild className="rounded-full gap-2">
                  <Link href="/sign-in">
                    <LogIn className="h-4 w-4" /> 登入後預約
                  </Link>
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={createBooking.isPending}
                className="w-full rounded-full gap-2"
              >
                <CalendarClock className="h-4 w-4" />
                {createBooking.isPending ? "送出中..." : "確認預約"}
              </Button>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
