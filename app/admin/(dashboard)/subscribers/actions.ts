"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

/**
 * Takes someone off the newsletter, for people who ask by message. Marks them
 * as left rather than deleting, so the list keeps a record; signing up again
 * turns them back on.
 */
export async function removeSubscriberAction(formData: FormData) {
  await requireAdmin();
  const id = formData.get("subscriberId");
  if (typeof id !== "string" || !id) return;

  await prisma.newsletterSubscriber.updateMany({
    where: { id },
    data: { active: false },
  });

  revalidatePath("/admin/subscribers");
  revalidatePath("/admin");
}
