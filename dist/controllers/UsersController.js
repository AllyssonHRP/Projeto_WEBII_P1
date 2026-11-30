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
// Importar o Express para criar as rotas e os tipos de Request e Response
const express_1 = __importDefault(require("express"));
// Importar a conexão com o banco de dados
const data_source_1 = require("../data-source");
// Importar as entidades
const Users_1 = require("../entity/Users");
const Situations_1 = require("../entity/Situations");
// Importar o serviço de paginação
const PaginationServices_1 = require("../services/PaginationServices");
// Importar a biblioteca Yup para validar os campos
const yup = __importStar(require("yup"));
// Importar o Not do TypeORM para ignorar o próprio ID na edição
const typeorm_1 = require("typeorm");
// Importar o bcryptjs para criptografar a senha
const bcryptjs_1 = __importDefault(require("bcryptjs"));
// Importar o middleware que valida o token (rota restrita)
const AuthMiddleware_1 = require("../middlewares/AuthMiddleware");
// Criar a aplicação Express
const router = express_1.default.Router();
// Esquema de validação dos dados do usuário (usado no cadastro e na edição)
const userSchema = yup.object().shape({
    name: yup.string()
        .required("O campo nome é obrigatório!")
        .min(3, "O campo nome deve ter no mínimo 3 caracteres!"),
    email: yup.string()
        .email("E-mail inválido!")
        .required("O campo e-mail é obrigatório!"),
    situationId: yup.number()
        .typeError("A situação deve ser um número!")
        .required("O campo situação é obrigatório!"),
});
// Esquema de validação do cadastro: os mesmos campos + a senha (obrigatória no cadastro)
const createUserSchema = userSchema.shape({
    password: yup.string()
        .required("O campo senha é obrigatório!")
        .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
});
// Listar os usuários com paginação
// Rota restrita: precisa enviar o token no cabeçalho (Authorization: Bearer <token>)
// Postman: GET http://localhost:8080/users?page=1&limit=10
router.get("/users", AuthMiddleware_1.verifyToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Obter o repositório da entidade Users
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        // Página atual (padrão 1) e limite de registros por página (padrão 10)
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        // Buscar os usuários com paginação em ordem decrescente de ID
        const result = yield PaginationServices_1.PaginationService.paginate(userRepository, page, limit, { id: "DESC" });
        // Retornar a lista de usuários
        res.status(200).json(result);
        return;
    }
    catch (error) {
        res.status(500).json({
            messagem: error.message || "Erro ao listar os usuários!",
        });
        return;
    }
}));
// Visualizar um usuário específico
// Postman: GET http://localhost:8080/users/1
router.get("/users/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Obter o ID enviado pela rota
        const { id } = req.params;
        // Buscar o usuário no banco de dados pelo ID, trazendo a situação vinculada
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = yield userRepository.findOne({
            where: { id: parseInt(String(id), 10) },
            relations: { situation: true },
        });
        // Se o usuário não existir, retornar 404
        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }
        // Retornar os dados do usuário
        res.status(200).json(user);
        return;
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao visualizar o usuário!",
        });
        return;
    }
}));
// Cadastrar um novo usuário
// Postman: POST http://localhost:8080/users
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "password": "123456", "situationId": 1 }
router.post("/users", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Receber os dados enviados no corpo da requisição
        const data = req.body;
        // Validar os dados com o Yup (incluindo a senha)
        yield createUserSchema.validate(data, { abortEarly: false });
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
        // Criptografar a senha antes de salvar (peso 10)
        data.password = yield bcryptjs_1.default.hash(data.password, 10);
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
// Editar um usuário
// Postman: PUT http://localhost:8080/users/1
// Corpo (JSON): { "name": "Allysson", "email": "allysson@email.com", "situationId": 1 }
router.put("/users/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Obter o ID da rota e os dados do corpo da requisição
        const { id } = req.params;
        const data = req.body;
        // Validar os dados com o Yup
        yield userSchema.validate(data, { abortEarly: false });
        // Obter os repositórios
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situation);
        // Verificar se o usuário existe
        const user = yield userRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }
        // Verificar se já existe OUTRO usuário com o mesmo e-mail (ignorando o próprio registro)
        const existingUser = yield userRepository.findOne({
            where: {
                email: data.email,
                id: (0, typeorm_1.Not)(parseInt(String(id), 10)),
            },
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
        // Atualizar os dados do usuário
        userRepository.merge(user, {
            name: data.name,
            email: data.email,
            situation,
        });
        // Salvar as alterações no banco de dados
        const updatedUser = yield userRepository.save(user);
        // Retornar o usuário atualizado
        res.status(200).json({
            messagem: "Usuário atualizado com sucesso!",
            user: updatedUser,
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
            messagem: "Erro ao atualizar o usuário!",
        });
        return;
    }
}));
// Alterar somente a senha do usuário
// Postman: PATCH http://localhost:8080/users-password/1
// Corpo (JSON): { "password": "123456" }
router.patch("/users-password/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Obter o ID da rota e os dados do corpo da requisição
        const { id } = req.params;
        const data = req.body;
        // Validar a senha com o Yup
        const passwordSchema = yup.object().shape({
            password: yup.string()
                .required("O campo senha é obrigatório!")
                .min(6, "O campo senha deve ter no mínimo 6 caracteres!"),
        });
        yield passwordSchema.validate(data, { abortEarly: false });
        // Obter o repositório da entidade Users
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        // Buscar o usuário pelo ID
        const user = yield userRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }
        // Criptografar a nova senha (peso 10)
        data.password = yield bcryptjs_1.default.hash(data.password, 10);
        // Atualizar somente a senha
        userRepository.merge(user, { password: data.password });
        // Salvar a alteração no banco de dados
        const updatedUser = yield userRepository.save(user);
        // Retornar mensagem de sucesso
        res.status(200).json({
            messagem: "Senha do usuário atualizada com sucesso!",
            user: updatedUser,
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
            messagem: "Erro ao atualizar a senha do usuário!",
        });
        return;
    }
}));
// Apagar um usuário
// Postman: DELETE http://localhost:8080/users/1
router.delete("/users/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Obter o ID enviado pela rota
        const { id } = req.params;
        // Buscar o usuário no banco de dados
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = yield userRepository.findOneBy({ id: parseInt(String(id), 10) });
        // Se o usuário não existir, retornar 404
        if (!user) {
            res.status(404).json({
                messagem: "Usuário não encontrado!",
            });
            return;
        }
        // Remover o usuário do banco de dados
        yield userRepository.remove(user);
        // Retornar mensagem de sucesso
        res.status(200).json({
            messagem: "Usuário apagado com sucesso!",
        });
        return;
    }
    catch (error) {
        res.status(500).json({
            messagem: "Erro ao apagar o usuário!",
        });
        return;
    }
}));
// Exportar as rotas (sem isso o index.ts não consegue usar o controller)
exports.default = router;
