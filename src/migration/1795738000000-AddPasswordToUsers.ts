import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddPasswordToUsers1795738000000 implements MigrationInterface {

    // Executar a alteração: adicionar a coluna password na tabela users
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn("users", new TableColumn({
            name: "password",
            type: "varchar",
            isNullable: false,
        }));

        // Posicionar a coluna password logo depois da coluna email (senão ela ficaria no final da tabela)
        await queryRunner.query("ALTER TABLE `users` MODIFY COLUMN `password` VARCHAR(255) NOT NULL AFTER `email`");
    }

    // Desfazer a alteração (rollback): remover a coluna password
    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("users", "password");
    }

}
