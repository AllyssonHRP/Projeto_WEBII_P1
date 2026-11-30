"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = verifyToken;
// Importar a biblioteca para manipular os tokens JWT
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Importar as variáveis de ambiente (.env), onde está o JWT_SECRET
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
/**
 * Middleware para validar o token de autenticação JWT em rotas restritas.
 *
 * @param req - Objeto da requisição (com o ID do usuário após a validação)
 * @param res - Objeto da resposta
 * @param next - Função para passar o controle para o próximo middleware / rota
 * @returns void
 */
function verifyToken(req, res, next) {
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
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        // 5. Atribuir o ID do usuário à requisição autenticada
        req.userId = decoded.id;
        // 6. Passar o controle para a próxima função da rota
        next();
    }
    catch (error) {
        // Token inválido ou expirado
        res.status(401).json({
            messagem: "Necessário realizar o login para acessar a página! Token inválido ou expirado.",
        });
        return;
    }
}
