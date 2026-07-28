"use client";

import { cloneElement, isValidElement, type MouseEvent, type ReactElement, type ReactNode } from "react";

import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";

type DialogSize = "sm" | "md" | "lg" | "xl" | "2xl";

const sizeClasses: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
};

interface CommonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: ReactNode;
  /** Extra action buttons rendered before the built-in cancel button */
  actions?: ReactNode;
  /** Show a Cancel button in the footer. Defaults to true. */
  showCancelButton?: boolean;
  cancelLabel?: string;
  children?: ReactNode;
  size?: DialogSize;
  className?: string;
  /** Pass true to prevent scroll clipping for tall forms */
  scrollable?: boolean;
}

type TriggerElement = ReactElement<{
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  "aria-haspopup"?: boolean | "dialog" | "menu" | "listbox" | "tree" | "grid";
  "aria-expanded"?: boolean;
}>;

function renderDialogTrigger(
  trigger: ReactNode,
  open: boolean,
  onOpenChange: (open: boolean) => void
) {
  if (!isValidElement(trigger)) return trigger;

  const element = trigger as TriggerElement;
  return cloneElement(element, {
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    onClick: (event: MouseEvent<HTMLElement>) => {
      element.props.onClick?.(event);
      if (!event.defaultPrevented && !element.props.disabled) {
        onOpenChange(true);
      }
    },
  });
}

export function CommonDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  actions,
  showCancelButton = true,
  cancelLabel,
  children,
  size = "md",
  className,
  scrollable = false,
}: CommonDialogProps) {
  const t = useTranslations("common");
  const hasFooter = actions != null || showCancelButton;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && renderDialogTrigger(trigger, open, onOpenChange)}
      <DialogContent
        className={cn(
          sizeClasses[size],
          scrollable && "flex max-h-[90vh] flex-col",
          className
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className={cn(scrollable && "min-h-0 flex-1 overflow-y-auto pr-1")}>{children}</div>

        {hasFooter && (
          <DialogFooter>
            {actions}
            {showCancelButton && (
              <DialogClose asChild>
                <Button variant="outline">{cancelLabel ?? t("cancel")}</Button>
              </DialogClose>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
