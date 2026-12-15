import { redirect } from "next/navigation";

// Settings moved to /account/settings; keep old links working.
export default function OldSettingsPage() {
  redirect("/account/settings");
}
