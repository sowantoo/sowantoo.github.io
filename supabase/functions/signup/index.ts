// 아이디 + 비밀번호 회원가입 (이메일 인증 없음).
// 공개 엔드포인트라 JWT 검증을 끄고, 입력값은 여기서 직접 검사한다.
//   POST { action: "check", username?, nickname? }        -> { username_taken, nickname_taken }
//   POST { action: "signup", username, password, nickname } -> { ok: true } | { error }
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMAIN = "id.sowon.invalid"; // 로그인용 내부 주소. 메일은 보내지 않는다.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const USER_RE = /^[a-z0-9_]{3,20}$/;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function taken(username?: string, nickname?: string) {
  let username_taken = false, nickname_taken = false;
  if (username) {
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("username", username);
    username_taken = (count ?? 0) > 0;
  }
  if (nickname) {
    const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).ilike("nickname", nickname.replace(/[\\%_]/g, (c) => "\\" + c));
    nickname_taken = (count ?? 0) > 0;
  }
  return { username_taken, nickname_taken };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }

  const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
  const nickname = typeof b.nickname === "string" ? b.nickname.trim() : "";
  const password = typeof b.password === "string" ? b.password : "";

  if (b.action === "check") {
    return json(await taken(USER_RE.test(username) ? username : undefined, nickname && nickname.length <= 24 ? nickname : undefined));
  }
  if (b.action !== "signup") return json({ error: "잘못된 요청이에요." }, 400);

  if (!USER_RE.test(username)) return json({ error: "아이디는 영어 소문자, 숫자, _ 로 3~20자예요." }, 400);
  if (!nickname || nickname.length > 24) return json({ error: "닉네임은 1~24자예요." }, 400);
  if (password.length < 6 || password.length > 72) return json({ error: "비밀번호는 6자 이상이에요." }, 400);

  const t = await taken(username, nickname);
  if (t.username_taken) return json({ error: "이미 있는 아이디예요." }, 409);
  if (t.nickname_taken) return json({ error: "이미 있는 닉네임이에요." }, 409);

  const { error } = await admin.auth.admin.createUser({
    email: `${username}@${DOMAIN}`,
    password,
    email_confirm: true,
    user_metadata: { username, nickname },
  });
  if (error) {
    console.error("createUser failed:", error.message);
    // 동시에 같은 아이디/닉네임으로 가입하면 DB 고유 제약에서 막힌다
    return json({ error: "이미 있는 아이디나 닉네임이에요." }, 409);
  }
  return json({ ok: true });
});
