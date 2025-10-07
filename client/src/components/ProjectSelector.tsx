import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Folder } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Project {
    id: string
    name: string
    createdAt: string
    updatedAt: string
}

interface ProjectSelectorProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSelectProject: (projectId: string) => void
}

export default function ProjectSelector({ open, onOpenChange, onSelectProject }: ProjectSelectorProps) {
    const [projects, setProjects] = useState<Project[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (open) {
            fetchProjects()
        }
    }, [open])

    const fetchProjects = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/projects')
            if (response.ok) {
                const data = await response.json()
                setProjects(data)
            }
        } catch (error) {
            console.error('Failed to fetch projects:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredProjects = projects.filter((project) =>
        project.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleOpenProject = () => {
        if (selectedProjectId) {
            onSelectProject(selectedProjectId)
            onOpenChange(false)
            setSelectedProjectId(null)
            setSearchQuery('')
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='max-w-2xl'>
                <DialogHeader>
                    <DialogTitle className='text-2xl'>Select Project</DialogTitle>
                </DialogHeader>

                <div className='mt-4'>
                    <div className='relative'>
                        <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                        <Input
                            placeholder='Search projects...'
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className='pl-10'
                        />
                    </div>
                </div>

                <div className='mt-6 space-y-3 max-h-[400px] overflow-y-auto'>
                    {loading ? (
                        <div className='text-center py-8 text-muted-foreground'>Loading projects...</div>
                    ) : filteredProjects.length === 0 ? (
                        <div className='text-center py-8 text-muted-foreground'>
                            {searchQuery ? 'No projects found' : 'No projects yet. Create your first project!'}
                        </div>
                    ) : (
                        filteredProjects.map((project) => (
                            <div
                                key={project.id}
                                onClick={() => setSelectedProjectId(project.id)}
                                className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors hover:bg-accent ${
                                    selectedProjectId === project.id ? 'border-primary bg-accent' : ''
                                }`}
                            >
                                <div className='flex-shrink-0 mt-1'>
                                    <div
                                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                            selectedProjectId === project.id
                                                ? 'border-primary'
                                                : 'border-muted-foreground'
                                        }`}
                                    >
                                        {selectedProjectId === project.id && (
                                            <div className='w-3 h-3 rounded-full bg-primary'></div>
                                        )}
                                    </div>
                                </div>

                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 mb-1'>
                                        <Folder className='h-4 w-4 text-muted-foreground flex-shrink-0' />
                                        <h3 className='font-medium text-sm truncate'>{project.name}</h3>
                                    </div>
                                    <p className='text-xs text-muted-foreground'>
                                        Created {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className='mt-6 flex justify-end'>
                    <Button onClick={handleOpenProject} disabled={!selectedProjectId} size='lg'>
                        Open
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
