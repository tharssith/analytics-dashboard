"use client";

import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import { flushAllPersists } from "@/lib/persist-queue";
import { clearUploadDraft } from "@/lib/upload-draft";

export function LogoutButton() {
  return (
    <button
      type="button"
      className="btn-press btn-secondary min-h-11 px-3 text-sm"
      onClick={() => {
        void (async () => {
          await flushAllPersists();
          clearUploadDraft();
          await logoutAction();
        })();
      }}
    >
      <LogOut size={16} className="text-accent" />
      Log Out
    </button>
  );
}
