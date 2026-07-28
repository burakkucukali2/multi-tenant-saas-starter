import { Button } from "@components/ui/button";
import {
  DataTableBody,
  DataTableContainer,
  DataTableHeader,
  DataTableRow,
} from "@components/ui/data-table";
import { Input } from "@components/ui/input";
import {
  dataTableFilterClass,
  dataTablePaginationClass,
  dataTableToolbarClass,
  emptyStateClass,
  emptyStateDescriptionClass,
  emptyStateTitleClass,
} from "@design-system/index";
import { cn } from "@lib/utils";
import { Filter, Plus } from "lucide-react";

export type CrudExampleLabels = {
  toolbarTitle: string;
  filterPlaceholder: string;
  createAction: string;
  columnName: string;
  columnStatus: string;
  rowName: string;
  rowStatus: string;
  pagination: string;
  emptyTitle: string;
  emptyDescription: string;
};

type CrudExampleProps = {
  labels: CrudExampleLabels;
  showRows?: boolean;
  className?: string;
};

export function CrudExample({ labels, showRows = true, className }: CrudExampleProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <DataTableContainer>
        <DataTableHeader className={dataTableToolbarClass}>
          <p className="text-sm font-semibold tracking-tight">{labels.toolbarTitle}</p>
          <div className="flex flex-wrap items-center gap-2">
            <div className={dataTableFilterClass}>
              <Filter className="size-4 text-muted-foreground" aria-hidden />
              <Input className="h-7 border-0 bg-transparent shadow-none" placeholder={labels.filterPlaceholder} />
            </div>
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" aria-hidden />
              {labels.createAction}
            </Button>
          </div>
        </DataTableHeader>
        {showRows ? (
          <DataTableBody>
            <DataTableRow>
              <span className="min-w-0 flex-1 font-medium">{labels.rowName}</span>
              <span className="text-muted-foreground">{labels.columnStatus}</span>
              <span className="rounded-md bg-success/10 px-2 py-0.5 text-xs text-success">{labels.rowStatus}</span>
            </DataTableRow>
          </DataTableBody>
        ) : (
          <div className={emptyStateClass}>
            <p className={emptyStateTitleClass}>{labels.emptyTitle}</p>
            <p className={emptyStateDescriptionClass}>{labels.emptyDescription}</p>
          </div>
        )}
        <div className={dataTablePaginationClass}>{labels.pagination}</div>
      </DataTableContainer>
    </div>
  );
}
