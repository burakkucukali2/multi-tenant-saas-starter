"use client";

import { useState } from "react";

import { copyToClipboard } from "@lib/utils";
import { CheckIcon, CopyIcon } from "lucide-react";

interface CopyButtonProps {
  value: string;
  title?: string;
  className?: string;
}

export function CopyButton({ value, title = "Copy", className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    copyToClipboard(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={title}
      className={`cursor-pointer text-muted-foreground transition-colors hover:text-foreground ${className ?? ""}`}
    >
      {copied ? (
        <CheckIcon className="size-3 text-green-500" />
      ) : (
        <CopyIcon className="size-3" />
      )}
    </button>
  );
}
