import { notFound, redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function readAdminEmail() {
  const email = process.env.ADMIN_EMAIL?.trim();

  if (!email) {
    throw new Error(
      "ADMIN_EMAIL is not set. Refusing to start with an unprotected admin account.",
    );
  }

  return email.toLowerCase();
}

// Evaluated on first import, so a misconfigured deployment fails loudly at
// startup instead of quietly falling back to a known account.
export const ADMIN_EMAIL = readAdminEmail();

export function isConfiguredAdmin(email: string | undefined | null) {
  return email?.trim().toLowerCase() === ADMIN_EMAIL;
}

export async function syncAdminProfile(authUser: {
  id: string;
  email?: string | null;
  user_metadata?: { name?: string };
}) {
  if (!isConfiguredAdmin(authUser.email)) {
    return null;
  }

  return prisma.user.upsert({
    where: {
      email: ADMIN_EMAIL,
    },
    update: {
      role: UserRole.ADMIN,
    },
    create: {
      id: authUser.id,
      email: ADMIN_EMAIL,
      // No username here: it is @unique, so hardcoding one meant a reader who
      // happened to hold that handle would break the admin's first sign-in.
      // The display name comes from Supabase, and both are editable in settings.
      name: authUser.user_metadata?.name ?? null,
      role: UserRole.ADMIN,
    },
  });
}

export async function getCurrentAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isConfiguredAdmin(user.email)) {
    return null;
  }

  return syncAdminProfile(user);
}

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // One sign-in page for everyone: the studio sends you there and back.
  if (!user) {
    redirect("/login?next=/admin");
  }

  // A signed-in reader gets a plain 404, not a hint that a studio exists.
  const admin = await syncAdminProfile(user);

  if (!admin) {
    notFound();
  }

  return admin;
}
