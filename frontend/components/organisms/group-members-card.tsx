"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import type { GroupMember } from "@/types/receipt";

type GroupMembersCardProps = {
  members: GroupMember[];
  currentMemberId: string | null;
};

export function GroupMembersCard({ members, currentMemberId }: GroupMembersCardProps) {
  return (
    <Card className="bg-mochi-blueberry/20 border-mochi-blueberry/50 shadow-[3px_3px_0px_0px_hsl(var(--mochi-blueberry))] hover:shadow-[4px_4px_0px_0px_hsl(var(--mochi-blueberry))]">
      <CardHeader>
        <CardTitle className="text-blue-700">Group Members</CardTitle>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No members have joined this receipt yet.</p>
        ) : (
          <ul className="space-y-2">
            {members.map((member) => (
              <li
                key={member.id}
                className="rounded-lg border border-mochi-blueberry/40 bg-white/70 px-3 py-2 text-sm font-medium"
              >
                {member.name}
                {String(member.id) === currentMemberId && (
                  <span className="ml-1 text-mochi-blueberry font-semibold">(me)</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
