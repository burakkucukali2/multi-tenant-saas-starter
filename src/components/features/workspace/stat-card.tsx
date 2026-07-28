import { Card, CardContent } from "@components/ui/card";
import { kpiCardClass, kpiLabelClass, kpiValueClass } from "@design-system/patterns/analytics";
interface StatCardProps {
  label: string;
  value: string;
  description: string;
}

export function StatCard({ label, value, description }: StatCardProps) {
  return (
    <Card className={kpiCardClass}>
      <CardContent className="p-0">
        <p className={kpiLabelClass}>{label}</p>
        <p className={kpiValueClass}>{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
