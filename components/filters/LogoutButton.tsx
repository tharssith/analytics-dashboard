"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import { flushAllPersists } from "@/lib/persist-queue";
import { clearUploadDraft } from "@/lib/upload-draft";

export function LogoutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn-press btn-secondary min-h-11 px-3 text-sm disabled:opacity-40"
      disabled={pending}
      onClick={() => {
        startTransition(() => {
          void (async () => {
            await flushAllPersists();
            clearUploadDraft();
            await logoutAction();
          })();
        });
      }}
    >
      <LogOut size={16} className="text-accent" />
      {pending ? "Signing out…" : "Log Out"}
    </button>
  );
}
