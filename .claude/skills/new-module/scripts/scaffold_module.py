#!/usr/bin/env python3
"""
Scaffold a new feature module with all required files and boilerplate.
Usage: python scaffold_module.py <module-name>
Example: python scaffold_module.py notifications
"""

import os
import sys

def to_pascal_case(kebab: str) -> str:
    return "".join(word.capitalize() for word in kebab.split("-"))

def scaffold_module(module_name: str):
    base = os.path.join("src", "modules", module_name)
    pascal = to_pascal_case(module_name)

    files = {
        "types.ts": f"""// Types for the {module_name} module.
// Only define types used within this module.
// Import Role from @lib/rbac/types if needed.

export type {pascal} = {{
  id: string;
  // TODO: add fields
  created_at: string;
}};
""",

        f"{module_name}.repository.ts": f"""import type {{ IDatabaseClient }} from "@services/interfaces/database";
import {{ {pascal} }} from "./{module_name}.types";

// TODO: add repository functions
// Rules:
//   - ONLY database query functions. No business logic.
//   - Every function takes supabase as first param.
//   - Always: const {{ data, error }} = ...; if (error) throw error;
//   - Use .maybeSingle() for nullable single-row queries; return null, not wrapped error.

export async function get{pascal}ById(
  supabase: IDatabaseClient,
  id: string
): Promise<{pascal} | null> {{
  const {{ data, error }} = await supabase
    .from("{module_name}s")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as {pascal} | null;
}}
""",

        f"{module_name}.service.ts": f"""import type {{ IDatabaseClient }} from "@services/interfaces/database";
import {{ get{pascal}ById }} from "./{module_name}.repository";

// TODO: add service functions
// Rules:
//   - Business logic only. Receives supabase as first param.
//   - Calls repository functions — NEVER calls supabase directly.
//   - Throws plain Error("human-readable message") for business rule violations.
//   - NEVER calls createRequestContext() or requirePermission() here.

export async function get{pascal}ByIdService(
  supabase: IDatabaseClient,
  id: string
) {{
  const item = await get{pascal}ById(supabase, id);
  if (!item) throw new Error("{pascal} not found");
  return item;
}}
""",

        f"{module_name}.actions.ts": f""""use server";

import {{ createRequestContext }} from "@lib/server/context";
import {{ requirePermission }} from "@lib/rbac";
import type {{ Role }} from "@lib/rbac/types";
import {{ get{pascal}ByIdService }} from "./{module_name}.service";

// TODO: add server actions
// Rules:
//   - MUST start with "use server".
//   - MUST call createRequestContext() as the FIRST statement.
//   - Call requirePermission() BEFORE service call when permission is needed.
//   - NEVER call repository functions directly from actions.

export async function get{pascal}ByIdAction(id: string) {{
  const {{ supabase }} = await createRequestContext();
  return get{pascal}ByIdService(supabase, id);
}}
""",

        f"schema/{module_name}.schema.ts": f"""import {{ z }} from "zod";

export const create{pascal}Schema = z.object({{
  // TODO: add fields
  name: z.string().min(1, "Name is required").max(100),
}});

export type Create{pascal}Input = z.infer<typeof create{pascal}Schema>;

export const update{pascal}Schema = create{pascal}Schema.partial();
export type Update{pascal}Input = z.infer<typeof update{pascal}Schema>;
""",

        f"hooks/use{pascal}.ts": f""""use client";

import {{ useQuery, useMutation, useQueryClient }} from "@tanstack/react-query";
import {{ toast }} from "@lib/toast";
import {{ get{pascal}ByIdAction }} from "../{module_name}.actions";
import {{ {pascal} }} from "../types";

// TODO: update hook to match your data shape and mutations

interface Use{pascal}Options {{
  id: string;
  initialData?: {pascal};
}}

export function use{pascal}({{ id, initialData }}: Use{pascal}Options) {{
  const queryKey = ["{module_name}s", id];

  const {{ data, isLoading }} = useQuery({{
    queryKey,
    queryFn: () => get{pascal}ByIdAction(id),
    initialData,
    staleTime: 60_000,
  }});

  return {{
    data,
    isLoading,
    // error: add mutation errors here as string | null
  }};
}}
""",

        f"__tests__/{module_name}.service.test.ts": f"""// jest.mock declarations MUST come before imports (they are hoisted by Jest)
jest.mock("../{module_name}.repository", () => ({{
  get{pascal}ById: jest.fn(),
  // TODO: add other mocked functions
}}));

import {{ get{pascal}ByIdService }} from "../{module_name}.service";
import {{ get{pascal}ById }} from "../{module_name}.repository";

const mockGet{pascal}ById = get{pascal}ById as jest.MockedFunction<typeof get{pascal}ById>;

// IDatabaseClient is mocked via repository — pass an empty stub
const supabase = {{}} as Parameters<typeof get{pascal}ByIdService>[0];

describe("get{pascal}ByIdService", () => {{
  beforeEach(() => jest.clearAllMocks());

  it("returns the item when found", async () => {{
    const item = {{ id: "1", created_at: "2024-01-01" }};
    mockGet{pascal}ById.mockResolvedValueOnce(item as any);
    const result = await get{pascal}ByIdService(supabase, "1");
    expect(result).toEqual(item);
    expect(mockGet{pascal}ById).toHaveBeenCalledWith(supabase, "1");
  }});

  it("throws when item is not found", async () => {{
    mockGet{pascal}ById.mockResolvedValueOnce(null);
    await expect(get{pascal}ByIdService(supabase, "nonexistent")).rejects.toThrow(
      "{pascal} not found"
    );
  }});

  it("propagates repository error", async () => {{
    mockGet{pascal}ById.mockRejectedValueOnce(new Error("DB error"));
    await expect(get{pascal}ByIdService(supabase, "1")).rejects.toThrow("DB error");
  }});
}});
""",
    }

    created = []
    for rel_path, content in files.items():
        full_path = os.path.join(base, rel_path)
        dir_path = os.path.dirname(full_path)
        os.makedirs(dir_path, exist_ok=True)
        if os.path.exists(full_path):
            print(f"  SKIP (exists): {full_path}")
        else:
            with open(full_path, "w", encoding="utf-8") as f:
                f.write(content)
            created.append(full_path)
            print(f"  CREATED: {full_path}")

    print(f"\n✅ Module '{module_name}' scaffolded with {len(created)} files.\n")
    print("Next steps:")
    print("  1. Fill types.ts with your domain types")
    print("  2. Add repository functions for each database query")
    print("  3. Add service functions with business logic")
    print("  4. Add server actions with createRequestContext() + requirePermission()")
    print("  5. Update the hook with your actual data shape and mutations")
    print("  6. Update the test file to cover all service functions")
    print("\nSee .claude/skills/new-module/SKILL.md for full contracts.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scaffold_module.py <module-name>")
        print("Example: python scaffold_module.py notifications")
        sys.exit(1)

    name = sys.argv[1].lower().replace("_", "-")
    scaffold_module(name)
