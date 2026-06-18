import { Link } from "wouter";
import { Flower2 } from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      <header className="px-6 h-20 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center gap-2 text-primary">
          <Flower2 className="h-6 w-6" />
          <span className="font-serif text-xl font-medium text-foreground tracking-wide">Serene Salon</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2">
            登入
          </Link>
          <Link href="/sign-up" className="text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors px-5 py-2.5 rounded-full shadow-sm">
            免費註冊
          </Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-4">
            全新升級的美業預約體驗
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif text-foreground leading-[1.1] tracking-tight">
            讓美麗的事業<br/>
            <span className="text-primary italic">優雅且從容</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            專為高質感沙龍、美容、SPA打造的營運管理與預約平台。將繁瑣的店務化繁為簡，讓您能專注於帶給顧客最美好的服務。
          </p>
          
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up" className="w-full sm:w-auto text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-all px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              立即開始使用
            </Link>
            <Link href="/sign-in" className="w-full sm:w-auto text-base font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all px-8 py-4 rounded-full">
              已有帳號？登入
            </Link>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/50">
        <p>© {new Date().getFullYear()} Serene Salon 預約管理系統. 讓美業管理更簡單.</p>
      </footer>
    </div>
  );
}
