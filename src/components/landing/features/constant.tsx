import {
  BuildingIcon,
  CreditCardIcon,
  DatabaseIcon,
  LockIcon,
  PaletteIcon,
  ZapIcon,
} from "lucide-react";
import type { ReactNode } from "react";

export const FEATURE_ICONS: Record<string, ReactNode> = {
  auth: <LockIcon className="size-5" strokeWidth={1.5} />,
  workspaces: <BuildingIcon className="size-5" strokeWidth={1.5} />,
  billing: <CreditCardIcon className="size-5" strokeWidth={1.5} />,
  designSystem: <PaletteIcon className="size-5" strokeWidth={1.5} />,
  database: <DatabaseIcon className="size-5" strokeWidth={1.5} />,
  deploy: <ZapIcon className="size-5" strokeWidth={1.5} />,
};
