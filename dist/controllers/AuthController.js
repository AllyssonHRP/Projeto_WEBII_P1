"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
// Importar a conexão com o banco de dados e a entidade de usuário
const data_source_1 = require("../data-source");
const Users_1 = require("../entity/Users");
// Importar o Yup para validar os campos
const yup = __importStar(require("yup"));
// Importar o crypto (nativo do Node) para gerar a chave aleatória de recuperação
const crypto_1 = __importDefault(require("crypto"));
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
// Rota para recuperar a senha: gera uma chave única e devolve o link para o usuário alterar a senha
// Postman: POST http://localhost:8080/recover-password
// Corpo (JSON): { "email": "allysson@email.com", "urlRecoverPassword": "http://localhost:3000/recover-password" }
router.post("/recover-password", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        yield schema.validate(data, { abortEarly: false });
        // Obter o repositório da entidade Users
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        // Buscar o usuário pelo e-mail
        const user = yield userRepository.findOneBy({ email: data.email });
        // Se o usuário não for encontrado, retornar 404
        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }
        // Gerar uma chave segura de 64 caracteres (32 bytes em hexadecimal)
        user.recoverPassword = crypto_1.default.randomBytes(32).toString("hex");
        // Salvar a chave no banco de dados
        yield userRepository.save(user);
        // Retornar o link para recuperar a senha
        res.status(200).json({
            messagem: "Gerado o link para recuperar a senha!",
            urlRecoverPassword: `${data.urlRecoverPassword}?email=${data.email}&key=${user.recoverPassword}`,
        });
        return;
    }
    catch (error) {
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
}));
// Exportar a instrução da rota
exports.default = router;
