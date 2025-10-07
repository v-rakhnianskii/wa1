import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm'
import { User } from './User'
import { Message } from './Message'

@Entity('projects')
export class Project {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'text' })
    name!: string

    @Column({ type: 'varchar', name: 'user_id', nullable: true })
    userId!: string | null

    @ManyToOne(() => User, (user) => user.projects, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user!: User | null

    @OneToMany(() => Message, (message) => message.project)
    messages!: Message[]

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date
}
