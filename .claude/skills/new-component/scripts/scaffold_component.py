#!/usr/bin/env python3
"""
Scaffold a UI component in the correct directory with the right boilerplate.
Usage: python scaffold_component.py <ComponentName> --type ui|shared|feature|layout [--module module-name]
Examples:
  python scaffold_component.py StatusBadge --type ui
  python scaffold_component.py EmptyState --type shared
  python scaffold_component.py MembersList --type feature --module workspace
  python scaffold_component.py AppSidebar --type layout
"""

import argparse
import os
import re
import sys

def to_kebab_case(pascal: str) -> str:
    return re.sub(r"(?<!^)(?=[A-Z])", "-", pascal).lower()

def scaffold_component(name: str, comp_type: str, module: str | None):
    kebab = to_kebab_case(name)

    type_dirs = {
        "ui": "src/components/ui",
        "shared": "src/components/shared",
        "feature": f"src/components/features/{module}" if module else "src/components/features",
        "layout": "src/components/layout",
    }

    target_dir = type_dirs[comp_type]
    file_path = os.path.join(target_dir, f"{kebab}.tsx")

    os.makedirs(target_dir, exist_ok=True)

    if os.path.exists(file_path):
        print(f"File already exists: {file_path}")
        sys.exit(1)

    if comp_type == "ui":
        content = _ui_template(name, kebab)
    elif comp_type == "shared":
        content = _shared_template(name)
    elif comp_type == "feature":
        content = _feature_template(name, module)
    else:
        content = _layout_template(name)

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)

    print(f"CREATED: {file_path}")
    print(f"\nType: {comp_type}")
    print("\nNext steps:")
    if comp_type == "ui":
        print("  1. Define your CVA variants (variant, size, etc.)")
        print("  2. Add data-slot attribute with descriptive name")
        print("  3. Export both component AND variants constant")
        print("  4. Add export to src/components/ui/index.ts")
    elif comp_type == "shared":
        print("  1. Define the Props interface")
        print("  2. Add 'use client' only if you need React hooks or event handlers")
        print("  3. Only import from @components/ui, @lib, or @components/shared")
    elif comp_type == "feature":
        print("  1. Add 'use client' (feature components are usually interactive)")
        print("  2. Import the module hook (e.g. useMembers) not the action directly")
        print("  3. Accept initialData from parent server component")
    else:
        print("  1. Decide if server or client (layouts are usually server)")
        print("  2. Fetch data with async if server component")

    print("\nSee .claude/skills/new-component/SKILL.md for full rules.")


def _ui_template(name: str, kebab: str) -> str:
    slot = kebab
    return f"""import * as React from "react";

import {{ cn }} from "@lib/utils";
import {{ type VariantProps, cva }} from "class-variance-authority";
import {{ Slot }} from "radix-ui";

// TODO: define your variants
const {name[0].lower() + name[1:]}Variants = cva(
  // Base classes — always applied
  "inline-flex items-center rounded-md text-sm font-medium transition-colors",
  {{
    variants: {{
      variant: {{
        default: "bg-primary text-primary-foreground",
        outline: "border border-border bg-background hover:bg-muted",
        ghost: "hover:bg-muted hover:text-foreground",
      }},
      size: {{
        default: "h-8 px-3 gap-1.5",
        sm: "h-7 px-2.5 text-xs gap-1",
        lg: "h-9 px-4 gap-2",
      }},
    }},
    defaultVariants: {{
      variant: "default",
      size: "default",
    }},
  }}
);

function {name}({{
  className,
  variant,
  size,
  asChild = false,
  ...props
}}: React.ComponentProps<"div"> &
  VariantProps<typeof {name[0].lower() + name[1:]}Variants> & {{
    asChild?: boolean;
  }}) {{
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="{slot}"
      data-variant={{variant}}
      className={{cn({name[0].lower() + name[1:]}Variants({{ variant, size, className }}))}}
      {{...props}}
    />
  );
}}

export {{ {name}, {name[0].lower() + name[1:]}Variants }};
"""


def _shared_template(name: str) -> str:
    return f"""interface {name}Props {{
  // TODO: define props
  className?: string;
  children?: React.ReactNode;
}}

export function {name}({{ className, children }}: {name}Props) {{
  return (
    <div className={{className}}>
      {{children}}
    </div>
  );
}}
"""


def _feature_template(name: str, module: str | None) -> str:
    hook_note = f"// TODO: import the {module} hook and replace placeholder" if module else "// TODO: import the relevant module hook"
    return f""""use client";

import React from "react";
// {hook_note}

interface {name}Props {{
  // TODO: add props — usually slug + initialData
  className?: string;
}}

export function {name}({{ className }}: {name}Props) {{
  // TODO: use module hook with initialData
  // const {{ data, isLoading }} = useXxx({{ slug, initialData }});

  return (
    <div className={{className}}>
      {{/* TODO: render component */}}
    </div>
  );
}}
"""


def _layout_template(name: str) -> str:
    return f"""interface {name}Props {{
  children?: React.ReactNode;
  className?: string;
}}

export function {name}({{ children, className }}: {name}Props) {{
  return (
    <div className={{className}}>
      {{children}}
    </div>
  );
}}
"""


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scaffold a UI component")
    parser.add_argument("name", help="Component name in PascalCase (e.g. StatusBadge)")
    parser.add_argument(
        "--type",
        choices=["ui", "shared", "feature", "layout"],
        required=True,
        help="Component type",
    )
    parser.add_argument(
        "--module",
        help="Module name for feature components (e.g. workspace)",
        default=None,
    )
    args = parser.parse_args()

    if args.type == "feature" and not args.module:
        print("Warning: --module is recommended for feature components")
        print("Example: --module workspace")

    scaffold_component(args.name, args.type, args.module)
