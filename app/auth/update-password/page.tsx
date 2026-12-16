import { Logo } from "@/components/brand/Logo";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export const metadata = {
  title: "Update password",
};

export default function UpdatePasswordPage() {
  return (
    <main className="flex h-screen flex-col items-center justify-center overflow-hidden bg-background px-6">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Logo href="/" stacked />
      <p className="mt-3 max-w-sm text-center text-sm text-muted">
        Set a new password
      </p>
      <UpdatePasswordForm />
    </main>
  );
}
