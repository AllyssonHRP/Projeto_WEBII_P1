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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddRecoverPasswordToUsers1796200000000 = void 0;
const typeorm_1 = require("typeorm");
class AddRecoverPasswordToUsers1796200000000 {
    // Executar a alteração: adicionar a coluna recoverPassword na tabela users
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.addColumn("users", new typeorm_1.TableColumn({
                name: "recoverPassword",
                type: "varchar",
                isNullable: true, // fica nula até o usuário pedir a recuperação de senha
                isUnique: true, // cada chave de recuperação é única
            }));
            // Posicionar a coluna recoverPassword logo depois da coluna password
            yield queryRunner.query("ALTER TABLE `users` MODIFY COLUMN `recoverPassword` VARCHAR(255) NULL AFTER `password`");
        });
    }
    // Desfazer a alteração (rollback): remover a coluna recoverPassword
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.dropColumn("users", "recoverPassword");
        });
    }
}
exports.AddRecoverPasswordToUsers1796200000000 = AddRecoverPasswordToUsers1796200000000;
