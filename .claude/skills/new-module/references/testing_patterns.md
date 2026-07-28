# Testing Patterns Reference

## Setup

Tests use Jest + ts-jest. Config is in `jest.config.ts` at the project root.

Path aliases available in tests:
```
@lib/*        → src/lib/*
@modules/*    → src/modules/*
@services/*   → src/services/*
@components/* → src/components/*
```

Test files live in `src/modules/{name}/__tests__/{name}.service.test.ts`

---

## The jest.mock Hoisting Rule

`jest.mock()` calls are hoisted to the top of the file by Jest's babel transform.
This means you MUST declare mocks BEFORE the imports they mock, even though it looks backwards:

```typescript
// ✅ Correct — mock declarations come before imports
jest.mock("../workspace.repository", () => ({
  createWorkspaceRPC: jest.fn(),
  getWorkspaceBySlug: jest.fn(),
}));

jest.mock("@lib/rbac", () => ({
  requirePermission: jest.fn(),
}));

// imports come after mock declarations
import { createWorkspaceService } from "../workspace.service";
import { createWorkspaceRPC } from "../workspace.repository";
import { requirePermission } from "@lib/rbac";
```

---

## Typed Mock Pattern

After the mock declarations and imports, cast each mocked function to a typed mock:

```typescript
const mockCreate = createWorkspaceRPC as jest.MockedFunction<typeof createWorkspaceRPC>;
const mockRequirePermission = requirePermission as jest.MockedFunction<typeof requirePermission>;
```

This gives you type-safe `.mockResolvedValueOnce()`, `.mockRejectedValueOnce()`, etc.

---

## Database Client Stub

Services receive `supabase` / `db` (`IDatabaseClient`) as a parameter. In tests, pass an empty object cast to the correct type:

```typescript
const supabase = {} as Parameters<typeof createWorkspaceService>[0];
// — or —
const supabase = {} as import("@services/interfaces/database").IDatabaseClient;
```

The repository functions are mocked, so `supabase` is never actually called in unit tests.

---

## Test File Structure

```typescript
// 1. jest.mock declarations (hoisted)
jest.mock("../{name}.repository", () => ({ fnA: jest.fn(), fnB: jest.fn() }));
jest.mock("@lib/rbac", () => ({ requirePermission: jest.fn() }));

// 2. imports
import { serviceA, serviceB } from "../{name}.service";
import { fnA, fnB } from "../{name}.repository";
import { requirePermission } from "@lib/rbac";

// 3. typed mocks
const mockFnA = fnA as jest.MockedFunction<typeof fnA>;
const mockFnB = fnB as jest.MockedFunction<typeof fnB>;
const mockRequirePermission = requirePermission as jest.MockedFunction<typeof requirePermission>;

// 4. shared supabase stub
const supabase = {} as Parameters<typeof serviceA>[0];

// 5. one describe block per service function
describe("serviceA", () => {
  beforeEach(() => jest.clearAllMocks());

  it("happy path — returns correct data", async () => {
    mockFnA.mockResolvedValueOnce({ id: "1", name: "Test" } as any);
    const result = await serviceA(supabase, "1");
    expect(result).toEqual({ id: "1", name: "Test" });
    expect(mockFnA).toHaveBeenCalledWith(supabase, "1");
  });

  it("throws when input is invalid", async () => {
    await expect(serviceA(supabase, "")).rejects.toThrow("Expected human-readable error message");
    expect(mockFnA).not.toHaveBeenCalled();
  });

  it("propagates repository error to caller", async () => {
    mockFnA.mockRejectedValueOnce(new Error("DB error"));
    await expect(serviceA(supabase, "1")).rejects.toThrow("DB error");
  });

  it("returns null for not-found case", async () => {
    mockFnA.mockResolvedValueOnce(null);
    const result = await serviceA(supabase, "nonexistent");
    expect(result).toBeNull();
  });
});
```

---

## Required Test Case Matrix

For every service function, cover ALL that apply:

