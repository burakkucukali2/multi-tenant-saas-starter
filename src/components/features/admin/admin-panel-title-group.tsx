import { cn } from "@lib/utils";

interface AdminPanelTitleGroupProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function AdminPanelTitleGroup({ title, subtitle, className }: AdminPanelTitleGroupProps) {
  return (
    <div className={cn("mb-4", className)}>
      <h1 className="text-xl font-semibold">{title}</h1>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
