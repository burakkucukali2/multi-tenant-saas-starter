"use client";

import { useState } from "react";

import {
  formatMoneyInputFromMinorUnits,
  parseMoneyInputToMinorUnits,
  sanitizeMoneyInput,
} from "@lib/money";

type UseCurrencyInputOptions = {
  value: string;
  currency: string;
  locale: string;
  onValueChange: (minorUnits: string) => void;
};

export function useCurrencyInput({
  value,
  currency,
  locale,
  onValueChange,
}: UseCurrencyInputOptions) {
  const [displayValue, setDisplayValue] = useState(() =>
    formatMoneyInputFromMinorUnits(value ? Number(value) : null, currency, locale)
  );
  const [focused, setFocused] = useState(false);

  function handleChange(nextValue: string) {
    const sanitized = sanitizeMoneyInput(nextValue, locale, currency);
    const minorUnits = parseMoneyInputToMinorUnits(sanitized, currency, locale);
    setDisplayValue(sanitized);
    onValueChange(minorUnits === null ? "" : String(minorUnits));
  }

  function handleFocus() {
    setFocused(true);
    setDisplayValue(
      value
        ? formatMoneyInputFromMinorUnits(Number(value), currency, locale)
        : displayValue
    );
  }

  function handleBlur() {
    setFocused(false);
    setDisplayValue(formatMoneyInputFromMinorUnits(value ? Number(value) : null, currency, locale));
  }

  const inputValue = focused
    ? displayValue
    : formatMoneyInputFromMinorUnits(value ? Number(value) : null, currency, locale);

  return {
    inputValue,
    handleChange,
    handleFocus,
    handleBlur,
  };
}
