import { AppDataSource } from './data-source'
import { User } from './entities/User'
import { Project } from './entities/Project'
import { Message } from './entities/Message'

export interface InsertUser {
    username: string
    password: string
}

export interface InsertProject {
    name: string
    userId: string | null
}

export interface InsertMessage {
    projectId: string
    name: string
    blocks: any[]
    order: number
    isDisappearing: boolean
}

export interface IStorage {
    getUser(id: string): Promise<User | null>
    getUserByUsername(username: string): Promise<User | null>
    createUser(user: InsertUser): Promise<User>
    
    getProjects(userId?: string): Promise<Project[]>
    getProject(id: string): Promise<Project | null>
    createProject(project: InsertProject): Promise<Project>
    updateProject(id: string, name: string): Promise<Project | null>
    deleteProject(id: string): Promise<void>
    
    getMessages(projectId: string): Promise<Message[]>
    getMessage(id: string): Promise<Message | null>
    createMessage(message: InsertMessage): Promise<Message>
    updateMessage(id: string, data: Partial<InsertMessage>): Promise<Message | null>
    deleteMessage(id: string): Promise<void>
}

export class DatabaseStorage implements IStorage {
    private userRepository = AppDataSource.getRepository(User)
    private projectRepository = AppDataSource.getRepository(Project)
    private messageRepository = AppDataSource.getRepository(Message)

    async getUser(id: string): Promise<User | null> {
        return await this.userRepository.findOneBy({ id })
    }

    async getUserByUsername(username: string): Promise<User | null> {
        return await this.userRepository.findOneBy({ username })
    }

    async createUser(insertUser: InsertUser): Promise<User> {
        const user = this.userRepository.create(insertUser)
        return await this.userRepository.save(user)
    }

    async getProjects(userId?: string): Promise<Project[]> {
        if (userId) {
            return await this.projectRepository.find({
                where: { userId },
                order: { createdAt: 'DESC' }
            })
        }
        return await this.projectRepository.find({
            order: { createdAt: 'DESC' }
        })
    }

    async getProject(id: string): Promise<Project | null> {
        return await this.projectRepository.findOneBy({ id })
    }

    async createProject(project: InsertProject): Promise<Project> {
        const newProject = this.projectRepository.create(project)
        return await this.projectRepository.save(newProject)
    }

    async updateProject(id: string, name: string): Promise<Project | null> {
        await this.projectRepository.update(id, { name })
        return await this.projectRepository.findOneBy({ id })
    }

    async deleteProject(id: string): Promise<void> {
        await this.messageRepository.delete({ projectId: id })
        await this.projectRepository.delete(id)
    }

    async getMessages(projectId: string): Promise<Message[]> {
        return await this.messageRepository.find({
            where: { projectId },
            order: { order: 'ASC' }
        })
    }

    async getMessage(id: string): Promise<Message | null> {
        return await this.messageRepository.findOneBy({ id })
    }

    async createMessage(message: InsertMessage): Promise<Message> {
        const newMessage = this.messageRepository.create(message)
        return await this.messageRepository.save(newMessage)
    }

    async updateMessage(id: string, data: Partial<InsertMessage>): Promise<Message | null> {
        await this.messageRepository.update(id, data as any)
        return await this.messageRepository.findOneBy({ id })
    }

    async deleteMessage(id: string): Promise<void> {
        await this.messageRepository.delete(id)
    }
}

export const storage = new DatabaseStorage()
