"use client";

import { Button } from "@components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@components/ui/tooltip";
import { PanelLeftIcon } from "lucide-react";

interface SidebarToggleProps {
  open: boolean;
  onClick: () => void;
}

export function SidebarToggle({ open, onClick }: SidebarToggleProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClick}
            aria-label={open ? "Close sidebar" : "Open sidebar"}
            aria-expanded={open}
            className="cursor-pointer"
          >
            <PanelLeftIcon className="size-5 cursor-pointer" aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">Ctrl/Cmd + B</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
