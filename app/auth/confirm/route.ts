import type { EmailOtpType, User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { syncReaderProfile } from "@/lib/reader-auth";
import { safeNext } from "@/lib/safe-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Where the sign-up confirmation email lands. Accepts both link styles Supabase
// can send: the default `?code=` link and the `?token_hash=&type=` template.
// On success the reader is signed in and returned to the page they signed up from.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createSupabaseServerClient();
  let user: User | null = null;

  if (tokenHash && type) {
    ({
      data: { user },
    } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  } else if (code) {
    ({
      data: { user },
    } = await supabase.auth.exchangeCodeForSession(code));
  }

  if (!user) {
    const retry = `/login?confirm=failed&next=${encodeURIComponent(next)}`;
    return NextResponse.redirect(new URL(retry, origin));
  }

  await syncReaderProfile(user);
  return NextResponse.redirect(new URL(next, origin));
}
