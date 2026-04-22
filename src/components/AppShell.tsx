import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  GitMerge,
  Database,
  PieChart,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UrbanicLogo } from "@/components/UrbanicLogo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/ai-studio", label: "AI Studio", icon: MessageSquare, badge: "New" },
  { to: "/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboards", label: "Dashboards", icon: PieChart },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/reconciliation", label: "Reconciliation", icon: GitMerge, badge: "247" },
  { to: "/data-sources", label: "Data Sources", icon: Database },
];

const titleMap: Record<string, { title: string; sub: string }> = {
  "/ai-studio": { title: "AI Studio", sub: "Conversational analytics grounded in your reconciled data" },
  "/overview": { title: "Overview", sub: "Real-time pulse across CRM, WMS and HSN" },
  "/dashboards": { title: "Dashboards", sub: "Live operational and financial dashboards" },
  "/reports": { title: "Reports", sub: "Configured templates and saved working methodology" },
  "/reconciliation": { title: "Reconciliation", sub: "PG · COD · Last-mile cost — automated nightly" },
  "/data-sources": { title: "Data Sources", sub: "Ingestion health and unified schema" },
};

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meta = titleMap[location.pathname] ?? { title: "Urbanic FinOps", sub: "" };

  const onLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <aside className="flex flex-col h-full w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center shadow-glow">
              <span className="font-display text-lg font-bold text-accent-foreground">u</span>
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-tight text-sidebar-foreground">urbanic</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/60">FinOps Studio</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        <div className="px-2 py-1.5 text-[10px] uppercase tracking-wider text-sidebar-foreground/50 font-semibold">
          Workspace
        </div>
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                  : "text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn("h-[18px] w-[18px] shrink-0", isActive && "text-accent")} />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.5 rounded-md",
                      item.badge === "New"
                        ? "bg-accent text-accent-foreground"
                        : "bg-sidebar-foreground/10 text-sidebar-foreground/80",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-sidebar-border space-y-1">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50">
          <Settings className="h-[18px] w-[18px]" /> Settings
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50">
          <HelpCircle className="h-[18px] w-[18px]" /> Help & docs
        </button>
        <div className="mt-3 rounded-lg bg-sidebar-accent/40 p-3 ring-1 ring-sidebar-border">
          <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/50 font-semibold">Tier</div>
          <div className="text-sm font-semibold text-sidebar-foreground mt-0.5">Enterprise · Slikk AI</div>
          <div className="text-[11px] text-sidebar-foreground/60 mt-1">3 sources · unlimited seats</div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">{sidebar}</div>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative">{sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30">
          <div className="h-full px-4 lg:px-8 flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>FinOps Studio</span>
                <span>/</span>
                <span className="text-foreground font-medium">{meta.title}</span>
              </div>
              <h1 className="font-display text-lg font-semibold tracking-tight truncate">{meta.title}</h1>
            </div>

            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/60 border border-border min-w-[280px] text-sm text-muted-foreground">
              <Search className="h-4 w-4" />
              <span className="flex-1">Search reports, SKUs, recon IDs…</span>
              <kbd className="text-[10px] font-mono bg-background border border-border rounded px-1.5 py-0.5">⌘K</kbd>
            </div>

            <ThemeToggle />

            <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Notifications">
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent ring-2 ring-card" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full hover:bg-muted/60 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-brand-gradient text-primary-foreground flex items-center justify-center font-semibold text-sm shadow-sm">
                    {user?.avatar}
                  </div>
                  <div className="hidden sm:flex flex-col items-start leading-none">
                    <span className="text-sm font-medium">{user?.name}</span>
                    <span className="text-[10px] text-muted-foreground">{user?.role}</span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-sm font-medium">{user?.name}</div>
                  <div className="text-xs text-muted-foreground font-normal">{user?.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile & preferences</DropdownMenuItem>
                <DropdownMenuItem>Audit log</DropdownMenuItem>
                <DropdownMenuItem>Workspace settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
