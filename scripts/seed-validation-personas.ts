import { config } from "dotenv";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

import {
  VALIDATION_PASSWORD,
  VALIDATION_PERSONAS,
} from "./validation-personas.constants";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const PASSWORD = VALIDATION_PASSWORD;
const PERSONAS = VALIDATION_PERSONAS;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function createAdminClient() {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function findUserIdByEmail(
  supabase: ReturnType<typeof createAdminClient>,
  email: string
): Promise<string | null> {
  const { data: profile } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (profile?.id) return profile.id;

  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const match = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (match) return match.id;

    if (data.users.length < perPage) break;
    page += 1;
  }

  return null;
}

async function ensureUser(
  supabase: ReturnType<typeof createAdminClient>,
  email: string,
  fullName: string
): Promise<string> {
  const existingId = await findUserIdByEmail(supabase, email);
  if (existingId) {
    await supabase.auth.admin.updateUserById(existingId, { password: PASSWORD });
    await supabase.from("profiles").upsert({ id: existingId, email, full_name: fullName });
    return existingId;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (error) throw error;
  if (!data.user) throw new Error(`Failed to create user for ${email}`);

  await supabase.from("profiles").upsert({ id: data.user.id, email, full_name: fullName });
  return data.user.id;
}

async function ensureWorkspace(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  name: string,
  slug: string
): Promise<string> {
  const { data: existing } = await supabase.from("workspaces").select("id").eq("slug", slug).maybeSingle();
  if (existing?.id) return existing.id;

  const { data: workspace, error } = await supabase
    .from("workspaces")
    .insert({ name, slug, created_by: userId })
    .select("id")
    .single();

  if (error) throw error;
  return workspace.id;
}

async function ensureLegacySuperAdminRow(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string
): Promise<void> {
  const { data: existingByUser, error: fetchError } = await supabase
    .from("platform_admins")
    .select("id, role")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) throw fetchError;

  if (existingByUser?.id) {
    if (existingByUser.role === "super_admin") return;

    const { error: updateError } = await supabase
      .from("platform_admins")
      .update({
        role: "super_admin",
        disabled_at: null,
        accepted_at: new Date().toISOString(),
      })
      .eq("id", existingByUser.id);
    if (updateError) throw updateError;
    return;
  }

  const { error: insertError } = await supabase.from("platform_admins").insert({
    user_id: userId,
    role: "super_admin",
    accepted_at: new Date().toISOString(),
  });
  if (insertError) throw insertError;
}

async function clearStaleSuperAdminRows(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string
): Promise<void> {
  const { data: superAdmins, error } = await supabase
    .from("platform_admins")
    .select("id, user_id")
    .eq("role", "super_admin");

  if (error) throw error;

  const staleIds = (superAdmins ?? [])
    .filter((row) => row.user_id !== userId)
    .map((row) => row.id);

  if (staleIds.length === 0) return;

  const { error: deleteError } = await supabase.from("platform_admins").delete().in("id", staleIds);
  if (deleteError) throw deleteError;
}

async function ensureSuperAdminBootstrap(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  email: string
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  await clearStaleSuperAdminRows(supabase, userId);

  const { error } = await supabase.rpc("bootstrap_super_admin", {
    p_user_id: userId,
    p_email: normalizedEmail,
  });

  if (error?.message?.includes("Could not find the function")) {
    console.warn(
      [
        "bootstrap_super_admin RPC missing — using legacy seed insert for E2E.",
        "Apply migration: npm run db:apply-migrations (requires SUPABASE_DB_PASSWORD)",
        "or run supabase/migrations/20250610000100_super_admin_bootstrap.sql in SQL Editor.",
      ].join(" ")
    );

    await ensureLegacySuperAdminRow(supabase, userId);
    return;
  }

  if (error) throw error;
}

