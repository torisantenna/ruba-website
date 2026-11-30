"use client";

import { useStore } from "@/lib/store";
import { SignIn } from "@/components/account/SignIn";
import { Passport } from "@/components/account/Passport";

export function AccountView() {
  const { signedIn, hydrated } = useStore();
  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  return signedIn ? <Passport /> : <SignIn />;
}
