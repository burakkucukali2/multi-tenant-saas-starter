export const SERVICE_PROVIDER_IDS = ["supabase", "firebase", "pocketbase", "appwrite"] as const;

export type ServiceProviderId = (typeof SERVICE_PROVIDER_IDS)[number];
