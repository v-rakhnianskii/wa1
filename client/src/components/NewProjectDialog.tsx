import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface NewProjectDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onProjectCreated: (projectId: string) => void
}

export default function NewProjectDialog({ open, onOpenChange, onProjectCreated }: NewProjectDialogProps) {
    const [projectName, setProjectName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleCreate = async () => {
        if (!projectName.trim()) {
            setError('Project name is required')
            return
        }

        try {
            setLoading(true)
            setError(null)

            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: projectName.trim(),
                    userId: null
                })
            })

            if (!response.ok) {
                throw new Error('Failed to create project')
            }

            const project = await response.json()
            setProjectName('')
            onProjectCreated(project.id)
            onOpenChange(false)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create project')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                </DialogHeader>

                <div className='py-4'>
                    <Label htmlFor='project-name'>Project Name</Label>
                    <Input
                        id='project-name'
                        placeholder='Enter project name...'
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !loading) {
                                handleCreate()
                            }
                        }}
                        className='mt-2'
                    />
                    {error && <p className='text-sm text-destructive mt-2'>{error}</p>}
                </div>

                <DialogFooter>
                    <Button variant='outline' onClick={() => onOpenChange(false)} disabled={loading}>
                        Cancel
                    </Button>
                    <Button onClick={handleCreate} disabled={loading || !projectName.trim()}>
                        {loading ? 'Creating...' : 'Create'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
