// Script temporário de teste da criptografia de senha (pode apagar)
const b = "http://localhost:8080";
const T = async (m, u, body) => {
  const r = await fetch(b + u, { method: m, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  console.log(m, u, "->", r.status, t.slice(0, 230));
  try { return JSON.parse(t); } catch { return null; }
};
(async () => {
  const ok = await T("POST", "/users", { name: "Teste Bcrypt", email: "bcrypt@email.com", password: "123456", situationId: 1 });
  await T("PATCH", "/users-password/1", {});
  await T("PATCH", "/users-password/1", { password: "123" });
  await T("PATCH", "/users-password/99", { password: "123456" });
  // Usuários do seed estavam com senha vazia: definir a senha padrão do seed (123456), já criptografada
  await T("PATCH", "/users-password/1", { password: "123456" });
  await T("PATCH", "/users-password/2", { password: "123456" });
  if (ok && ok.user) await T("DELETE", "/users/" + ok.user.id);
})();
