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
const Situations_1 = require("../entity/Situations");
// Importar o middleware que valida o token
const AuthMiddleware_1 = require("../middlewares/AuthMiddleware");
// Importar o Yup para validar os campos
const yup = __importStar(require("yup"));
// Importar o crypto (nativo do Node) para gerar a chave aleatória de recuperação
const crypto_1 = __importDefault(require("crypto"));
// Importar o Nodemailer para enviar e-mail
const nodemailer_1 = __importDefault(require("nodemailer"));
const router = express_1.default.Router();
// Rota de login: o usuário envia e-mail e senha e recebe os dados com o token
// Postman: POST http://localhost:8080/
// Corpo (JSON): { "email": "allyssonroque123@gmail.com", "password": "123456" }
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
// Rota para verificar se o token é válido (rota restrita: precisa do token no cabeçalho)
// Postman: GET http://localhost:8080/validate-token  (Authorization: Bearer <token>)
router.get("/validate-token", AuthMiddleware_1.verifyToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(200).json({
        messagem: "Token válido!",
        userId: req.userId,
    });
    return;
}));
// Cadastro PÚBLICO de novo usuário (não precisa de token), para quem vem da tela de login
// Postman: POST http://localhost:8080/new-user
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "password": "123456", "situationId": 1 }
router.post("/new-user", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        yield schema.validate(data, { abortEarly: false });
        // Obter os repositórios de usuários e situações
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        // Verificar se já existe um usuário com o mesmo e-mail (o e-mail é único)
        const existingUser = yield userRepository.findOne({
            where: { email: data.email },
        });
        if (existingUser) {
            res.status(400).json({
                messagem: "Já existe um usuário cadastrado com esse e-mail!",
            });
            return;
        }
        // Verificar se a situação informada existe
        const situation = yield situationRepository.findOneBy({ id: Number(data.situationId) });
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
        yield userRepository.save(newUser);
        // Retornar o usuário cadastrado
        res.status(201).json({
            messagem: "Usuário cadastrado com sucesso!",
            user: newUser,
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
            messagem: "Erro ao cadastrar o usuário!",
        });
        return;
    }
}));
// Rota para recuperar a senha: gera uma chave única e devolve o link para o usuário alterar a senha
// Postman: POST http://localhost:8080/recover-password
// Corpo (JSON): { "email": "allyssonroque123@gmail.com", "urlRecoverPassword": "http://localhost:3000/recover-password" }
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
        // Montar o link para recuperar a senha
        const linkRecoverPassword = `${data.urlRecoverPassword}?email=${encodeURIComponent(data.email)}&key=${user.recoverPassword}`;
        // Credenciais do servidor de e-mail (ficam no .env)
        const transporter = nodemailer_1.default.createTransport({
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
            yield transporter.sendMail(messageContent);
        }
        catch (emailError) {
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
// Rota para validar a chave de recuperação de senha
// Postman: POST http://localhost:8080/validate-recover-password
// Corpo (JSON): { "email": "allysson@email.com", "recoverPassword": "chave recebida por e-mail" }
router.post("/validate-recover-password", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        yield schema.validate(data, { abortEarly: false });
        // Obter o repositório da entidade Users
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        // Buscar o usuário com o e-mail E a chave informados
        const user = yield userRepository.findOneBy({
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
            messagem: "Erro ao validar a chave de recuperar senha!",
        });
        return;
    }
}));
// Rota para atualizar a senha usando a chave de recuperação
// Postman: PUT http://localhost:8080/update-password
// Corpo (JSON): { "email": "allysson@email.com", "recoverPassword": "chave recebida por e-mail", "password": "nova senha" }
router.put("/update-password", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        yield schema.validate(data, { abortEarly: false });
        // Obter o repositório da entidade Users
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        // Buscar o usuário com o e-mail E a chave informados
        const user = yield userRepository.findOneBy({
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
        yield userRepository.save(user);
        // Retornar sucesso
        res.status(200).json({
            messagem: "Senha atualizada com sucesso!",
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
            messagem: "Erro ao atualizar a senha!",
        });
        return;
    }
}));
// Evitar que o nome do usuário quebre o HTML do e-mail
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
// Exportar a instrução da rota
exports.default = router;
