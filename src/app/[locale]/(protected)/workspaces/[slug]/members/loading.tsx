import { SettingsMembersTabSkeleton } from "@components/features/settings/members/settings-members-tab-skeleton";

export default function MembersLoading() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
          <SettingsMembersTabSkeleton />
        </div>
      </div>
    </div>
  );
}
