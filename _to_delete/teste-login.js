// Script temporário de teste do login (pode apagar)
const b = "http://localhost:8080";
const T = async (m, u, body) => {
  const r = await fetch(b + u, { method: m, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  console.log(m, u, JSON.stringify(body), "->", r.status, t.slice(0, 260));
  try { return JSON.parse(t); } catch { return null; }
};
(async () => {
  await T("POST", "/", { email: "allysson@email.com" });
  await T("POST", "/", { email: "naoexiste@email.com", password: "123456" });
  await T("POST", "/", { email: "allysson@email.com", password: "senhaerrada" });
  const ok = await T("POST", "/", { email: "allysson@email.com", password: "123456" });
  if (ok && ok.user) {
    const payload = JSON.parse(Buffer.from(ok.user.token.split(".")[1], "base64url").toString());
    console.log("payload do token:", payload, "expira em dias:", (payload.exp - payload.iat) / 86400);
  }
})();
