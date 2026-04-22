import { cn } from "@/lib/utils";

export function UrbanicLogo({ className, variant = "dark" }: { className?: string; variant?: "dark" | "light" }) {
  const fg = variant === "dark" ? "text-primary" : "text-sidebar-foreground";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative">
        <div className="h-9 w-9 rounded-lg bg-brand-gradient flex items-center justify-center shadow-brand">
          <span className="font-display text-lg font-bold text-primary-foreground">u</span>
        </div>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-background" />
      </div>
      <div className="flex flex-col leading-none">
        <span className={cn("font-display text-lg font-semibold tracking-tight", fg)}>urbanic</span>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">FinOps Studio</span>
      </div>
    </div>
  );
}
