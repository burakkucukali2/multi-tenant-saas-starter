"use client";

import * as React from "react";

import { Input } from "@components/ui/input";
import { useCurrencyInput } from "@components/ui/use-currency-input";
import { cn } from "@lib/utils";

type CurrencyInputProps = Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string;
  currency: string;
  locale: string;
  onValueChange: (minorUnits: string) => void;
};

export function CurrencyInput({
  value,
  currency,
  locale,
  onValueChange,
  className,
  ...props
}: CurrencyInputProps) {
  const { inputValue, handleChange, handleFocus, handleBlur } = useCurrencyInput({
    value,
    currency,
    locale,
    onValueChange,
  });

  return (
    <Input
      {...props}
      inputMode="decimal"
      autoComplete="off"
      className={cn(className)}
      value={inputValue}
      onChange={event => handleChange(event.target.value)}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  );
}
