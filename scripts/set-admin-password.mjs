// Set a new password for the admin account (ADMIN_EMAIL in .env).
// Run from the project folder:  node --env-file=.env scripts/set-admin-password.mjs
// Add --check to only confirm the account exists, without changing anything.
// The password is typed here, hidden, and goes straight to Supabase.

import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

if (!url || !key || !email) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY or ADMIN_EMAIL. Run with --env-file=.env.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ponytail: scans the first 1000 sign-ins only; page through if the blog ever has more readers.
const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
if (error) {
  console.error(`Could not read accounts: ${error.message}`);
  process.exit(1);
}

const admin = data.users.find((user) => user.email?.toLowerCase() === email);
if (!admin) {
  console.error("No sign-in account exists for ADMIN_EMAIL. Create it with the sign-up form on /login first.");
  process.exit(1);
}

if (process.argv.includes("--check")) {
  console.log("Found the admin account. Nothing was changed.");
  process.exit(0);
}

// Hide what is typed, like a normal password prompt.
let muted = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!muted) process.stdout.write(chunk, encoding);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

async function askHidden(question) {
  process.stdout.write(question);
  muted = true;
  const answer = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  return answer;
}

const password = await askHidden("New admin password (at least 6 characters): ");
const repeat = await askHidden("Type it again: ");
rl.close();

if (password.length < 6) {
  console.error("Too short. Nothing was changed.");
  process.exit(1);
}
if (password !== repeat) {
  console.error("The two passwords did not match. Nothing was changed.");
  process.exit(1);
}

const { error: updateError } = await supabase.auth.admin.updateUserById(admin.id, {
  password,
  // An account that never confirmed its email could not sign in at all.
  email_confirm: true,
});

if (updateError) {
  console.error(`Supabase refused the change: ${updateError.message}`);
  process.exit(1);
}

console.log("Password updated. Sign in on /login with the ADMIN_EMAIL address and this password.");
