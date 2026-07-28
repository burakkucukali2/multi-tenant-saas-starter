import {
  SERVICE_PROVIDER_IDS,
  type ServiceProviderId,
} from "@services/provider/types";

function isServiceProviderId(value: string): value is ServiceProviderId {
  return (SERVICE_PROVIDER_IDS as readonly string[]).includes(value);
}

export function getServiceProvider(): ServiceProviderId {
  const raw = (process.env.SERVICE_PROVIDER ?? "supabase").trim().toLowerCase();
  if (!isServiceProviderId(raw)) {
    throw new Error(
      `Invalid SERVICE_PROVIDER "${raw}". Supported values: ${SERVICE_PROVIDER_IDS.join(", ")}`
    );
  }
  return raw;
}
