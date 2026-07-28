export {
  VALIDATION_PASSWORD,
  VALIDATION_PERSONAS,
  VALIDATION_WORKSPACE_SLUGS,
} from "../../scripts/validation-personas.constants";

export const PERSONA_STORAGE_KEYS = {
  ownerA: "owner-a",
  ownerB: "owner-b",
  memberA: "member-a",
  adminA: "admin-a",
  adminViewer: "admin-viewer",
  superAdmin: "super-admin",
} as const;

export type PersonaStorageKey = (typeof PERSONA_STORAGE_KEYS)[keyof typeof PERSONA_STORAGE_KEYS];
