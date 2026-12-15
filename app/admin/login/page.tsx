import { redirect } from "next/navigation";

// The studio now uses the normal sign-in page; keep old bookmarks working.
export default function OldAdminLoginPage() {
  redirect("/login?next=/admin");
}
