import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Copy, X, GripVertical } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface MessageBlock {
    id: string
    type: string
    content: any
    order: number
}

export interface MessageCardProps {
    id: string
    name: string
    blocks: MessageBlock[]
    order: number
    isActive?: boolean
    isDisappearing?: boolean
    onSelect?: (id: string) => void
    onCopy?: (code: string) => void
    onEdit?: (id: string) => void
    onDelete?: (id: string) => void
    onDuplicate?: (id: string) => void
    onNameChange?: (id: string, newName: string) => void
}

export default function MessageCard({
    id,
    name,
    blocks,
    order,
    isActive = false,
    isDisappearing = false,
    onSelect,
    onCopy,
    onEdit,
    onDelete,
    onDuplicate,
    onNameChange
}: MessageCardProps) {
    const blockCount = blocks.length
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
    const [code] = useState(() => {
        // Generate random 6-character code
        return Math.random().toString(36).substring(2, 8).toUpperCase()
    })

    const [isEditing, setIsEditing] = useState(false)
    const [editedName, setEditedName] = useState(name)

    const handleCopyCode = (e: React.MouseEvent) => {
        e.stopPropagation()
        navigator.clipboard.writeText(code)
        onCopy?.(code)
        console.log(`Copied code: ${code}`)
    }

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation()
        console.log('MessageCard: Edit clicked for message:', id, name)
        onEdit?.(id)
    }

    const handleDuplicate = (e: React.MouseEvent) => {
        e.stopPropagation()
        console.log('MessageCard: Duplicate clicked for message:', id, name)
        onDuplicate?.(id)
    }

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation()
        console.log('MessageCard: Delete clicked for message:', id, name)
        onDelete?.(id)
    }

    const handleSelect = () => {
        if (!isEditing) {
            onSelect?.(id)
            console.log(`Selected message: ${name}`)
        }
    }

    const handleNameClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        setIsEditing(true)
        setEditedName(name)
    }

    const handleNameSave = () => {
        if (editedName.trim() && editedName !== name) {
            onNameChange?.(id, editedName.trim())
        }
        setIsEditing(false)
    }

    const handleNameKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleNameSave()
        } else if (e.key === 'Escape') {
            setIsEditing(false)
            setEditedName(name)
        }
    }

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1
    }

    return (
        <Card
            ref={setNodeRef}
            style={style}
            {...attributes}
            className={`group p-3 transition-all duration-200 hover-elevate border-l-4 relative ${
                isActive ? 'border-l-primary bg-primary/5' : 'border-l-transparent'
            } ${isDragging ? 'shadow-lg z-50' : ''}`}
            onClick={handleSelect}
            data-testid={`card-message-${id}`}
        >
            <div className='space-y-2'>
                <div className='flex items-start justify-between'>
                    <div className='flex-1 min-w-0 pr-[18px]'>
                        <div className='flex items-center gap-2 min-w-0'>
                            <span className='text-xs text-muted-foreground font-normal'>#{order}</span>
                            {isEditing ? (
                                <Input
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    onBlur={handleNameSave}
                                    onKeyDown={handleNameKeyDown}
                                    className='font-medium text-sm h-6 px-1 flex-1 min-w-0 focus-visible:ring-0 focus-visible:ring-offset-0 border-muted'
                                    autoFocus
                                    data-testid={`input-name-${id}`}
                                />
                            ) : (
                                <h3
                                    className='font-medium text-sm truncate cursor-text hover:bg-muted/50 px-1 py-0.5 rounded flex-1 min-w-0'
                                    onClick={handleNameClick}
                                    data-testid={`text-name-${id}`}
                                >
                                    {name}
                                </h3>
                            )}
                            {isDisappearing && (
                                <Badge variant='secondary' className='text-xs px-1.5'>
                                    💨
                                </Badge>
                            )}
                        </div>
                        <p className='text-xs text-muted-foreground mt-1'>
                            {blockCount} block{blockCount !== 1 ? 's' : ''}
                        </p>
                    </div>

                    {/* X button in top right corner */}
                    <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute top-2 right-2 ml-[0px] mr-[0px] mt-[7px] mb-[7px]'>
                        <button
                            onClick={handleDelete}
                            data-testid={`button-delete-${id}`}
                            title='Delete message'
                            className='text-foreground'
                        >
                            <X className='h-4 w-4' />
                        </button>
                    </div>
                </div>

                <div className='flex items-center justify-between'>
                    <Button
                        variant='outline'
                        size='sm'
                        className='text-xs h-6 px-2 font-mono'
                        onClick={handleCopyCode}
                        data-testid={`button-copy-${id}`}
                    >
                        {code}
                    </Button>

                    {/* Both actions in bottom right corner */}
                    <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1'>
                        <button
                            onClick={handleDuplicate}
                            data-testid={`button-duplicate-${id}`}
                            title='Duplicate message'
                            className='text-foreground'
                        >
                            <Copy className='h-4 w-4' />
                        </button>
                        <button
                            {...listeners}
                            title='Drag to reorder'
                            data-testid={`button-drag-${id}`}
                            className='cursor-grab active:cursor-grabbing text-foreground'
                        >
                            <GripVertical className='h-4 w-4' />
                        </button>
                    </div>
                </div>
            </div>
        </Card>
    )
}
