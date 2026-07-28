"use client";

import { Button } from "@components/ui/button";
import { modalContentClass, modalFooterClass } from "@design-system/components/modal";
import { cn } from "@lib/utils";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog as DialogPrimitive } from "radix-ui";

import { DialogClose, DialogOverlay, DialogPortal } from "./dialog-primitives";

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
}) {
  const t = useTranslations("common");

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(modalContentClass, className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClose asChild>
            <Button variant="ghost" className="absolute top-2 right-2" size="icon-sm">
              <XIcon />
              <span className="sr-only">{t("close")}</span>
            </Button>
          </DialogClose>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
}) {
  const t = useTranslations("common");

  return (
    <div data-slot="dialog-footer" className={cn(modalFooterClass, className)} {...props}>
      {children}
      {showCloseButton && (
        <DialogClose asChild>
          <Button variant="outline">{t("close")}</Button>
        </DialogClose>
      )}
    </div>
  );
}

export { DialogContent, DialogFooter };
