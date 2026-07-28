"use client";

import { memo, useCallback, useMemo, useTransition } from "react";

import { usePathname, useRouter } from "@/i18n/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { ChevronDownIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import ReactCountryFlag from "react-country-flag";

import type { AppLocale } from "@lib/i18n/locale";
import { APP_LOCALES, LOCALE_CONFIG } from "@lib/i18n/locale";

const FLAG_STYLE = { width: "1.25em", height: "1.25em" } as const;
const FLAG_STYLE_MENU = { width: "1.35em", height: "1.35em" } as const;

const LocaleMenuItems = memo(function LocaleMenuItems({
  locale,
  onValueChange,
}: {
  locale: string;
  onValueChange: (value: string) => void;
}) {
  const items = useMemo(
    () =>
      APP_LOCALES.map((loc) => {
        const config = LOCALE_CONFIG[loc];
        return (
          <DropdownMenuRadioItem
            key={loc}
            value={loc}
            className="text-xs font-medium pr-8 cursor-pointer"
          >
            <ReactCountryFlag
              countryCode={config.countryCode}
              svg
              style={FLAG_STYLE_MENU}
              aria-label={config.label}
            />
            <span>{config.label}</span>
          </DropdownMenuRadioItem>
        );
      }),
    []
  );

  return (
    <DropdownMenuRadioGroup value={locale} onValueChange={onValueChange}>
      {items}
    </DropdownMenuRadioGroup>
  );
});

export const ChangeLanguageSelector = memo(function ChangeLanguageSelector() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [, startTransition] = useTransition();

  const currentConfig = LOCALE_CONFIG[locale as AppLocale] ?? LOCALE_CONFIG.en;

  const onValueChange = useCallback(
    (newLocale: string) => {
      startTransition(() => {
        router.replace(
          // @ts-expect-error -- params shape matches the current route
          { pathname, params },
          { locale: newLocale }
        );
      });
    },
    [params, pathname, router]
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="group inline-flex h-7 items-center gap-1.5 rounded-lg border border-input bg-transparent px-2 text-xs font-medium uppercase transition-colors hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 outline-none select-none dark:bg-input/30 dark:hover:bg-input/50">
          <ReactCountryFlag
            countryCode={currentConfig.countryCode}
            svg
            style={FLAG_STYLE}
            aria-label={currentConfig.label}
          />
          <span>{locale.toUpperCase()}</span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={4} className="z-popover min-w-0 w-auto">
        <LocaleMenuItems locale={locale} onValueChange={onValueChange} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
