// Script temporário de teste da senha no cadastro de usuários (pode apagar)
const b = "http://localhost:8080";
const T = async (m, u, body) => {
  const r = await fetch(b + u, { method: m, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  console.log(m, u, "->", r.status, t.slice(0, 200));
  try { return JSON.parse(t); } catch { return null; }
};
(async () => {
  await T("POST", "/users", { name: "Teste Senha", email: "senha@email.com", situationId: 1 });
  await T("POST", "/users", { name: "Teste Senha", email: "senha@email.com", password: "123", situationId: 1 });
  const ok = await T("POST", "/users", { name: "Teste Senha", email: "senha@email.com", password: "123456", situationId: 1 });
  if (ok && ok.user) await T("DELETE", "/users/" + ok.user.id);
})();
