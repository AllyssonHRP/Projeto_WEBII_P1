"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// Importar o serviço de autenticação
const AuthService_1 = require("../services/AuthService");
const router = express_1.default.Router();
// Rota de login: o usuário envia e-mail e senha e recebe os dados com o token
// Postman: POST http://localhost:8080/
// Corpo (JSON): { "email": "allysson@email.com", "password": "123456" }
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const authService = new AuthService_1.AuthService();
        // Validar as credenciais e gerar o token
        const userData = yield authService.login(email, password);
        // Retornar sucesso com os dados do usuário e o token
        res.status(200).json({
            messagem: "Login realizado com sucesso!",
            user: userData,
        });
        return;
    }
    catch (error) {
        // Erro de login: 401 (não autorizado)
        res.status(401).json({
            messagem: error.message || "Erro ao realizar login!",
        });
        return;
    }
}));
// Exportar a instrução da rota
exports.default = router;
