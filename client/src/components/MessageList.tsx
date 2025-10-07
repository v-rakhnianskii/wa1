import { useState } from 'react'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import MessageCard from './MessageCard'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

interface MessageBlock {
    id: string
    type: string
    content: any
    order: number
}

export interface Message {
    id: string
    name: string
    blocks: MessageBlock[]
    order: number
    isDisappearing?: boolean
}

export interface MessageListProps {
    messages?: Message[]
    activeMessageId?: string
    onMessageSelect?: (id: string) => void
    onMessageAdd?: () => void
    onMessageEdit?: (id: string) => void
    onMessageDelete?: (id: string) => void
    onMessageDuplicate?: (id: string) => void
    onMessageNameChange?: (id: string, newName: string) => void
}

export default function MessageList({
    messages = [],
    activeMessageId,
    onMessageSelect,
    onMessageAdd,
    onMessageEdit,
    onMessageDelete,
    onMessageDuplicate,
    onMessageNameChange
}: MessageListProps) {
    const [copiedCode, setCopiedCode] = useState<string | null>(null)

    const handleAddMessage = () => {
        onMessageAdd?.()
        console.log('Adding new message')
    }

    const handleCopyCode = (code: string) => {
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
    }

    return (
        <Card className='flex flex-col h-full'>
            <CardHeader className='pb-4 flex-shrink-0'>
                <div className='flex items-center justify-between'>
                    <div>
                        <h2 className='text-lg font-semibold'>Message List</h2>
                        <p className='text-sm text-muted-foreground'>Manage your messages</p>
                    </div>
                    <Button size='icon' className='h-8 w-8' onClick={handleAddMessage} data-testid='button-add-message'>
                        <Plus className='h-4 w-4' />
                    </Button>
                </div>
            </CardHeader>

            <CardContent className='space-y-2 pt-0 overflow-auto flex-1'>
                {messages.length === 0 ? (
                    <div className='text-center text-muted-foreground py-8'>
                        <p className='text-sm'>No messages yet</p>
                        <p className='text-xs mt-1'>Click + to add your first message</p>
                    </div>
                ) : (
                    <SortableContext items={messages.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                        <div className='space-y-2'>
                            {messages.map((message) => (
                                <MessageCard
                                    key={message.id}
                                    {...message}
                                    isActive={message.id === activeMessageId}
                                    onSelect={onMessageSelect}
                                    onCopy={handleCopyCode}
                                    onEdit={onMessageEdit}
                                    onDelete={onMessageDelete}
                                    onDuplicate={onMessageDuplicate}
                                    onNameChange={onMessageNameChange}
                                />
                            ))}
                        </div>
                    </SortableContext>
                )}

                {copiedCode && (
                    <div className='fixed bottom-4 left-4 bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm shadow-lg'>
                        Copied: {copiedCode}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
