"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { syncReaderProfile } from "@/lib/reader-auth";
import { safeNext } from "@/lib/safe-redirect";
import { SITE_URL } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ReaderAuthState = {
  message: string;
  status: "idle" | "success" | "error";
};

const success = (message: string): ReaderAuthState => ({
  status: "success",
  message,
});

const error = (message: string): ReaderAuthState => ({
  status: "error",
  message,
});

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function readerSignupAction(
  _previousState: ReaderAuthState,
  formData: FormData,
): Promise<ReaderAuthState> {
  const name = getString(formData, "name");
  const email = getString(formData, "email").toLowerCase();
  const password = getString(formData, "password");

  if (!name || !email || password.length < 6) {
    return error("Enter a name, email, and password with at least 6 characters.");
  }

  const next = safeNext(getString(formData, "next"));
  const supabase = await createSupabaseServerClient();
  const { data, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
      // The confirmation email links here; /auth/confirm signs the reader in
      // and returns them to the page they signed up from.
      emailRedirectTo: `${SITE_URL}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (signUpError) {
    return error(signUpError.message);
  }

  if (data.user) {
    await syncReaderProfile({
      ...data.user,
      user_metadata: {
        name,
      },
    });
  }

  revalidatePath("/account");

  // Only when the project signs new readers straight in; otherwise they finish
  // through the confirmation email, which lands on /auth/confirm.
  if (data.session) {
    redirect(next);
  }

  return success(
    `Almost there. We sent a confirmation link to ${email}. Open it to finish signing up, and it will bring you back to where you were.`,
  );
}

export async function readerLoginAction(
  _previousState: ReaderAuthState,
  formData: FormData,
): Promise<ReaderAuthState> {
  const email = getString(formData, "email").toLowerCase();
  const password = getString(formData, "password");

  if (!email || !password) {
    return error("Enter email and password.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (loginError) {
    return error(loginError.message);
  }

  if (data.user) {
    await syncReaderProfile(data.user);
  }

  revalidatePath("/account");
  redirect(safeNext(getString(formData, "next")));
}

export async function updateReaderPasswordAction(
  _previousState: ReaderAuthState,
  formData: FormData,
): Promise<ReaderAuthState> {
  const password = getString(formData, "password");

  if (password.length < 6) {
    return error("Use a password with at least 6 characters.");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return error("Sign in before updating your password.");
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password,
  });

  if (updateError) {
    return error(updateError.message);
  }

  return success("Password updated.");
}

// Signs out and returns to the home page. Used by the navbar and settings page.
export async function navLogoutAction() {
  const supabase = await createSupabaseServerClient();
  // "local" ends only this browser's session; the default signs out everywhere.
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
