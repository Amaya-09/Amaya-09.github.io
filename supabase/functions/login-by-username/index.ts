import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://amaya-09.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "null",
]);

function json(body: unknown, status: number, origin: string) {
  const allowOrigin = origin ? origin : "*";
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": allowOrigin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
}

function apiKeyFromEnv(name: string, legacyName: string): string | null {
  const map = Deno.env.get(name);
  if (map) {
    try {
      const keys = JSON.parse(map);
      if (typeof keys.default === "string") return keys.default;
    } catch {
      return null;
    }
  }
  return Deno.env.get(legacyName) ?? null;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (origin && !allowedOrigins.has(origin)) return new Response("Forbidden", { status: 403 });
  if (req.method === "OPTIONS") return json({ ok: true }, 200, origin);
  if (req.method !== "POST") return json({ ok: false, message: "Método no permitido." }, 405, origin);

  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, message: "Solicitud no válida." }, 400, origin);
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username) || password.length < 8 || password.length > 256) {
    return json({ ok: false, message: "El nick o la contraseña no son correctos." }, 200, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const secretKey = apiKeyFromEnv("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  const publishableKey = apiKeyFromEnv("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  if (!url || !secretKey || !publishableKey) {
    console.error("login-by-username is missing Supabase environment keys");
    return json({ ok: false, message: "El inicio por nick no está configurado todavía." }, 500, origin);
  }

  const admin = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const auth = createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profileId, error: lookupError } = await admin.rpc(
    "find_profile_id_by_username",
    { p_username: username },
  );
  if (lookupError) {
    console.error("login-by-username could not look up the profile");
    return json({ ok: false, message: "El inicio por nick no está configurado todavía." }, 500, origin);
  }
  if (!profileId) return json({ ok: false, message: "El nick o la contraseña no son correctos." }, 200, origin);

  const { data: userData, error: userError } = await admin.auth.admin.getUserById(profileId);
  const email = userData.user?.email;
  if (userError || !email) return json({ ok: false, message: "El nick o la contraseña no son correctos." }, 200, origin);

  const normalizedPassword = password.toLowerCase();
  const attempts = [...new Set([normalizedPassword, password])];
  let loginData: { session: typeof auth.auth | null } | null = null;
  for (const candidate of attempts) {
    const result = await auth.auth.signInWithPassword({ email, password: candidate });
    if (!result.error && result.data.session) {
      loginData = result.data;
      // Al entrar correctamente con una contraseña antigua, normalízala para
      // que desde ahora se acepte igual escrita en mayúsculas o minúsculas.
      if (candidate !== normalizedPassword) {
        const { error: updateError } = await auth.auth.updateUser({ password: normalizedPassword });
        if (updateError) console.error("login-by-username could not normalize an existing password");
      }
      break;
    }
  }
  if (!loginData?.session) {
    return json({ ok: false, message: "El nick o la contraseña no son correctos." }, 200, origin);
  }

  return json({ ok: true, session: loginData.session }, 200, origin);
});
