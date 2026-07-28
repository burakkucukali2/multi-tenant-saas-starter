"use client";

import { useCallback, useRef, useState } from "react";

import { SearchIcon, XIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

interface AdminSearchProps {
  placeholder?: string;
  paramKey?: string;
}

export function AdminSearch({ placeholder = "Search...", paramKey = "search" }: AdminSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [hasValue, setHasValue] = useState(() => !!searchParams.get(paramKey));

  const pushParams = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(paramKey, value);
      } else {
        params.delete(paramKey);
      }
      params.delete("page");
      router.push(`?${params.toString()}`);
    },
    [router, searchParams, paramKey]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setHasValue(!!value);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => pushParams(value), 350);
    },
    [pushParams]
  );

  const handleClear = useCallback(() => {
    if (inputRef.current) inputRef.current.value = "";
    setHasValue(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    pushParams("");
    inputRef.current?.focus();
  }, [pushParams]);

  return (
    <div className="relative w-full">
      <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        defaultValue={searchParams.get(paramKey) ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-9 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/60 transition-colors focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
      {hasValue && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          tabIndex={-1}
          aria-label="Clear search"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}
