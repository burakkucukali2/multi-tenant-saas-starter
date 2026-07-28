"use client";

import { Badge } from "@components/ui/badge";
import type { AdminWorkspaceMember } from "@modules/admin/types";
import { MailIcon, UsersIcon } from "lucide-react";

interface WorkspaceMembersListProps {
  members: AdminWorkspaceMember[];
}

export function WorkspaceMembersList({ members }: WorkspaceMembersListProps) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <UsersIcon className="size-3.5" />
        Members ({members.length})
      </p>
      <ul className="max-h-48 space-y-1.5 overflow-y-auto">
        {members.map(m => (
          <li
            key={m.id}
            className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
          >
            <div>
              <p className="font-medium">{m.full_name ?? m.email}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <MailIcon className="size-3" />
                {m.email}
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              {m.role}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
