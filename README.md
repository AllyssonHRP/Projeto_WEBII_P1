# Projeto_Aula01 — API REST com Node.js

API REST feita com **Node.js, Express, TypeScript, TypeORM e MySQL**. Ela faz o cadastro de situações, usuários e produtos, tem login com **token JWT**, senhas criptografadas com **bcrypt**, recuperação de senha por e-mail (**Nodemailer**), validação com **Yup** e paginação.

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou mais novo (o projeto foi feito com o Node 24)
- [MySQL](https://dev.mysql.com/downloads/) 8 rodando na sua máquina
- [Postman](https://www.postman.com/) para testar as rotas
- Conta grátis no [Mailtrap](https://mailtrap.io/) para testar o envio de e-mail (opcional)

> **Windows / PowerShell:** se aparecer o erro *"a execução de scripts foi desabilitada neste sistema"* ao rodar `npm`, use o **Prompt de Comando (cmd)** ou o terminal do VS Code com cmd. Outra opção é trocar `npm` por `npm.cmd` nos comandos.

---

## Como rodar o projeto

### 1. Baixar o projeto e instalar as dependências

```bash
git clone https://github.com/AllyssonHRP/Projeto_WEBII_P1_P2.git
cd "Nome da sua pasta"
npm install
```

### 2. Criar o banco de dados

No MySQL (Workbench, phpMyAdmin ou terminal), crie um banco vazio:

```sql
CREATE DATABASE nodeapi;
```

### 3. Configurar o arquivo `.env`

Crie um arquivo chamado `.env` na raiz do projeto. Use este modelo (ou copie o `.env.example`, se ele existir na sua pasta) e preencha com os seus dados:

```env
DB_DIALECT="mysql"
DB_HOST="localhost"
DB_PORT=3306

DB_DATABASE="nodeapi"
DB_USERNAME="root"
DB_PASSWORD="sua_senha_do_mysql"

PORT=8080

# Segredo usado para gerar o token JWT de login (coloque um texto longo e aleatório)
JWT_SECRET="troque_por_um_segredo_bem_grande"

# Nome do aplicativo / empresa (aparece no e-mail)
APP="Projeto Aula01"

# E-mail do administrador (aparece na mensagem de erro de envio)
EMAIL_ADM="seu_email@exemplo.com"

# Credenciais para enviar e-mail (Mailtrap: Email Testing > Inbox > SMTP)
EMAIL_FROM="noreply@projetoaula01.com"
EMAIL_HOST="sandbox.smtp.mailtrap.io"
EMAIL_PORT=2525
EMAIL_USER="usuario_do_mailtrap"
EMAIL_PASS="senha_do_mailtrap"
```

> Dica: para gerar um `JWT_SECRET` aleatório, rode
> `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

O arquivo `.env` **não vai para o GitHub** (está no `.gitignore`), porque guarda senhas.

### 4. Criar as tabelas (migrações)

```bash
npm run migration:run
```

Esse comando compila o projeto e cria as tabelas `situations` e `users` no banco, com as colunas de senha e de recuperação de senha.

### 5. Cadastrar os dados iniciais (seeds)

```bash
npm run seed
```

São cadastrados:
- as situações **Ativo**, **Inativo** e **Pendente**;
- dois usuários de exemplo, com a senha **`123456`**:
  - `allysson@email.com`
  - `teste@email.com`

> Os seeds só cadastram se a tabela estiver vazia, então pode rodar mais de uma vez sem duplicar nada.

### 6. Iniciar a API

```bash
npm run start:watch
```

A API sobe em **http://localhost:8080** e reinicia sozinha quando você altera o código.
Para subir sem esse modo de desenvolvimento: `npm run build` e depois `npm start`.

Para conferir se está no ar, abra **http://localhost:8080/test-connection** no navegador. A resposta deve ser:
`{"messagem":"Conexão com a API realizada com sucesso!"}`

---

## Testando com o Postman

1. No Postman, clique em **Import** e escolha o arquivo `Postman/postman_collection.json`.
2. A coleção já tem a variável `{{ambiente}}` = `http://localhost:8080`.
3. Rode **Autenticação → Login** com um dos usuários do seed. O token é salvo sozinho na variável `{{token}}`.
4. As rotas protegidas (como **Users → Consulta**) já mandam `Authorization: Bearer {{token}}`.

---

## Comandos disponíveis

| Comando | O que faz |
|---|---|
| `npm run start:watch` | Compila e roda a API, reiniciando a cada alteração (desenvolvimento) |
| `npm run build` | Compila o TypeScript de `src/` para `dist/` |
| `npm start` | Roda a versão compilada (`dist/index.js`) |
| `npm run migration:run` | Cria / atualiza as tabelas no banco |
| `npm run migration:revert` | Desfaz a última migração |
| `npm run seed` | Cadastra os dados iniciais |

---

## Principais rotas

Endereço base: `http://localhost:8080`

| Método | Rota | Descrição | Precisa de token? |
|---|---|---|---|
| POST | `/` | Login (e-mail e senha) → devolve o token | Não |
| GET | `/validate-token` | Verifica se o token é válido | Sim |
| POST | `/new-user` | Cadastro público de usuário | Não |
| POST | `/recover-password` | Envia por e-mail o link para recuperar a senha | Não |
| POST | `/validate-recover-password` | Valida a chave de recuperação | Não |
| PUT | `/update-password` | Troca a senha usando a chave | Não |
| GET | `/users?page=1&limit=10` | Lista os usuários (com a situação) | Sim |
| GET / POST | `/users`, `/users/:id` | Visualizar e cadastrar usuário | Não |
| PUT / DELETE | `/users/:id` | Editar e apagar usuário | Não |
| PATCH | `/users-password/:id` | Trocar a senha do usuário | Não |
| GET / POST / PUT / DELETE | `/situations`, `/situations/:id` | CRUD de situações | Não |
| GET | `/test-connection` | Testa se a API está no ar | Não |

As rotas de produtos (`/products`, `/product-categories` e `/product-situations`) já existem no código. **Mas ainda não há migrações para essas tabelas**, então elas respondem erro até as tabelas serem criadas no banco.

---

## Estrutura de pastas

```
src/
├── controllers/   # Rotas (Auth, Users, Situations, Products, ...)
├── entity/        # Entidades do TypeORM (tabelas)
├── middlewares/   # AuthMiddleware (validação do token JWT)
├── migration/     # Migrações do banco
├── seeds/         # Dados iniciais
├── services/      # AuthService (login) e PaginationService (paginação)
├── data-source.ts # Conexão com o banco
├── index.ts       # Servidor Express
└── run-seeds.ts   # Executa os seeds
Postman/           # Coleção de testes do Postman
```

---

## Problemas comuns

- **`Error na conexão com o banco de dados`**: confira se o MySQL está rodando e se os dados `DB_*` do `.env` estão corretos. Confira também se o banco (`nodeapi`) foi criado.
- **`E-mail não enviado...` em `/recover-password`**: preencha `EMAIL_USER` e `EMAIL_PASS` com as credenciais do Mailtrap e reinicie a API.
- **`Token não encontrado` / `Token inválido ou expirado`**: faça o login de novo e use o token novo (ele vale por 7 dias).
- **Porta 8080 ocupada**: troque o `PORT` no `.env`.
