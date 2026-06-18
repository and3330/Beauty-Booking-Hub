import { ClerkProvider } from "@clerk/react";
import { dark, shadcn } from "@clerk/themes";
import { useTheme } from "next-themes";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { publishableKeyFromHost } from "@clerk/react/internal";

import { queryClient } from "./lib/queryClient";
import { ClerkQueryClientCacheInvalidator } from "./lib/clerk-utils";
import NotFound from "@/pages/not-found";
import { Home } from "@/pages/Home";
import { SignInPage } from "@/pages/auth/SignIn";
import { SignUpPage } from "@/pages/auth/SignUp";

import { AppLayout } from "@/components/layout/AppLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { MyPage } from "@/pages/MyPage";
import { Booking } from "@/pages/Booking";
import { ProductsBrowse } from "@/pages/ProductsBrowse";
import { Dashboard } from "@/pages/dashboard/Dashboard";
import { MembersPage } from "@/pages/members/MembersPage";
import { AppointmentsPage } from "@/pages/appointments/AppointmentsPage";
import { ServicesPage } from "@/pages/services/ServicesPage";
import { ProductsPage } from "@/pages/products/ProductsPage";
import { AiChatPage } from "@/pages/ai/AiChatPage";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const logoImageUrl = `${window.location.origin}${basePath}/logo.svg`;

function stripBase(path: string, base: string) {
  if (!base) return path;
  if (path.startsWith(base)) {
    const stripped = path.slice(base.length);
    return stripped === "" ? "/" : stripped;
  }
  return path;
}

function CustomerApp() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/appointments" component={Booking} />
        <Route path="/products" component={ProductsBrowse} />
        <Route path="/me" component={MyPage} />
        <Route path="/ai-chat" component={AiChatPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function AdminApp() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={Dashboard} />
        <Route path="/admin/members" component={MembersPage} />
        <Route path="/admin/appointments" component={AppointmentsPage} />
        <Route path="/admin/services" component={ServicesPage} />
        <Route path="/admin/products" component={ProductsPage} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function AppContent() {
  return (
    <Switch>
      <Route path="/sign-in/*?">
        <SignInPage basePath={basePath} />
      </Route>
      <Route path="/sign-up/*?">
        <SignUpPage basePath={basePath} />
      </Route>

      <Route path="/admin/:rest*">
        <AdminApp />
      </Route>

      <Route>
        <CustomerApp />
      </Route>
    </Switch>
  );
}

export default function App() {
  const { theme } = useTheme();
  const [, setLocation] = useLocation();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <ClerkProvider
            publishableKey={clerkPubKey}
            proxyUrl={clerkProxyUrl}
            signInUrl={`${basePath}/sign-in`}
            signUpUrl={`${basePath}/sign-up`}
            localization={{
              signIn: {
                start: {
                  title: "歡迎回來",
                  subtitle: "登入您的美業預約系統帳號",
                },
              },
              signUp: {
                start: {
                  title: "建立帳號",
                  subtitle: "註冊以開始使用美業預約系統",
                },
              },
              formFieldLabel__emailAddress: "電子郵件",
              formFieldLabel__password: "密碼",
              formButtonPrimary: "繼續",
              dividerText: "或",
            }}
            routerPush={(to) => setLocation(stripBase(to, basePath))}
            routerReplace={(to) => setLocation(stripBase(to, basePath), { replace: true })}
            appearance={{
              theme: theme === "dark" ? dark : shadcn,
              cssLayerName: "clerk",
              variables: {
                colorPrimary: "hsl(29 53% 64%)",
                fontFamily: "Outfit, Noto Sans TC, sans-serif",
                borderRadius: "0.75rem",
              },
              options: {
                logoPlacement: "inside" as const,
                logoLinkUrl: basePath || "/",
                logoImageUrl,
              },
            }}
          >
            <ClerkQueryClientCacheInvalidator />
            <AppContent />
          </ClerkProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
