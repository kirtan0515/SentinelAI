/**
 * Hosted demo helper: creates a throwaway account so every visitor starts with
 * empty chat history and nobody shares credentials.
 */
export async function startLiveDemo(): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
  const id = crypto.randomUUID().replace(/-/g, "");
  const creds = {
    email: `demo-${id.slice(0, 10)}@example.com`,
    username: `demo-${id.slice(0, 10)}`,
    password: id.slice(10, 30) + "Aa1!",
    full_name: "Demo visitor",
  };

  let reg: Response;
  try {
    reg = await fetch(`${apiUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
  } catch {
    throw new Error("The server is waking up. Wait a few seconds and try again.");
  }
  if (!reg.ok) throw new Error("Could not create a demo account. Try again.");

  const login = await fetch(`${apiUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: creds.email, password: creds.password }),
  });
  if (!login.ok) throw new Error("Could not sign in to the demo account. Try again.");

  const data = await login.json();
  localStorage.setItem("access_token", data.access_token);
  localStorage.setItem("refresh_token", data.refresh_token);
}