async function ensurePlatformAdmin(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  role: "super_admin" | "platform_admin" | "platform_viewer",
  createdByUserId: string
): Promise<void> {
  if (role === "super_admin") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("email")
      .eq("id", userId)
      .maybeSingle();
    if (!profile?.email) throw new Error(`Profile email missing for super admin seed user ${userId}`);
    await ensureSuperAdminBootstrap(supabase, userId, profile.email);
    return;
  }

  const { data: existing } = await supabase
    .from("platform_admins")
    .select("id, role, disabled_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing?.id) {
    const updates: { role: string; disabled_at: null; accepted_at: string } = {
      role,
      disabled_at: null,
      accepted_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("platform_admins").update(updates).eq("id", existing.id);
    if (error) throw error;
    return;
  }

  const { error } = await supabase.from("platform_admins").insert({
    user_id: userId,
    role,
    created_by: createdByUserId,
    accepted_at: new Date().toISOString(),
  });

  if (error) throw error;
}

async function ensureMembership(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
  workspaceId: string,
  role: "owner" | "admin" | "member"
): Promise<void> {
  const { data: existing } = await supabase
    .from("memberships")
    .select("id, role")
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (existing?.id) {
    if (existing.role !== role) {
      const { error } = await supabase.from("memberships").update({ role }).eq("id", existing.id);
      if (error) throw error;
    }
    return;
  }

  const { error } = await supabase.from("memberships").insert({ user_id: userId, workspace_id: workspaceId, role });
  if (error) throw error;
}

type ExpectedMembership = {
  userId: string;
  workspaceId: string;
  role: "owner" | "admin" | "member";
};

function membershipKey(userId: string, workspaceId: string, role: string): string {
  return `${userId}:${workspaceId}:${role}`;
}

async function resetValidationState(
  supabase: ReturnType<typeof createAdminClient>,
  workspaceIds: string[],
  personaUserIds: string[],
  expectedMemberships: ExpectedMembership[]
): Promise<{ removedMemberships: number; removedInvites: number }> {
  const expectedKeys = new Set(
    expectedMemberships.map((membership) =>
      membershipKey(membership.userId, membership.workspaceId, membership.role)
    )
  );

  const { count: inviteCountBefore, error: inviteCountError } = await supabase
    .from("invites")
    .select("id", { count: "exact", head: true })
    .in("workspace_id", workspaceIds);
  if (inviteCountError) throw inviteCountError;

  const { error: inviteDeleteError } = await supabase
    .from("invites")
    .delete()
    .in("workspace_id", workspaceIds);
  if (inviteDeleteError) throw inviteDeleteError;

  const { data: memberships, error: membershipFetchError } = await supabase
    .from("memberships")
    .select("id, user_id, workspace_id, role")
    .in("user_id", personaUserIds);
  if (membershipFetchError) throw membershipFetchError;

  const staleMembershipIds = (memberships ?? [])
    .filter(
      (membership) =>
        !expectedKeys.has(membershipKey(membership.user_id, membership.workspace_id, membership.role))
    )
    .map((membership) => membership.id);

  if (staleMembershipIds.length > 0) {
    const { error: membershipDeleteError } = await supabase
      .from("memberships")
      .delete()
      .in("id", staleMembershipIds);
    if (membershipDeleteError) throw membershipDeleteError;
  }

  return {
    removedMemberships: staleMembershipIds.length,
    removedInvites: inviteCountBefore ?? 0,
  };
}

type ValidationMembershipRow = {
  email: string;
  workspaceSlug: string;
  role: string;
};

async function captureValidationState(
  supabase: ReturnType<typeof createAdminClient>,
  workspaceIds: string[]
): Promise<{ memberships: ValidationMembershipRow[]; inviteCount: number }> {
  const { data: memberships, error: membershipError } = await supabase
    .from("memberships")
    .select("role, profiles!inner(email), workspaces!inner(slug)")
    .in("workspace_id", workspaceIds);
  if (membershipError) throw membershipError;

  const { count: inviteCount, error: inviteCountError } = await supabase
    .from("invites")
    .select("id", { count: "exact", head: true })
    .in("workspace_id", workspaceIds);
  if (inviteCountError) throw inviteCountError;

  const normalizedMemberships = (memberships ?? [])
    .map((row) => {
      const profile = row.profiles as { email: string } | { email: string }[] | null;
      const workspace = row.workspaces as { slug: string } | { slug: string }[] | null;
      const email = Array.isArray(profile) ? profile[0]?.email : profile?.email;
      const workspaceSlug = Array.isArray(workspace) ? workspace[0]?.slug : workspace?.slug;

      return {
        email: email ?? "",
        workspaceSlug: workspaceSlug ?? "",
        role: row.role as string,
      };
    })
    .sort((a, b) => {
      const byWorkspace = a.workspaceSlug.localeCompare(b.workspaceSlug);
      if (byWorkspace !== 0) return byWorkspace;
      const byRole = a.role.localeCompare(b.role);
      if (byRole !== 0) return byRole;
      return a.email.localeCompare(b.email);
    });

  return {
    memberships: normalizedMemberships,
    inviteCount: inviteCount ?? 0,
  };
}

