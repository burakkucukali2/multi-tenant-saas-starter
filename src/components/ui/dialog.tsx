"use client";

import {
  modalDescriptionClass,
  modalHeaderClass,
  modalTitleClass,
} from "@design-system/components/modal";
import { cn } from "@lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";

export {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTrigger,
} from "./dialog-primitives";
export { DialogContent, DialogFooter } from "./dialog-body";

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn(modalHeaderClass, className)} {...props} />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(modalTitleClass, className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(modalDescriptionClass, className)}
      {...props}
    />
  );
}

export { DialogHeader, DialogTitle, DialogDescription };
