// Script temporário de teste das rotas de usuários (pode apagar)
const b = "http://localhost:8080";
const T = async (m, u, body) => {
  const r = await fetch(b + u, { method: m, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  console.log(m, u, "->", r.status, (await r.text()).slice(0, 220));
};
(async () => {
  await T("GET", "/users");
  await T("GET", "/users/1");
  await T("GET", "/users/99");
  await T("POST", "/users", { name: "Novo", email: "allysson@email.com", situationId: 1 });
  await T("POST", "/users", { name: "ab", email: "email-invalido", situationId: 1 });
  await T("POST", "/users", { name: "Outro Usuario", email: "outro@email.com", situationId: 7 });
  await T("PUT", "/users/1", { name: "Allysson", email: "teste@email.com", situationId: 1 });
  await T("PUT", "/users/1", { name: "Allysson", email: "allysson@email.com", situationId: 1 });
  await T("DELETE", "/users/3");
  await T("DELETE", "/users/3");
  await T("GET", "/users");
})();
