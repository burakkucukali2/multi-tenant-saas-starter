#!/usr/bin/env python3
"""
DEPRECATED — this project no longer uses timestamp-based migration files.

The canonical source of truth is supabase/migrations/schema/.
Use new_schema_module.py instead:

  python .claude/skills/db-migration/scripts/new_schema_module.py <layer> <domain>

Layers: tables | rls_policies | functions | seeds

Example:
  python .claude/skills/db-migration/scripts/new_schema_module.py tables notifications

See .claude/skills/db-migration/SKILL.md for the full schema-first workflow.
"""

import sys

print(__doc__)
sys.exit(1)
