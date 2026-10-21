import { Entity, PrimaryGeneratedColumn, Column, OneToMany ,ManyToOne, JoinColumn } from "typeorm";
import { Situation } from "./Situations";

@Entity ("users")
export class Users {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({unique: true})
    email!: string;

    @ManyToOne(() => Situation, (situation) => situation.users)
    @JoinColumn({name: "situation_id"})
    situation!: Situation;

    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    createdAt!: string;

    @Column({type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP"})
    updatedAt!: number;
}