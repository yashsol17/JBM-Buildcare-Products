import BackButton from "@/components/ui/back-button";
import TasksWorkspace from "@/features/tasks/components/TasksWorkspace";

export default function AdminTasksPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin/crm" label="Back to CRM" className="mb-4" />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#214B8F]">Tasks &amp; Follow-Ups</h1>
          <p className="mt-1 text-sm text-slate-500">
            Every Sales Manager&apos;s follow-ups and to-dos, in one place.
          </p>
        </div>

        <TasksWorkspace isAdmin={true} />
      </div>
    </main>
  );
}
