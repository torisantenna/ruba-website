import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "./AccountView";

export const metadata: Metadata = { title: "RUBA Passport", robots: { index: false } };

/** Account — signed out: demo sign-in (Onboarding 05–07). Signed in: RUBA Passport (4 sections). */
export default function AccountPage() {
  return (
    <Suspense>
      <AccountView />
    </Suspense>
  );
}
