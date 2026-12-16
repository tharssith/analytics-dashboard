import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export function PageSkeleton({
  tiles = 4,
  chart = true,
}: {
  tiles?: number;
  chart?: boolean;
}) {
  return (
    <div className="min-h-[70vh] bg-background px-4 py-6 sm:px-6 lg:px-8">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-3 h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-80" />
      <div className="mt-8 grid grid-cols-12 gap-4">
        {Array.from({ length: tiles }).map((_, index) => (
          <Card key={index} className="col-span-12 h-[168px] sm:col-span-6 xl:col-span-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-2 h-3 w-36" />
            <Skeleton className="mt-4 h-10 w-full" />
          </Card>
        ))}
        {chart ? (
          <>
            <Card className="col-span-12 h-80 lg:col-span-8">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-4 h-64 w-full" />
            </Card>
            <Card className="col-span-12 h-80 lg:col-span-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-6 h-24 w-full" />
            </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function ChartSkeleton({ className = "h-72" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-surface p-5 ${className}`}>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-2 h-3 w-64" />
      <Skeleton className="mt-6 h-52 w-full" />
    </div>
  );
}

export function SpreadsheetSkeleton() {
  return (
    <div className="flex min-h-[70vh] flex-col bg-background">
      <div className="border-b border-border px-4 py-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-3 w-64" />
      </div>
      <div className="p-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-3 h-[420px] w-full" />
      </div>
    </div>
  );
}
