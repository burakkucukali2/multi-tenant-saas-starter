"use client";

import { memo, useCallback, useSyncExternalStore } from "react";

import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

type ThemeOption = {
  value: "light" | "dark" | "system";
  labelKey: "light" | "dark" | "system";
  icon: React.ElementType;
};

const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", labelKey: "light", icon: SunIcon },
  { value: "dark", labelKey: "dark", icon: MoonIcon },
  { value: "system", labelKey: "system", icon: MonitorIcon },
];

const THEME_ICON_MAP: Record<string, React.ElementType> = {
  light: SunIcon,
  dark: MoonIcon,
  system: MonitorIcon,
};

interface ThemeToggleProps {
  variant?: "default" | "sidebar" | "sidebar-collapsed";
}

const ThemeMenuItems = memo(function ThemeMenuItems({
  setTheme,
  labelFor,
}: {
  setTheme: (value: string) => void;
  labelFor: (key: ThemeOption["labelKey"]) => string;
}) {
  return THEME_OPTIONS.map(({ value, labelKey, icon: OptionIcon }) => (
    <ThemeMenuItem
      key={value}
      value={value}
      label={labelFor(labelKey)}
      Icon={OptionIcon}
      setTheme={setTheme}
    />
  ));
});

const ThemeMenuItem = memo(function ThemeMenuItem({
  value,
  label,
  Icon,
  setTheme,
}: {
  value: ThemeOption["value"];
  label: string;
  Icon: React.ElementType;
  setTheme: (value: string) => void;
}) {
  const handleSelect = useCallback(() => setTheme(value), [setTheme, value]);

  return (
    <DropdownMenuItem className="cursor-pointer" onClick={handleSelect}>
      <Icon className="size-4" />
      {label}
    </DropdownMenuItem>
  );
});

export const ThemeToggle = memo(function ThemeToggle({ variant = "default" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("common.theme");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const Icon = mounted && theme ? (THEME_ICON_MAP[theme] ?? MonitorIcon) : MonitorIcon;
  const isSidebar = variant === "sidebar" || variant === "sidebar-collapsed";
  const labelFor = useCallback((key: ThemeOption["labelKey"]) => t(key), [t]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={
            isSidebar
              ? "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              : undefined
          }
          title="Theme"
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isSidebar ? "right" : "bottom"} align="end" sideOffset={8}>
        <ThemeMenuItems setTheme={setTheme} labelFor={labelFor} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
