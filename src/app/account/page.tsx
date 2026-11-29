import type { Metadata } from "next";
import { PendingPage } from "@/components/ui/PendingPage";

export const metadata: Metadata = { title: "RUBA Passport", robots: { index: false } };

export default function AccountPage() {
  return (
    <PendingPage
      title="RUBA Passport"
      text="Sign-in, membership, registered devices, benefits and order history are designed, but require an authentication and commerce backend before they can work. Nothing is stored or shown until that is connected."
      figma="“Onboarding” (11 frames) and “My page_Account / RUBA Passport” (4 frames)"
    />
  );
}
