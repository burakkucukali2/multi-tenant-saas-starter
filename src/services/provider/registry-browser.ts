import { getServiceProvider } from "@services/provider/config";
import type { ServiceProviderId } from "@services/provider/types";
import * as supabaseBrowserFactories from "@services/supabase/factory-browser";

const IMPLEMENTED_PROVIDERS: readonly ServiceProviderId[] = ["supabase"];

type BrowserFactoryModule = typeof supabaseBrowserFactories;

function getBrowserFactories(): BrowserFactoryModule {
  const provider = getServiceProvider();
  if (!IMPLEMENTED_PROVIDERS.includes(provider)) {
    throw new Error(
      `SERVICE_PROVIDER "${provider}" is not implemented yet. Implemented providers: ${IMPLEMENTED_PROVIDERS.join(", ")}`
    );
  }
  switch (provider) {
    case "supabase":
      return supabaseBrowserFactories;
    default:
      throw new Error(`Unsupported SERVICE_PROVIDER: ${provider}`);
  }
}

export const createBrowserAuthService = () => getBrowserFactories().createBrowserAuthService();
export const createBrowserStorageService = () =>
  getBrowserFactories().createBrowserStorageService();
