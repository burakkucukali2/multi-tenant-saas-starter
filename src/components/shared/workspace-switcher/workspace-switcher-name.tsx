"use client";

import { cn } from "@lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/ui/tooltip";

type WorkspaceSwitcherNameProps = {
  name: string;
  className?: string;
};

export function WorkspaceSwitcherName({ name, className }: WorkspaceSwitcherNameProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={cn("block min-w-0 truncate", className)}>{name}</span>
        </TooltipTrigger>
        <TooltipContent side="right">{name}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
