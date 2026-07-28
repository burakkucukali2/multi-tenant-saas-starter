export function generateSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function generateWorkspaceSlug(name: string) {
  const baseSlug = generateSlug(name);
  const suffix = crypto.randomUUID().slice(0, 6);

  return `${baseSlug}-${suffix}`;
}
