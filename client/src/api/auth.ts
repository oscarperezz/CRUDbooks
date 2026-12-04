export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
}

export interface Session {
  user?: SessionUser;
  expires?: string;
}

async function getCsrfToken(): Promise<string> {
  const res = await fetch("/auth/csrf", { credentials: "include" });
  const data = await res.json();
  return data.csrfToken;
}

export async function getSession(): Promise<Session | null> {
  const res = await fetch("/auth/session", { credentials: "include" });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.user ? data : null;
}

export async function signInWithCredentials(email: string, password: string): Promise<SessionUser> {
  const csrfToken = await getCsrfToken();

  const body = new URLSearchParams({
    csrfToken,
    email,
    password,
    callbackUrl: "/",
  });

  await fetch("/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    credentials: "include",
  });

  const session = await getSession();
  if (!session?.user) {
    throw new Error("Invalid email or password");
  }
  return session.user;
}

export async function registerUser(name: string, email: string, password: string): Promise<void> {
  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
    credentials: "include",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Registration failed");
  }
}

export async function signOutUser(): Promise<void> {
  const csrfToken = await getCsrfToken();
  const body = new URLSearchParams({
    csrfToken,
    callbackUrl: "/signin",
  });

  await fetch("/auth/signout", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    credentials: "include",
  });
}
