// Script temporário de teste da rota restrita (pode apagar)
const b = "http://localhost:8080";
const T = async (label, m, u, body, auth) => {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers.Authorization = auth;
  const r = await fetch(b + u, { method: m, headers, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  console.log(label, "->", r.status, t.slice(0, 160));
  try { return JSON.parse(t); } catch { return null; }
};
(async () => {
  await T("Sem token", "GET", "/users");
  await T("Token sem Bearer", "GET", "/users", null, "abc");
  await T("Token falso", "GET", "/users", null, "Bearer qualquercoisa");
  const login = await T("Login", "POST", "/", { email: "allysson@email.com", password: "123456" });
  await T("Token válido", "GET", "/users", null, "Bearer " + login.user.token);
  await T("Outra rota (sem proteção)", "GET", "/users/1");
})();
