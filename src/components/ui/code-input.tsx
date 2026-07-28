"use client";

import * as React from "react";

import { Input } from "./input";

interface CodeInputProps extends Omit<React.ComponentProps<"input">, "onChange" | "type"> {
  value: string;
  onChange: (value: string) => void;
  onComplete?: () => void;
  length?: number;
}

const CodeInput = React.forwardRef<HTMLInputElement, CodeInputProps>(
  ({ value, onChange, onComplete, length = 6, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={length}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        onKeyDown={(e) => e.key === "Enter" && value.length === length && onComplete?.()}
        autoComplete="one-time-code"
        {...props}
      />
    );
  }
);

CodeInput.displayName = "CodeInput";

export { CodeInput };
