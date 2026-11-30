import express, { Request, Response } from "express";
// Importar o serviço de autenticação
import { AuthService } from "../services/AuthService";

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

// Exportar a instrução da rota

export default router;
