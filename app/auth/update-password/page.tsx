import { VouchlyLogo } from "@/components/brand/VouchlyLogo";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";

export default function UpdatePasswordPage() {
  return (
    <main className="flex h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      <VouchlyLogo href="/" variant="stacked" theme="light" size="lg" />
      <p className="mt-3 max-w-sm text-center text-sm text-muted">
        Set a new password
      </p>
      <UpdatePasswordForm />
    </main>
  );
}
