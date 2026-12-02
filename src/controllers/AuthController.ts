import express, { Request, Response } from "express";
// Importar o serviço de autenticação
import { AuthService } from "../services/AuthService";
// Importar a conexão com o banco de dados e a entidade de usuário
import { AppDataSource } from "../data-source";
import { Users } from "../entity/Users";
// Importar o Yup para validar os campos
import * as yup from "yup";
// Importar o crypto (nativo do Node) para gerar a chave aleatória de recuperação
import crypto from "crypto";

const router = express.Router()

// Rota de login: o usuário envia e-mail e senha e recebe os dados com o token
// Postman: POST http://localhost:8080/
// Corpo (JSON): { "email": "allysson@email.com", "password": "123456" }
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

// Rota para recuperar a senha: gera uma chave única e devolve o link para o usuário alterar a senha
// Postman: POST http://localhost:8080/recover-password
// Corpo (JSON): { "email": "allysson@email.com", "urlRecoverPassword": "http://localhost:3000/recover-password" }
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

    // Retornar o link para recuperar a senha
    res.status(200).json({
      messagem: "Gerado o link para recuperar a senha!",
      urlRecoverPassword: `${data.urlRecoverPassword}?email=${data.email}&key=${user.recoverPassword}`,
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

// Exportar a instrução da rota

export default router;
