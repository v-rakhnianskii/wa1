import { useState, useEffect, useRef } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import MessageList from './MessageList'
import MessageBlocks from './MessageBlocks'
import MessageBuilder from './MessageBuilder'
import IPhonePreview, { WhatsAppMessage } from './IPhonePreview'
import ProjectSelector from './ProjectSelector'
import NewProjectDialog from './NewProjectDialog'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Undo2, Redo2, Save, AlertCircle, CheckCircle2, Loader2, FolderOpen, Plus } from 'lucide-react'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'unsaved'

interface Message {
    id: string
    name: string
    blocks: MessageBlock[]
    order: number
    isDisappearing?: boolean
}

interface MessageBlock {
    id: string
    type: string
    content: any
    order: number
}

interface Snapshot {
    messages: Message[]
    activeMessageId: string
    timestamp: number
}

type ChangeOptions = {
    autosave?: boolean
    skipHistory?: boolean
}

export default function MessageBuilderLayout() {
    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
    const [currentProjectName, setCurrentProjectName] = useState<string>('No Project Selected')
    const [showProjectSelector, setShowProjectSelector] = useState(false)
    const [showNewProjectDialog, setShowNewProjectDialog] = useState(false)

    const [messages, setMessages] = useState<Message[]>([])

    const [activeMessageId, setActiveMessageId] = useState<string>('')
    // Remove global messageBlocks state - each message has its own blocks
    const [activeId, setActiveId] = useState<string | null>(null)

    // Ref for MessageBlocks to measure its height
    const messageBlocksRef = useRef<HTMLDivElement>(null)
    const [panelHeight, setPanelHeight] = useState<number | undefined>(undefined)

    // Measure MessageBlocks height and apply to other panels
    useEffect(() => {
        const measureHeight = () => {
            if (messageBlocksRef.current) {
                const height = messageBlocksRef.current.offsetHeight
                setPanelHeight(height)
            }
        }

        measureHeight()
        
        // Re-measure on window resize
        window.addEventListener('resize', measureHeight)
        
        // Also re-measure when messages change (in case it affects MessageBlocks height indirectly)
        const timeout = setTimeout(measureHeight, 100)
        
        return () => {
            window.removeEventListener('resize', measureHeight)
            clearTimeout(timeout)
        }
    }, [messages])

    // History system for undo/redo
    const [past, setPast] = useState<Snapshot[]>([])
    const [future, setFuture] = useState<Snapshot[]>([])

    // Save system
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
    const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null)
    const [saveError, setSaveError] = useState<string | null>(null)

    // History management functions
    const createSnapshot = (): Snapshot => ({
        messages,
        activeMessageId,
        timestamp: Date.now()
    })

    const pushToHistory = () => {
        const snapshot = createSnapshot()
        setPast((prev) => [...prev, snapshot])
        setFuture([]) // Clear future when new action is performed
        setSaveStatus('unsaved')
    }

    const undo = () => {
        if (past.length === 0) return

        const current = createSnapshot()
        const previous = past[past.length - 1]

        setFuture((prev) => [current, ...prev])
        setPast((prev) => prev.slice(0, -1))

        setMessages(previous.messages)
        setActiveMessageId(previous.activeMessageId)
        setSaveStatus('unsaved')
    }

    const redo = () => {
        if (future.length === 0) return

        const current = createSnapshot()
        const next = future[0]

        setPast((prev) => [...prev, current])
        setFuture((prev) => prev.slice(1))

        setMessages(next.messages)
        setActiveMessageId(next.activeMessageId)
        setSaveStatus('unsaved')
    }

    // Project functions
    const loadProject = async (projectId: string) => {
        try {
            const projectResponse = await fetch(`/api/projects/${projectId}`)
            if (!projectResponse.ok) {
                throw new Error('Failed to load project')
            }
            const project = await projectResponse.json()
            setCurrentProjectId(project.id)
            setCurrentProjectName(project.name)

            const messagesResponse = await fetch(`/api/projects/${projectId}/messages`)
            if (messagesResponse.ok) {
                const messagesData = await messagesResponse.json()
                const loadedMessages = messagesData.map((msg: any) => ({
                    id: msg.id,
                    name: msg.name,
                    blocks: msg.blocks || [],
                    order: msg.order,
                    isDisappearing: msg.isDisappearing || false
                }))
                setMessages(loadedMessages)
                setActiveMessageId(loadedMessages[0]?.id || '')
                setPast([])
                setFuture([])
                setSaveStatus('saved')
            }
        } catch (error) {
            console.error('Load project error:', error)
            setSaveError('Failed to load project')
        }
    }

    const handleSelectProject = (projectId: string) => {
        loadProject(projectId)
    }

    const handleNewProjectCreated = (projectId: string) => {
        loadProject(projectId)
    }

    // Storage functions
    const saveToStorage = async () => {
        if (!currentProjectId) {
            setSaveError('No project selected')
            setSaveStatus('error')
            return
        }

        try {
            setSaveStatus('saving')
            setSaveError(null)

            const existingMessagesResponse = await fetch(`/api/projects/${currentProjectId}/messages`)
            const existingMessages = existingMessagesResponse.ok ? await existingMessagesResponse.json() : []
            const existingMessageIds = new Set(existingMessages.map((m: any) => m.id))
            const currentMessageIds = new Set(messages.map(m => m.id))

            for (const message of messages) {
                const messageData = {
                    projectId: currentProjectId,
                    name: message.name,
                    blocks: message.blocks,
                    order: message.order,
                    isDisappearing: message.isDisappearing || false
                }

                if (existingMessageIds.has(message.id)) {
                    await fetch(`/api/messages/${message.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(messageData)
                    })
                } else {
                    const response = await fetch('/api/messages', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(messageData)
                    })
                    if (response.ok) {
                        const createdMessage = await response.json()
                        message.id = createdMessage.id
                    }
                }
            }

            for (const existingMessage of existingMessages) {
                if (!currentMessageIds.has(existingMessage.id)) {
                    await fetch(`/api/messages/${existingMessage.id}`, {
                        method: 'DELETE'
                    })
                }
            }

            setSaveStatus('saved')
            setLastSavedTime(new Date())
        } catch (error) {
            console.error('Save error:', error)
            setSaveError(error instanceof Error ? error.message : 'Unknown save error')
            setSaveStatus('error')
        }
    }

    const loadFromStorage = () => {
        const savedProjectId = localStorage.getItem('last_project_id')
        if (savedProjectId) {
            loadProject(savedProjectId)
        }
    }

    // Apply changes with history tracking
    const applyChange = (changeFunc: () => void, options: ChangeOptions = { autosave: false, skipHistory: false }) => {
        if (!options.skipHistory) {
            pushToHistory()
        }

        changeFunc()

        if (options.autosave) {
            setTimeout(saveToStorage, 500) // Debounce autosave
        }
    }

    // Load initial state on mount
    useEffect(() => {
        loadFromStorage()
    }, [])

    // Save current project ID to localStorage when it changes
    useEffect(() => {
        if (currentProjectId) {
            localStorage.setItem('last_project_id', currentProjectId)
        }
    }, [currentProjectId])

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyboard = (event: KeyboardEvent) => {
            // Ctrl+Z for undo
            if (event.ctrlKey && event.key === 'z' && !event.shiftKey) {
                event.preventDefault()
                if (past.length > 0) {
                    undo()
                }
            }

            // Ctrl+Shift+Z for redo
            if (event.ctrlKey && event.shiftKey && event.key === 'Z') {
                event.preventDefault()
                if (future.length > 0) {
                    redo()
                }
            }

            // Ctrl+S for save
            if (event.ctrlKey && event.key === 's') {
                event.preventDefault()
                saveToStorage()
            }
        }

        document.addEventListener('keydown', handleKeyboard)
        return () => document.removeEventListener('keydown', handleKeyboard)
    }, [past.length, future.length])

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    }

    const renderStatusIndicator = () => {
        switch (saveStatus) {
            case 'saving':
                return (
                    <Badge variant='secondary' className='flex items-center gap-1'>
                        <Loader2 className='h-3 w-3 animate-spin' />
                        Saving...
                    </Badge>
                )

            case 'saved':
                return (
                    <Badge variant='secondary' className='flex items-center gap-1'>
                        <CheckCircle2 className='h-3 w-3 text-green-600' />
                        Saved{lastSavedTime ? ` • ${formatTime(lastSavedTime)}` : ''}
                    </Badge>
                )

            case 'error':
                return (
                    <Badge variant='destructive' className='flex items-center gap-1'>
                        <AlertCircle className='h-3 w-3' />
                        Save Error
                    </Badge>
                )

            case 'unsaved':
                return (
                    <Badge variant='outline' className='flex items-center gap-1'>
                        <AlertCircle className='h-3 w-3 text-yellow-600' />
                        Unsaved changes
                    </Badge>
                )

            default:
                return null
        }
    }

    const handleMessageSelect = (id: string) => {
        setActiveMessageId(id)
        console.log('Selected message:', id)
    }

    const handleMessageAdd = () => {
        applyChange(
            () => {
                const newMessage: Message = {
                    id: `msg-${Date.now()}`,
                    name: `Message ${messages.length + 1}`,
                    blocks: [],
                    order: messages.length + 1,
                    isDisappearing: false
                }
                setMessages([...messages, newMessage])
                setActiveMessageId(newMessage.id)
            },
            { autosave: true }
        )
    }

    const handleMessageEdit = (id: string) => {
        console.log('MessageBuilderLayout: Edit message called for:', id)
        // For now just show alert - real implementation would open edit dialog
        alert(`Edit message: ${messages.find((m) => m.id === id)?.name}`)
    }

    const handleMessageNameChange = (id: string, newName: string) => {
        console.log('MessageBuilderLayout: Changing message name:', id, 'to:', newName)
        applyChange(
            () => {
                setMessages(messages.map((msg) => (msg.id === id ? { ...msg, name: newName } : msg)))
            },
            { autosave: true }
        )
    }

    const handleMessageDelete = (id: string) => {
        console.log('MessageBuilderLayout: Delete message called for:', id)
        console.log(
            'Messages before delete:',
            messages.map((m) => ({ id: m.id, name: m.name }))
        )

        applyChange(
            () => {
                const filteredMessages = messages.filter((m) => m.id !== id)
                console.log(
                    'Messages after delete:',
                    filteredMessages.map((m) => ({ id: m.id, name: m.name }))
                )

                setMessages(filteredMessages)
                if (activeMessageId === id) {
                    setActiveMessageId(filteredMessages[0]?.id || '')
                }
            },
            { autosave: true }
        )
    }

    const handleMessageDuplicate = (id: string) => {
        console.log('MessageBuilderLayout: Duplicate message called for:', id)
        const original = messages.find((m) => m.id === id)
        if (original) {
            applyChange(
                () => {
                    const duplicate: Message = {
                        ...original,
                        id: `msg-${Date.now()}`,
                        name: `${original.name} (Copy)`,
                        order: messages.length + 1
                    }
                    console.log('Created duplicate:', duplicate.name, duplicate.id)
                    setMessages([...messages, duplicate])
                },
                { autosave: true }
            )
        }
    }

    const handleBlockAdd = (type: string) => {
        if (!activeMessageId) return

        applyChange(
            () => {
                setMessages(
                    messages.map((msg) => {
                        if (msg.id === activeMessageId) {
                            const newBlock: MessageBlock = {
                                id: `block-${Date.now()}`,
                                type,
                                content: {},
                                order: msg.blocks.length + 1
                            }

                            console.log('MessageBuilderLayout: Adding new block to message:', activeMessageId, newBlock)
                            console.log('Current blocks before add:', msg.blocks)

                            return { ...msg, blocks: [...msg.blocks, newBlock] }
                        }
                        return msg
                    })
                )
            },
            { autosave: true }
        )
    }

    const handleBlockDelete = (id: string) => {
        console.log('MessageBuilderLayout: handleBlockDelete called with id:', id)

        applyChange(
            () => {
                setMessages(
                    messages.map((msg) => {
                        if (msg.id === activeMessageId) {
                            console.log('Current blocks before delete:', msg.blocks)

                            const filteredBlocks = msg.blocks.filter((b) => b.id !== id)
                            console.log('Filtered blocks after delete:', filteredBlocks)

                            return { ...msg, blocks: filteredBlocks }
                        }
                        return msg
                    })
                )
            },
            { autosave: true }
        )
    }

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string)
    }

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event

        console.log('handleDragEnd:', { active: active.id, over: over?.id })

        if (!over) {
            setActiveId(null)
            return
        }

        // Check if dragging from Message Blocks to Message Builder
        const blockTypes = ['text', 'image', 'document', 'video', 'audio', 'buttons', 'list', 'contact', 'location', 'sticker']
        if (blockTypes.includes(active.id as string)) {
            console.log('Adding block from Message Blocks:', active.id)
            handleBlockAdd(active.id as string)
            setActiveId(null)
            return
        }

        // Handle message reordering
        if (active.id !== over.id) {
            const oldIndex = messages.findIndex((m) => m.id === active.id)
            const newIndex = messages.findIndex((m) => m.id === over.id)

            if (oldIndex !== -1 && newIndex !== -1) {
                applyChange(
                    () => {
                        const reorderedMessages = arrayMove(messages, oldIndex, newIndex)
                        // Update order numbers
                        const updatedMessages = reorderedMessages.map((msg, index) => ({
                            ...msg,
                            order: index + 1
                        }))
                        setMessages(updatedMessages)
                    },
                    { autosave: true }
                )
            }
        }

        setActiveId(null)
    }

    const activeMessage = messages.find((m) => m.id === activeMessageId)

    // Конвертируем активное сообщение в формат WhatsApp для превью
    const convertToWhatsAppMessage = (message: Message): WhatsAppMessage[] => {
        if (!message || !message.blocks.length) {
            return [
                {
                    id: 'empty-message',
                    type: 'text',
                    content: 'Сообщение пока пустое\nДобавьте блоки справа →',
                    isBot: true,
                    timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
                }
            ]
        }

        return message.blocks.map((block, index) => {
            let content = ''
            let buttons: string[] = []

            switch (block.type) {
                case 'text':
                    content = block.content?.text || 'Текстовое сообщение'
                    if (block.content?.buttons?.length) {
                        buttons = block.content.buttons
                    }
                    break
                case 'image':
                    content = '📷 Изображение'
                    break
                case 'video':
                    content = '🎥 Видео'
                    break
                case 'audio':
                    content = '🎵 Аудио'
                    break
                case 'document':
                    content = '📄 Документ'
                    break
                case 'location':
                    content = '📍 Локация'
                    break
                case 'contact':
                    content = '👤 Контакт'
                    break
                case 'sticker':
                    content = '🙃 Стикер'
                    break
                case 'buttons':
                    content = 'Выберите один из вариантов:'
                    buttons = block.content?.buttons || ['Кнопка 1', 'Кнопка 2']
                    break
                case 'list':
                    content = block.content?.title || 'Выберите из списка'
                    buttons = ['Посмотреть список']
                    break
                default:
                    content = `Блок ${block.type}`
            }

            return {
                id: `preview-${block.id}`,
                type: buttons.length > 0 ? 'button' : 'text',
                content,
                buttons: buttons.length > 0 ? buttons : undefined,
                isBot: true,
                timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
            } as WhatsAppMessage
        })
    }

    const previewMessages = activeMessage ? convertToWhatsAppMessage(activeMessage) : []

    return (
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className='h-screen flex flex-col bg-background'>
                {/* Header */}
                <Card className='border-b border-t-0 border-l-0 border-r-0 rounded-none bg-background/95 backdrop-blur-sm'>
                    <CardHeader className='py-3'>
                        <div className='flex items-center justify-between'>
                            <div className='flex items-center space-x-4'>
                                <h1 className='text-xl font-bold'>WhatsApp Message Builder</h1>
                                <div className='flex items-center gap-2'>
                                    <Button
                                        size='sm'
                                        variant='outline'
                                        onClick={() => setShowProjectSelector(true)}
                                        className='h-8'
                                    >
                                        <FolderOpen className='h-4 w-4 mr-2' />
                                        {currentProjectName}
                                    </Button>
                                    <Button
                                        size='sm'
                                        onClick={() => setShowNewProjectDialog(true)}
                                        className='h-8'
                                    >
                                        <Plus className='h-4 w-4 mr-2' />
                                        New Project
                                    </Button>
                                </div>
                            </div>
                            <div className='flex items-center gap-3'>
                                {/* Action buttons */}
                                <div className='flex items-center gap-1'>
                                    <Button
                                        size='sm'
                                        variant='ghost'
                                        disabled={past.length === 0}
                                        onClick={undo}
                                        title='Undo (Ctrl+Z)'
                                        data-testid='button-undo'
                                        className='h-8 px-3'
                                    >
                                        <Undo2 className='h-4 w-4 mr-1' />
                                        Undo
                                    </Button>

                                    <Button
                                        size='sm'
                                        variant='ghost'
                                        disabled={future.length === 0}
                                        onClick={redo}
                                        title='Redo (Ctrl+Shift+Z)'
                                        data-testid='button-redo'
                                        className='h-8 px-3'
                                    >
                                        <Redo2 className='h-4 w-4 mr-1' />
                                        Redo
                                    </Button>

                                    <div className='w-px h-6 bg-border mx-2' />

                                    <Button
                                        size='sm'
                                        variant='ghost'
                                        disabled={saveStatus === 'saving'}
                                        onClick={saveToStorage}
                                        title='Save (Ctrl+S)'
                                        data-testid='button-save'
                                        className='h-8 px-3'
                                    >
                                        <Save className='h-4 w-4 mr-1' />
                                        Save
                                    </Button>
                                </div>

                                {/* Status indicator */}
                                <div className='flex items-center gap-3'>
                                    {saveError && (
                                        <span className='text-xs text-destructive' data-testid='status-error-message' title={saveError}>
                                            {saveError.length > 50 ? `${saveError.substring(0, 50)}...` : saveError}
                                        </span>
                                    )}

                                    <div data-testid='status-indicator'>{renderStatusIndicator()}</div>
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Main Content - Four Panels */}
                <div className='flex-1 grid grid-cols-[22%_18%_42%_18%] gap-4 p-4 min-h-[600px]'>
                    {/* Panel 1: Message List (22%) */}
                    <div className='min-w-[280px]' style={{ height: panelHeight }}>
                        <MessageList
                            messages={messages}
                            activeMessageId={activeMessageId}
                            onMessageSelect={handleMessageSelect}
                            onMessageAdd={handleMessageAdd}
                            onMessageEdit={handleMessageEdit}
                            onMessageDelete={handleMessageDelete}
                            onMessageDuplicate={handleMessageDuplicate}
                            onMessageNameChange={handleMessageNameChange}
                        />
                    </div>

                    {/* Panel 2: Message Blocks (18%) - determines height for all panels */}
                    <div className='min-w-[240px]' ref={messageBlocksRef}>
                        <MessageBlocks onBlockSelect={handleBlockAdd} />
                    </div>

                    {/* Panel 3: Message Builder (42%) */}
                    <div className='min-w-[500px]' style={{ height: panelHeight }}>
                        <MessageBuilder
                            messageId={activeMessageId}
                            messageName={activeMessage?.name}
                            blocks={activeMessage?.blocks || []}
                            onBlockAdd={handleBlockAdd}
                            onBlockDelete={handleBlockDelete}
                        />
                    </div>

                    {/* Panel 4: iPhone Preview (18%) */}
                    <div className='min-w-[320px]' style={{ height: panelHeight }}>
                        <IPhonePreview
                            messages={previewMessages}
                            botName='Arriwa ai'
                            onSendTest={(message) => console.log('Test message:', message)}
                        />
                    </div>
                </div>
            </div>

            <DragOverlay>
                {activeId ? (
                    <div className='bg-primary/10 border-2 border-dashed border-primary rounded-lg p-3'>
                        <p className='text-sm font-medium'>Moving message...</p>
                    </div>
                ) : null}
            </DragOverlay>

            <ProjectSelector
                open={showProjectSelector}
                onOpenChange={setShowProjectSelector}
                onSelectProject={handleSelectProject}
            />

            <NewProjectDialog
                open={showNewProjectDialog}
                onOpenChange={setShowNewProjectDialog}
                onProjectCreated={handleNewProjectCreated}
            />
        </DndContext>
    )
}
