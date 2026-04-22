import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LayoutGrid, Plus, Eye, Pin, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const dashboards = [
  { id: 1, name: "Revenue Overview", role: "Executive", widgets: 8, lastEdited: "2h ago", featured: true },
  { id: 2, name: "Settlement Status", role: "Finance", widgets: 12, lastEdited: "Today" },
  { id: 3, name: "Order Reconciliation Health", role: "Finance", widgets: 10, lastEdited: "Yesterday" },
  { id: 4, name: "SKU Performance", role: "Operations", widgets: 14, lastEdited: "2 days ago" },
  { id: 5, name: "Channel Performance", role: "Executive", widgets: 9, lastEdited: "3 days ago" },
  { id: 6, name: "PG Health Monitor", role: "Finance", widgets: 6, lastEdited: "5 days ago" },
];

export default function Dashboards() {
  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Pre-built and custom dashboards · role-based access · zero engineering required
        </p>
        <Button className="gap-1.5"><Plus className="h-4 w-4" /> New dashboard</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {dashboards.map((d) => (
          <Card key={d.id} className="overflow-hidden group hover:shadow-md hover:border-primary/30 transition-all cursor-pointer">
            <div className={cn(
              "h-32 relative overflow-hidden",
              d.featured ? "bg-brand-gradient" : "bg-mesh bg-muted/40",
            )}>
              {/* fake widget preview */}
              <div className="absolute inset-3 grid grid-cols-3 gap-2">
                <div className={cn("rounded col-span-2", d.featured ? "bg-primary-foreground/10" : "bg-card/70")} />
                <div className={cn("rounded", d.featured ? "bg-accent/40" : "bg-card/70")} />
                <div className={cn("rounded", d.featured ? "bg-primary-foreground/10" : "bg-card/70")} />
                <div className={cn("rounded col-span-2", d.featured ? "bg-primary-foreground/10" : "bg-card/70")} />
              </div>
              {d.featured && <Star className="absolute top-2 right-2 h-4 w-4 text-accent fill-accent" />}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{d.name}</h3>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                  {d.role}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><LayoutGrid className="h-3 w-3" /> {d.widgets} widgets</span>
                <span>Edited {d.lastEdited}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1.5"><Eye className="h-3.5 w-3.5" /> Open</Button>
                <Button variant="ghost" size="icon" className="h-9 w-9"><Pin className="h-4 w-4" /></Button>
              </div>
            </div>
          </Card>
        ))}

        {/* Create new tile */}
        <button className="rounded-lg border-2 border-dashed border-border hover:border-primary/40 hover:bg-muted/30 transition-all min-h-[280px] flex flex-col items-center justify-center text-muted-foreground hover:text-foreground">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
            <Plus className="h-5 w-5" />
          </div>
          <div className="font-semibold text-sm">Create dashboard</div>
          <div className="text-xs mt-1">Drag widgets · no engineering</div>
        </button>
      </div>
    </div>
  );
}
