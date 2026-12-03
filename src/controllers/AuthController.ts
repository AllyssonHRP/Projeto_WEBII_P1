import express, { Request, Response } from "express";
// Importar o serviço de autenticação
import { AuthService } from "../services/AuthService";
// Importar a conexão com o banco de dados e a entidade de usuário
import { AppDataSource } from "../data-source";
import { Users } from "../entity/Users";
import { Situation } from "../entity/Situations";
// Importar o middleware que valida o token
import { verifyToken, AuthRequest } from "../middlewares/AuthMiddleware";
// Importar o Yup para validar os campos
import * as yup from "yup";
// Importar o crypto (nativo do Node) para gerar a chave aleatória de recuperação
import crypto from "crypto";
// Importar o Nodemailer para enviar e-mail
import nodemailer from "nodemailer";

const router = express.Router()

// Rota de login: o usuário envia e-mail e senha e recebe os dados com o token
// Postman: POST http://localhost:8080/
// Corpo (JSON): { "email": "allyssonroque123@gmail.com", "password": "123456" }
router.post("/", async (req: Request, res: Response) => {
  try {
    // Extrair o e-mail e a senha do corpo da requisição
    const { email, password } = req.body;

    // Verificar se o e-mail e a senha foram enviados
    if (!email || !password) {
      res.status(400).json({
        messagem: "E-mail e senha são obrigatórios!",
      });
      return;
    }

    // Criar a instância do serviço de autenticação
    const authService = new AuthService();

    // Validar as credenciais e gerar o token
    const userData = await authService.login(email, password);

    // Retornar sucesso com os dados do usuário e o token
    res.status(200).json({
      messagem: "Login realizado com sucesso!",
      user: userData,
    });
    return;
  } catch (error: any) {
    // Erro de login: 401 (não autorizado)
    res.status(401).json({
      messagem: error.message || "Erro ao realizar login!",
    });
    return;
  }
});

// Rota para verificar se o token é válido (rota restrita: precisa do token no cabeçalho)
// Postman: GET http://localhost:8080/validate-token  (Authorization: Bearer <token>)
router.get("/validate-token", verifyToken, async (req: AuthRequest, res: Response) => {
  res.status(200).json({
    messagem: "Token válido!",
    userId: req.userId,
  });
  return;
});

// Cadastro PÚBLICO de novo usuário (não precisa de token), para quem vem da tela de login
// Postman: POST http://localhost:8080/new-user
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "password": "123456", "situationId": 1 }
router.post("/new-user", async (req: Request, res: Response) => {
  try {
    // Receber os dados enviados no corpo da requisição
    const data = req.body;

    // Validar os dados com o Yup
    const schema = yup.object().shape({
      name: yup.string()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve ter no mínimo 3 caracteres!"),
      email: yup.string()
        .email("E-mail inválido!")
        .required("O campo e-mail é obrigatório!"),
      password: yup.string()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
      situationId: yup.number()
        .typeError("A situação deve ser um número!")
        .required("O campo situação é obrigatório!"),
    });

    await schema.validate(data, { abortEarly: false });

    // Obter os repositórios de usuários e situações
    const userRepository = AppDataSource.getRepository(Users);
    const situationRepository = AppDataSource.getRepository(Situation);

    // Verificar se já existe um usuário com o mesmo e-mail (o e-mail é único)
    const existingUser = await userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      res.status(400).json({
        messagem: "Já existe um usuário cadastrado com esse e-mail!",
      });
      return;
    }

    // Verificar se a situação informada existe
    const situation = await situationRepository.findOneBy({ id: Number(data.situationId) });

    if (!situation) {
      res.status(400).json({
        messagem: "A situação informada não existe!",
      });
      return;
    }

    // A senha é criptografada automaticamente pela entidade Users (@BeforeInsert)

    // Criar o novo usuário com os dados recebidos
    const newUser = userRepository.create({
      name: data.name,
      email: data.email,
      password: data.password,
      situation,
    });

    // Salvar o usuário no banco de dados
    await userRepository.save(newUser);

    // Retornar o usuário cadastrado
    res.status(201).json({
      messagem: "Usuário cadastrado com sucesso!",
      user: newUser,
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao cadastrar o usuário!",
    });
    return;
  }
});

