import { Entity, PrimaryGeneratedColumn, Column, OneToMany ,ManyToOne, JoinColumn } from "typeorm";
import { Situation } from "./Situations";
// Importar o bcryptjs para comparar a senha
import bcrypt from "bcryptjs";

@Entity ("users")
export class Users {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({unique: true})
    email!: string;

    @Column()
    password!: string;

    // Chave para recuperar a senha (fica nula até o usuário pedir a recuperação)
    @Column({ type: "varchar", nullable: true, unique: true })
    recoverPassword!: string | null;

    @ManyToOne(() => Situation, (situation) => situation.users)
    @JoinColumn({name: "situationId"})
    situation!: Situation;

    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    createdAt!: string;

    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP"})
    updatedAt!: number;

    // Comparar a senha digitada com a senha criptografada salva no banco
    async comparePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }
}
