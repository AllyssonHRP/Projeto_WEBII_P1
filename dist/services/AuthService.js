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
exports.AuthService = void 0;
// Importar as variáveis de ambiente (.env), pois o segredo do token fica lá
const dotenv_1 = __importDefault(require("dotenv"));
// Importar a biblioteca para gerar o token JWT
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Importar a conexão com o banco de dados
const data_source_1 = require("../data-source");
// Importar a entidade de usuário
const Users_1 = require("../entity/Users");
dotenv_1.default.config();
class AuthService {
    constructor() {
        // Criar o repositório do usuário a partir da entidade Users
        this.userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
    }
    // Método para autenticar o usuário com e-mail e senha
    // Retorna os dados do usuário e o token, ou lança um erro se as credenciais forem inválidas
    login(email, password) {
        return __awaiter(this, void 0, void 0, function* () {
            // Buscar o usuário no banco de dados pelo e-mail
            const user = yield this.userRepository.findOne({
                where: { email },
            });
            // Se o usuário não existir, lançar um erro
            // Boa prática: não dizer se o erro foi no e-mail ou na senha
            if (!user) {
                throw new Error("Usuário ou senha inválidos!");
            }
            // Verificar se a senha digitada confere com a senha criptografada do banco
            const isPasswordValid = yield user.comparePassword(password);
            if (!isPasswordValid) {
                throw new Error("Usuário ou senha inválidos!");
            }
            // Gerar o token JWT com o ID do usuário, expirando em 7 dias
            // (em desenvolvimento 7 dias; em produção o ideal é no máximo 1 dia)
            const token = jsonwebtoken_1.default.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
            // Retornar os dados do usuário e o token
            return {
                id: user.id,
                name: user.name,
                email: user.email,
                token,
            };
        });
    }
}
exports.AuthService = AuthService;
