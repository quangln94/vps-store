import { compare, hash } from "bcryptjs";

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase auth environment variables");
  return { url, key };
}

export async function findUserByEmail(email: string) {
  const { url, key } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/users?select=id,name,email,password_hash&email=eq.${encodeURIComponent(email)}&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not query users");
  const users = (await response.json()) as Array<{ id: string; name: string; email: string; password_hash: string }>;
  return users[0] ?? null;
}

export async function createUser(name: string, email: string, password: string) {
  const { url, key } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/users`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ name, email, password_hash: await hash(password, 12) }),
  });
  if (!response.ok) throw new Error("Could not create user");
  const users = (await response.json()) as Array<{ id: string; name: string; email: string }>;
  return users[0];
}

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user || !(await compare(password, user.password_hash))) return null;
  return { id: user.id, name: user.name, email: user.email };
}