async function main() {
  const supabase = createAdminClient();

  const ownerAId = await ensureUser(supabase, PERSONAS.ownerA.email, PERSONAS.ownerA.fullName);
  const ownerBId = await ensureUser(supabase, PERSONAS.ownerB.email, PERSONAS.ownerB.fullName);
  const memberAId = await ensureUser(supabase, PERSONAS.memberA.email, PERSONAS.memberA.fullName);
  const adminAId = await ensureUser(supabase, PERSONAS.adminA.email, PERSONAS.adminA.fullName);
  const adminViewerId = await ensureUser(
    supabase,
    PERSONAS.adminViewer.email,
    PERSONAS.adminViewer.fullName
  );
  const superAdminId = await ensureUser(
    supabase,
    PERSONAS.superAdmin.email,
    PERSONAS.superAdmin.fullName
  );
  const inviteTargetId = await ensureUser(
    supabase,
    PERSONAS.inviteTarget.email,
    PERSONAS.inviteTarget.fullName
  );

  const workspaceAId = await ensureWorkspace(
    supabase,
    ownerAId,
    PERSONAS.ownerA.workspace.name,
    PERSONAS.ownerA.workspace.slug
  );
  const workspaceBId = await ensureWorkspace(
    supabase,
    ownerBId,
    PERSONAS.ownerB.workspace.name,
    PERSONAS.ownerB.workspace.slug
  );

  const workspaceIds = [workspaceAId, workspaceBId];
  const personaUserIds = [
    ownerAId,
    ownerBId,
    memberAId,
    adminAId,
    adminViewerId,
    superAdminId,
    inviteTargetId,
  ];
  const expectedMemberships: ExpectedMembership[] = [
    { userId: ownerAId, workspaceId: workspaceAId, role: "owner" },
    { userId: ownerBId, workspaceId: workspaceBId, role: "owner" },
    { userId: memberAId, workspaceId: workspaceAId, role: "member" },
  ];

  const cleanup = await resetValidationState(
    supabase,
    workspaceIds,
    personaUserIds,
    expectedMemberships
  );

  await ensureMembership(supabase, ownerAId, workspaceAId, "owner");
  await ensureMembership(supabase, ownerBId, workspaceBId, "owner");
  await ensureMembership(supabase, memberAId, workspaceAId, "member");

  await ensureSuperAdminBootstrap(supabase, superAdminId, PERSONAS.superAdmin.email);
  await ensurePlatformAdmin(supabase, adminAId, PERSONAS.adminA.platformRole, superAdminId);
  await ensurePlatformAdmin(supabase, adminViewerId, PERSONAS.adminViewer.platformRole, superAdminId);

  const { data: inviteTargetMemberships, error: inviteTargetMembershipError } = await supabase
    .from("memberships")
    .select("id")
    .eq("user_id", inviteTargetId);
  if (inviteTargetMembershipError) throw inviteTargetMembershipError;

  if ((inviteTargetMemberships ?? []).length > 0) {
    const { error: inviteTargetDeleteError } = await supabase
      .from("memberships")
      .delete()
      .eq("user_id", inviteTargetId);
    if (inviteTargetDeleteError) throw inviteTargetDeleteError;
  }

  const state = await captureValidationState(supabase, workspaceIds);

  console.log(
    JSON.stringify(
      {
        ok: true,
        password: PASSWORD,
        personas: PERSONAS,
        workspaceIds: { validationWsA: workspaceAId, validationWsB: workspaceBId },
        cleanup,
        state,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
