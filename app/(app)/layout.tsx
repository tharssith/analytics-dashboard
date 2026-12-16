import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { FiltersProvider } from "@/lib/filters-context";
import { getOrSeedHrRecords } from "@/lib/hr-store";
import { getStoredDataset } from "@/lib/dataset-store";
import { AppErrorToast } from "@/components/ui/AppErrorToast";
import { AppShell } from "@/components/shell/AppShell";
import { auth } from "@/lib/auth/server";
import { isNeonAuthConfigured } from "@/lib/auth/env";

export const dynamic = "force-dynamic";

function AppSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 border-r border-border p-4 xl:block">
        <Skeleton className="h-8 w-28" />
        <div className="mt-8 space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-3 h-8 w-64" />
        <div className="mt-8 grid grid-cols-12 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card
              key={index}
              className="col-span-12 h-[168px] p-4 sm:col-span-6 xl:col-span-3"
            >
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-4 h-8 w-20" />
              <Skeleton className="mt-2 h-3 w-36" />
              <Skeleton className="mt-4 h-10 w-full" />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

async function RecordsShell({ children }: { children: React.ReactNode }) {
  if (!isNeonAuthConfigured()) redirect("/login");
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/login");

  const [{ records, error }, stored] = await Promise.all([
    getOrSeedHrRecords(),
    getStoredDataset(),
  ]);
  return (
    <FiltersProvider
      userId={session.user.id}
      initialRecords={records}
      initialError={error}
      initialDataset={stored.dataset}
    >
      <AppErrorToast />
      <AppShell>{children}</AppShell>
    </FiltersProvider>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <RecordsShell>{children}</RecordsShell>
    </Suspense>
  );
}