| Test case | When required |
|---|---|
| Happy path — correct args, correct return value | Always |
| Input validation — empty string throws readable error | If service validates input |
| Input validation — whitespace-only string | If service calls `.trim()` |
| Repository error propagates | Always (call `.mockRejectedValueOnce`) |
| Null/not-found returns `null` not error | If repo uses `.maybeSingle()` |
| `requirePermission` throws → service propagates | If service calls `requirePermission` |
| Owner protection (cannot remove self if owner) | For remove/leave patterns |
| Multiple repo calls — correct order and args | If service calls 2+ repo functions |

---

## Complete Real Example

From `src/modules/workspace/__tests__/workspace.service.test.ts`:

```typescript
jest.mock("@lib/slug", () => ({
  generateWorkspaceSlug: jest.fn().mockReturnValue("my-workspace-abc123"),
}));

jest.mock("../workspace.repository", () => ({
  createWorkspaceRPC: jest.fn(),
  deleteWorkspaceRPC: jest.fn(),
  getUserWorkspaces: jest.fn(),
  getWorkspaceMembers: jest.fn(),
  getMembershipById: jest.fn(),
  updateMemberRole: jest.fn(),
  updateWorkspaceName: jest.fn(),
  removeMember: jest.fn(),
}));

jest.mock("@lib/rbac", () => ({
  requirePermission: jest.fn(),
}));

import {
  createWorkspaceService,
  removeMemberService,
  updateWorkspaceNameService,
} from "../workspace.service";
import {
  createWorkspaceRPC,
  getMembershipById,
  removeMember,
  updateWorkspaceName,
} from "../workspace.repository";
import { requirePermission } from "@lib/rbac";

const mockCreate = createWorkspaceRPC as jest.MockedFunction<typeof createWorkspaceRPC>;
const mockGetMembership = getMembershipById as jest.MockedFunction<typeof getMembershipById>;
const mockRemoveMember = removeMember as jest.MockedFunction<typeof removeMember>;
const mockUpdateName = updateWorkspaceName as jest.MockedFunction<typeof updateWorkspaceName>;
const mockRequirePermission = requirePermission as jest.MockedFunction<typeof requirePermission>;

const supabase = {} as Parameters<typeof createWorkspaceService>[0];

describe("updateWorkspaceNameService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("updates workspace name with trimmed value", async () => {
    mockUpdateName.mockResolvedValueOnce(undefined);
    await updateWorkspaceNameService(supabase, "ws-1", "  New Name  ");
    expect(mockUpdateName).toHaveBeenCalledWith(supabase, "ws-1", "New Name");
  });

  it("throws when name is empty", async () => {
    await expect(updateWorkspaceNameService(supabase, "ws-1", "")).rejects.toThrow(
      "Workspace name cannot be empty"
    );
    expect(mockUpdateName).not.toHaveBeenCalled();
  });

  it("throws when name is only whitespace", async () => {
    await expect(updateWorkspaceNameService(supabase, "ws-1", "   ")).rejects.toThrow(
      "Workspace name cannot be empty"
    );
  });

  it("propagates DB error", async () => {
    mockUpdateName.mockRejectedValueOnce(new Error("update error"));
    await expect(updateWorkspaceNameService(supabase, "ws-1", "Valid Name")).rejects.toThrow(
      "update error"
    );
  });
});

describe("removeMemberService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("allows owner to remove another member", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1", user_id: "target-user", role: "member", workspace_id: "ws-1",
    });
    mockRemoveMember.mockResolvedValueOnce(undefined);
    mockRequirePermission.mockReturnValueOnce(undefined);

    await removeMemberService(supabase, {
      membershipId: "m-1",
      currentUserId: "current-user",
      currentUserRole: "owner",
      workspaceId: "ws-1",
    });

    expect(mockRemoveMember).toHaveBeenCalledWith(supabase, "m-1");
  });

  it("throws when owner tries to leave workspace", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1", user_id: "owner-user", role: "owner", workspace_id: "ws-1",
    });

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "owner-user",
        currentUserRole: "owner",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Owner cannot leave workspace");

    expect(mockRemoveMember).not.toHaveBeenCalled();
  });

  it("enforces permission check when removing other users", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1", user_id: "target-user", role: "member", workspace_id: "ws-1",
    });
    mockRequirePermission.mockImplementationOnce(() => {
      throw new Error("Forbidden");
    });

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "current-user",
        currentUserRole: "member",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Forbidden");

    expect(mockRemoveMember).not.toHaveBeenCalled();
  });
});
```
