// Importar os tipos do Express
import { Request, Response, NextFunction } from "express";
// Importar a biblioteca para manipular os tokens JWT
import jwt from "jsonwebtoken";
// Importar as variáveis de ambiente (.env), onde está o JWT_SECRET
import dotenv from "dotenv";

dotenv.config();

// Interface da requisição autenticada: estende o Request e guarda o ID do usuário do token
export interface AuthRequest extends Request {
  userId?: number;
}

/**
 * Middleware para validar o token de autenticação JWT em rotas restritas.
 *
 * @param req - Objeto da requisição (com o ID do usuário após a validação)
 * @param res - Objeto da resposta
 * @param next - Função para passar o controle para o próximo middleware / rota
 * @returns void
 */
export function verifyToken(req: AuthRequest, res: Response, next: NextFunction): void {
  // 1. Obter o token do cabeçalho da requisição (Authorization: Bearer <token>)
  const authHeader = req.headers.authorization;

  // 2. Verificar se o cabeçalho contém o token
  if (!authHeader) {
    res.status(401).json({
      messagem: "Necessário realizar o login para acessar a página! Token não encontrado.",
    });
    return;
  }

  // 3. Separar o prefixo "Bearer" do token (eles vêm separados por um espaço)
  const [bearer, token] = authHeader.split(" ");

  // Verificar se o token existe e se o prefixo é "Bearer"
  if (!token || bearer.toLowerCase() !== "bearer") {
    res.status(401).json({
      messagem: "Necessário realizar o login para acessar a página! Token inválido.",
    });
    return;
  }

  // 4. Verificar e decodificar o token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: number };

    // 5. Atribuir o ID do usuário à requisição autenticada
    req.userId = decoded.id;

    // 6. Passar o controle para a próxima função da rota
    next();
  } catch (error) {
    // Token inválido ou expirado
    res.status(401).json({
      messagem: "Necessário realizar o login para acessar a página! Token inválido ou expirado.",
    });
    return;
  }
}
