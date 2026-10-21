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
exports.CreateSituationsTable1787868843616 = void 0;
class CreateSituationsTable1787868843616 {
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`CREATE TABLE \`products\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nameProduct\` varchar(255) NOT NULL, \`description\` text NULL, \`price\` decimal(10,2) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`productCategoryId\` int NULL, \`productSituationId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
            yield queryRunner.query(`ALTER TABLE \`products\` ADD CONSTRAINT \`FK_5210b3add61b23c9c2d1bbc187d\` FOREIGN KEY (\`productCategoryId\`) REFERENCES \`product_categories\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
            yield queryRunner.query(`ALTER TABLE \`products\` ADD CONSTRAINT \`FK_08373177393dc876d7366349774\` FOREIGN KEY (\`productSituationId\`) REFERENCES \`product_situations\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE \`products\` DROP FOREIGN KEY \`FK_08373177393dc876d7366349774\``);
            yield queryRunner.query(`ALTER TABLE \`products\` DROP FOREIGN KEY \`FK_5210b3add61b23c9c2d1bbc187d\``);
            yield queryRunner.query(`DROP TABLE \`products\``);
        });
    }
}
exports.CreateSituationsTable1787868843616 = CreateSituationsTable1787868843616;
