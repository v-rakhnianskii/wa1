import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { User } from './entities/User'
import { Project } from './entities/Project'
import { Message } from './entities/Message'

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set')
}

export const AppDataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    synchronize: true,
    logging: false,
    entities: [User, Project, Message],
    subscribers: [],
    migrations: []
})
