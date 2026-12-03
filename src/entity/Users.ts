import { Entity, PrimaryGeneratedColumn, Column, OneToMany ,ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate, AfterLoad } from "typeorm";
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

    // Guarda a senha (já criptografada) que veio do banco, para saber se ela foi alterada
    private originalPassword?: string;

    @AfterLoad()
    loadOriginalPassword(): void {
        this.originalPassword = this.password;
    }

    // Criptografar a senha automaticamente antes de cadastrar ou atualizar o usuário
    // Só criptografa quando a senha é nova/alterada, para não criptografar de novo uma senha que já está criptografada
    @BeforeInsert()
    @BeforeUpdate()
    async hashPassword(): Promise<void> {
        if (this.password && this.password !== this.originalPassword) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }

    // Comparar a senha digitada com a senha criptografada salva no banco
    async comparePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }
}
