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
const Users_1 = require("../entity/Users");
const Situations_1 = require("../entity/Situations");
// Importar o bcryptjs para criptografar as senhas
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class CreateUsersSeeds {
    // Função que conecta com o banco e cadastra os usuários
    run(dataSource) {
        return __awaiter(this, void 0, void 0, function* () {
            console.log("Iniciando o seed para a tabela de usuários...");
            // Obter os repositórios de usuários e de situações
            const userRepository = dataSource.getRepository(Users_1.Users);
            const situationRepository = dataSource.getRepository(Situations_1.Situation);
            // Verificar se já existem registros na tabela de usuários
            const existingCount = yield userRepository.count();
            if (existingCount > 0) {
                console.log("A tabela de usuários já possui registros. Nenhuma alteração foi realizada!");
                return;
            }
            // Verificar se a situação de ID 1 (Ativo) existe, pois o usuário depende dela (chave estrangeira)
            const situation = yield situationRepository.findOneBy({ id: 1 });
            if (!situation) {
                console.log("Nenhuma situação encontrada! Execute primeiro o seed da tabela de situações.");
                return;
            }
            // Dados dos usuários que serão cadastrados
            const users = [
                { name: "Allysson", email: "allysson@email.com", password: yield bcryptjs_1.default.hash("123456", 10), situation },
                { name: "Usuário Teste", email: "teste@email.com", password: yield bcryptjs_1.default.hash("123456", 10), situation },
            ];
            // Salvar os usuários no banco de dados
            yield userRepository.save(users);
            console.log("Seed concluído com sucesso: usuários cadastrados!");
        });
    }
}
exports.default = CreateUsersSeeds;
