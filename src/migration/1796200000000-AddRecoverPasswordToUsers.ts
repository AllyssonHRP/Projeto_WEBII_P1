import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddRecoverPasswordToUsers1796200000000 implements MigrationInterface {

    // Executar a alteração: adicionar a coluna recoverPassword na tabela users
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn("users", new TableColumn({
            name: "recoverPassword",
            type: "varchar",
            isNullable: true, // fica nula até o usuário pedir a recuperação de senha
            isUnique: true,   // cada chave de recuperação é única
        }));

        // Posicionar a coluna recoverPassword logo depois da coluna password
        await queryRunner.query("ALTER TABLE `users` MODIFY COLUMN `recoverPassword` VARCHAR(255) NULL AFTER `password`");
    }

    // Desfazer a alteração (rollback): remover a coluna recoverPassword
    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("users", "recoverPassword");
    }

}
