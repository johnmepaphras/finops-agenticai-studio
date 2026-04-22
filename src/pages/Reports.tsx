import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reportTemplates } from "@/data/mockData";
import { Calendar, Download, FileSpreadsheet, FileText, Play, Search, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const catColor: Record<string, string> = {
  Sales: "bg-info/10 text-info",
  Finance: "bg-primary/10 text-primary",
  Reconciliation: "bg-warning/10 text-warning-foreground",
  Operations: "bg-success/10 text-success",
  Compliance: "bg-accent/20 text-accent-foreground",
};

export default function Reports() {
  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {reportTemplates.length} configured templates · Excel & PDF exports · branded for Urbanic
        </p>
        <Button className="gap-1.5"><Plus className="h-4 w-4" /> New report</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search templates…" className="pl-9" />
        </div>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Calendar className="h-3.5 w-3.5" /> April 2026
        </Button>
        <div className="flex gap-1 ml-auto">
          {["All", "Finance", "Sales", "Reconciliation", "Operations", "Compliance"].map((t, i) => (
            <button
              key={t}
              className={cn(
                "text-xs font-medium px-3 py-1.5 rounded-md transition-colors",
                i === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reportTemplates.map((r) => (
          <Card key={r.id} className="p-5 group hover:shadow-md hover:border-primary/30 transition-all">
            <div className="flex items-start justify-between">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <span className={cn("text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded", catColor[r.category])}>
                {r.category}
              </span>
            </div>
            <h3 className="mt-4 font-semibold text-base">{r.name}</h3>
            <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between"><span>Schedule</span><span className="text-foreground font-medium">{r.schedule}</span></div>
              <div className="flex justify-between"><span>Last run</span><span className="text-foreground font-medium">{r.lastRun}</span></div>
              <div className="flex justify-between"><span>Owner</span><span className="text-foreground font-medium">{r.owner}</span></div>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-1.5"><Play className="h-3.5 w-3.5" /> Run</Button>
              <Button variant="ghost" size="icon" className="h-9 w-9" title="Excel"><FileSpreadsheet className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-9 w-9" title="Download"><Download className="h-4 w-4" /></Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
