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
const data_source_1 = require("./data-source");
const CreateSituationsSeeds_1 = __importDefault(require("./seeds/CreateSituationsSeeds"));
const CreateUsersSeeds_1 = __importDefault(require("./seeds/CreateUsersSeeds"));
const runSeeds = () => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Conectando ao banco de dados...");
    yield data_source_1.AppDataSource.initialize();
    console.log("Conexão com o banco de dados estabelecida com sucesso!");
    try {
        const situationsSeeds = new CreateSituationsSeeds_1.default();
        yield situationsSeeds.run(data_source_1.AppDataSource);
        // O seed de usuários vem DEPOIS do de situações, pois o usuário depende de uma situação cadastrada
        const usersSeeds = new CreateUsersSeeds_1.default();
        yield usersSeeds.run(data_source_1.AppDataSource);
    }
    catch (error) {
        console.error("Erro ao executar as seeds:", error);
    }
    finally {
        yield data_source_1.AppDataSource.destroy();
        console.log("Conexão com o banco de dados encerrada.");
        // Encerrar o processo (o data-source.ts também abre uma conexão ao ser importado)
        process.exit(0);
    }
});
runSeeds();
