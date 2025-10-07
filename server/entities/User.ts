import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm'
import { Project } from './Project'

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ type: 'text', unique: true })
    username!: string

    @Column({ type: 'text' })
    password!: string

    @OneToMany(() => Project, (project) => project.user)
    projects!: Project[]
}
