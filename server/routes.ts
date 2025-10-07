import type { Express } from 'express'
import { createServer, type Server } from 'http'
import { storage } from './storage'

export async function registerRoutes(app: Express): Promise<Server> {
    app.get('/api/projects', async (req, res) => {
        try {
            const userId = req.query.userId as string | undefined
            const projectsList = await storage.getProjects(userId)
            res.json(projectsList)
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch projects' })
        }
    })

    app.get('/api/projects/:id', async (req, res) => {
        try {
            const project = await storage.getProject(req.params.id)
            if (!project) {
                return res.status(404).json({ error: 'Project not found' })
            }
            res.json(project)
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch project' })
        }
    })

    app.post('/api/projects', async (req, res) => {
        try {
            const { name, userId } = req.body
            if (!name || typeof name !== 'string') {
                return res.status(400).json({ error: 'Invalid project data' })
            }
            const project = await storage.createProject({ name, userId: userId || null })
            res.status(201).json(project)
        } catch (error) {
            res.status(400).json({ error: 'Invalid project data' })
        }
    })

    app.put('/api/projects/:id', async (req, res) => {
        try {
            const { name } = req.body
            if (!name || typeof name !== 'string') {
                return res.status(400).json({ error: 'Name is required' })
            }
            const project = await storage.updateProject(req.params.id, name)
            if (!project) {
                return res.status(404).json({ error: 'Project not found' })
            }
            res.json(project)
        } catch (error) {
            res.status(500).json({ error: 'Failed to update project' })
        }
    })

    app.delete('/api/projects/:id', async (req, res) => {
        try {
            await storage.deleteProject(req.params.id)
            res.status(204).send()
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete project' })
        }
    })

    app.get('/api/projects/:projectId/messages', async (req, res) => {
        try {
            const messagesList = await storage.getMessages(req.params.projectId)
            res.json(messagesList)
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch messages' })
        }
    })

    app.get('/api/messages/:id', async (req, res) => {
        try {
            const message = await storage.getMessage(req.params.id)
            if (!message) {
                return res.status(404).json({ error: 'Message not found' })
            }
            res.json(message)
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch message' })
        }
    })

    app.post('/api/messages', async (req, res) => {
        try {
            const { projectId, name, blocks, order, isDisappearing } = req.body
            if (!projectId || !name || order === undefined) {
                return res.status(400).json({ error: 'Invalid message data' })
            }
            const message = await storage.createMessage({
                projectId,
                name,
                blocks: blocks || [],
                order,
                isDisappearing: isDisappearing || false
            })
            res.status(201).json(message)
        } catch (error) {
            res.status(400).json({ error: 'Invalid message data' })
        }
    })

    app.put('/api/messages/:id', async (req, res) => {
        try {
            const message = await storage.updateMessage(req.params.id, req.body)
            if (!message) {
                return res.status(404).json({ error: 'Message not found' })
            }
            res.json(message)
        } catch (error) {
            res.status(500).json({ error: 'Failed to update message' })
        }
    })

    app.delete('/api/messages/:id', async (req, res) => {
        try {
            await storage.deleteMessage(req.params.id)
            res.status(204).send()
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete message' })
        }
    })

    const httpServer = createServer(app)

    return httpServer
}
