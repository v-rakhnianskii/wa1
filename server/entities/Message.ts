import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm'
import { Project } from './Project'

@Entity('messages')
export class Message {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'varchar', name: 'project_id' })
    projectId!: string

    @ManyToOne(() => Project, (project) => project.messages, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'project_id' })
    project!: Project

    @Column({ type: 'text' })
    name!: string

    @Column({ type: 'jsonb', default: [] })
    blocks!: any[]

    @Column({ type: 'int' })
    order!: number

    @Column({ type: 'boolean', name: 'is_disappearing', default: false })
    isDisappearing!: boolean

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date
}
