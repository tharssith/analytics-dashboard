import { VouchlyLogo } from "@/components/brand/VouchlyLogo";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";

export default function UpdatePasswordPage() {
  return (
    <main className="flex h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      <VouchlyLogo href="/" variant="lockup" theme="light" size="lg" className="h-11" />
      <p className="mt-2 max-w-sm text-center text-sm text-muted">
        Set a new password
      </p>
      <UpdatePasswordForm />
    </main>
  );
}