// Rota para recuperar a senha: gera uma chave única e devolve o link para o usuário alterar a senha
// Postman: POST http://localhost:8080/recover-password
// Corpo (JSON): { "email": "allyssonroque123@gmail.com", "urlRecoverPassword": "http://localhost:3000/recover-password" }
router.post("/recover-password", async (req: Request, res: Response) => {
  try {
    // Receber os dados enviados no corpo da requisição
    const data = req.body;

    // Validar o e-mail e a URL com o Yup
    const schema = yup.object().shape({
      email: yup.string()
        .email("E-mail inválido!")
        .required("O campo e-mail é obrigatório!"),
      urlRecoverPassword: yup.string()
        .required("O campo URL é obrigatório!"),
    });

    await schema.validate(data, { abortEarly: false });

    // Obter o repositório da entidade Users
    const userRepository = AppDataSource.getRepository(Users);

    // Buscar o usuário pelo e-mail
    const user = await userRepository.findOneBy({ email: data.email });

    // Se o usuário não for encontrado, retornar 404
    if (!user) {
      res.status(404).json({
        messagem: "Usuário não encontrado!",
      });
      return;
    }

    // Gerar uma chave segura de 64 caracteres (32 bytes em hexadecimal)
    user.recoverPassword = crypto.randomBytes(32).toString("hex");

    // Salvar a chave no banco de dados
    await userRepository.save(user);

    // Montar o link para recuperar a senha
    const linkRecoverPassword = `${data.urlRecoverPassword}?email=${encodeURIComponent(data.email)}&key=${user.recoverPassword}`;

    // Credenciais do servidor de e-mail (ficam no .env)
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Conteúdo do e-mail (versão texto e versão HTML)
    const messageContent = {
      from: process.env.EMAIL_FROM,
      to: data.email,
      subject: "Recuperar senha",
      text: `Prezado(a) ${user.name}\n\nInformamos que a sua solicitação de alteração de senha foi recebida com sucesso.\n\nClique ou copie o link para criar uma nova senha em nosso sistema: ${linkRecoverPassword}\n\nEsta mensagem foi enviada a você pela empresa ${process.env.APP}.\n\nVocê está recebendo porque está cadastrado no banco de dados da empresa ${process.env.APP}. Nenhum e-mail enviado pela empresa ${process.env.APP} tem arquivos anexados ou solicita o preenchimento de senhas e informações cadastrais.\n\n`,
      html: `Prezado(a) ${escapeHtml(user.name)}<br><br>Informamos que a sua solicitação de alteração de senha foi recebida com sucesso.<br><br>Clique ou copie o link para criar uma nova senha em nosso sistema: <a href="${linkRecoverPassword}">${linkRecoverPassword}</a><br><br>Esta mensagem foi enviada a você pela empresa ${process.env.APP}.<br><br>Você está recebendo porque está cadastrado no banco de dados da empresa ${process.env.APP}. Nenhum e-mail enviado pela empresa ${process.env.APP} tem arquivos anexados ou solicita o preenchimento de senhas e informações cadastrais.<br><br>`,
    };

    // Enviar o e-mail
    try {
      await transporter.sendMail(messageContent);
    } catch (emailError) {
      // Não foi possível enviar o e-mail
      res.status(500).json({
        messagem: `E-mail não enviado, tente novamente ou entre em contato com o e-mail ${process.env.EMAIL_ADM}`,
      });
      return;
    }

    // E-mail enviado com sucesso (o link não volta mais na resposta, só vai por e-mail)
    res.status(200).json({
      messagem: "E-mail enviado. Verifique sua caixa de entrada!",
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao gerar o link para recuperar a senha!",
    });
    return;
  }
});

// Rota para validar a chave de recuperação de senha
// Postman: POST http://localhost:8080/validate-recover-password
// Corpo (JSON): { "email": "allysson@email.com", "recoverPassword": "chave recebida por e-mail" }
router.post("/validate-recover-password", async (req: Request, res: Response) => {
  try {
    // Receber os dados enviados no corpo da requisição
    const data = req.body;

    // Validar o e-mail e a chave com o Yup
    const schema = yup.object().shape({
      email: yup.string()
        .email("E-mail inválido!")
        .required("O campo e-mail é obrigatório!"),
      recoverPassword: yup.string()
        .required("A chave é obrigatória!"),
    });

    await schema.validate(data, { abortEarly: false });

    // Obter o repositório da entidade Users
    const userRepository = AppDataSource.getRepository(Users);

    // Buscar o usuário com o e-mail E a chave informados
    const user = await userRepository.findOneBy({
      email: data.email,
      recoverPassword: data.recoverPassword,
    });

    // Se não encontrar, a chave é inválida
    if (!user) {
      res.status(400).json({
        messagem: "A chave de recuperar senha é inválida!",
      });
      return;
    }

    // Chave válida
    res.status(200).json({
      messagem: "A chave de recuperar senha é válida!",
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao validar a chave de recuperar senha!",
    });
    return;
  }
});

// Rota para atualizar a senha usando a chave de recuperação
// Postman: PUT http://localhost:8080/update-password
// Corpo (JSON): { "email": "allysson@email.com", "recoverPassword": "chave recebida por e-mail", "password": "nova senha" }
router.put("/update-password", async (req: Request, res: Response) => {
  try {
    // Receber os dados enviados no corpo da requisição
    const data = req.body;

    // Validar o e-mail, a chave e a nova senha com o Yup
    const schema = yup.object().shape({
      email: yup.string()
        .email("E-mail inválido!")
        .required("O campo e-mail é obrigatório!"),
      recoverPassword: yup.string()
        .required("A chave é obrigatória!"),
      password: yup.string()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
    });

    await schema.validate(data, { abortEarly: false });

    // Obter o repositório da entidade Users
    const userRepository = AppDataSource.getRepository(Users);

    // Buscar o usuário com o e-mail E a chave informados
    const user = await userRepository.findOneBy({
      email: data.email,
      recoverPassword: data.recoverPassword,
    });

    // Se não encontrar, a chave é inválida
    if (!user) {
      res.status(400).json({
        messagem: "A chave de recuperar senha é inválida!",
      });
      return;
    }

    // Apagar a chave (para não ser usada de novo) e colocar a nova senha
    // A senha é criptografada automaticamente pela entidade Users (@BeforeUpdate)
    userRepository.merge(user, {
      password: data.password,
      recoverPassword: null,
    });

    // Salvar no banco de dados
    await userRepository.save(user);

    // Retornar sucesso
    res.status(200).json({
      messagem: "Senha atualizada com sucesso!",
    });
    return;
  } catch (error) {
    // Erro de validação do Yup
    if (error instanceof yup.ValidationError) {
      res.status(400).json({
        messagem: error.errors,
      });
      return;
    }

    // Erro de servidor
    res.status(500).json({
      messagem: "Erro ao atualizar a senha!",
    });
    return;
  }
});

// Evitar que o nome do usuário quebre o HTML do e-mail
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Exportar a instrução da rota

export default router;
