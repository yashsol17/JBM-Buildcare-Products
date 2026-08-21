import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";
import TasksWorkspace from "@/features/tasks/components/TasksWorkspace";

export default function ManagerTasksPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager/crm" label="Back to CRM" className="mb-4" />
      <PermissionGate permission="MANAGE_CRM" dashboardHref="/manager">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#214B8F]">Tasks &amp; Follow-Ups</h1>
            <p className="mt-1 text-sm text-slate-500">
              Your worklist — follow-ups, reminders and recurring check-ins.
            </p>
          </div>

          <TasksWorkspace isAdmin={false} />
        </div>
      </PermissionGate>
    </main>
  );
}
