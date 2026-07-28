import { cn } from "@lib/utils";
import type { AdminUsageTopWorkspace } from "@modules/admin/types";
import { AlertTriangleIcon } from "lucide-react";

interface WorkspaceRowProps {
  row: AdminUsageTopWorkspace;
  threshold: number;
}

export function WorkspaceRow({ row, threshold }: WorkspaceRowProps) {
  const overThreshold = row.event_count >= threshold;
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-md px-2 py-1 text-sm tabular-nums",
        overThreshold && "bg-destructive/10"
      )}
    >
      <span className="flex items-center gap-2">
        <span className="font-medium">
          {row.workspace_name ?? row.workspace_slug ?? row.workspace_id}
        </span>
        {row.workspace_is_banned && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs uppercase text-muted-foreground">
            banned
          </span>
        )}
        {overThreshold && !row.workspace_is_banned && (
          <AlertTriangleIcon className="size-3.5 text-destructive" />
        )}
      </span>
      <span className="text-muted-foreground">
        {row.event_count.toLocaleString()} events · {row.distinct_metrics} metrics
      </span>
    </div>
  );
}
