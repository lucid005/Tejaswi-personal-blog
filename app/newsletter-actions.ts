"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type NewsletterState = {
  message: string;
  status: "idle" | "success" | "error";
};

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function subscribeNewsletterAction(
  _previousState: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const name = getString(formData, "name");
  const email = getString(formData, "email").toLowerCase();

  if (!name || !email) {
    return {
      status: "error",
      message: "Enter your name and email address.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Enter a valid email address.",
    };
  }

  await prisma.newsletterSubscriber.upsert({
    where: {
      email,
    },
    update: {
      name,
      active: true,
    },
    create: {
      name,
      email,
    },
  });

  // A signed-in reader who subscribed with their own email loses the navbar
  // Subscribe button; refresh so it goes straight away.
  revalidatePath("/", "layout");

  return {
    status: "success",
    message: "You are signed up for updates.",
  };
}

/**
 * The newsletter switch in account settings. Works on the signed-in reader's
 * own email only, so nobody can unsubscribe someone else.
 */
export async function setMyNewsletterAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect("/login?next=/account/settings");
  }

  const email = user.email.toLowerCase();
  const subscribe = getString(formData, "subscribe") === "on";

  if (subscribe) {
    const name = user.user_metadata?.name;
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email, name: typeof name === "string" ? name.trim() || null : null },
    });
  } else {
    await prisma.newsletterSubscriber.updateMany({
      where: { email },
      data: { active: false },
    });
  }

  revalidatePath("/", "layout");
}
