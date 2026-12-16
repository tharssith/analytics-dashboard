import { Skeleton } from "@/components/ui/Skeleton";

export default function LoginLoading() {
  return (
    <main className="flex h-screen flex-col items-center justify-center bg-background px-6">
      <Skeleton className="h-16 w-16 rounded-2xl" />
      <Skeleton className="mt-4 h-7 w-32" />
      <Skeleton className="mt-8 h-11 w-full max-w-sm" />
      <Skeleton className="mt-3 h-11 w-full max-w-sm" />
      <Skeleton className="mt-3 h-11 w-full max-w-sm" />
    </main>
  );
}
