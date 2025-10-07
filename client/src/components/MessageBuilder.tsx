import { useState } from 'react'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Copy, Smile, Link, AtSign, X, GripVertical, Upload, FileText, Video, Volume2, Image as ImageIcon } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export interface MessageBlock {
    id: string
    type: string
    content: any
    order: number
}

export interface MessageBuilderProps {
    messageId?: string
    messageName?: string
    blocks?: MessageBlock[]
    onMessageNameChange?: (name: string) => void
    onBlockAdd?: (type: string) => void
    onBlockUpdate?: (id: string, content: any) => void
    onBlockDelete?: (id: string) => void
    onBlockReorder?: (blocks: MessageBlock[]) => void
}

export default function MessageBuilder({
    messageId,
    messageName = '',
    blocks = [],
    onMessageNameChange,
    onBlockAdd,
    onBlockUpdate,
    onBlockDelete
}: MessageBuilderProps) {
    console.log('MessageBuilder render:', { messageId, blocks, blocksLength: blocks.length })

    const [textContent, setTextContent] = useState('Enter your text...')
    const [buttonText, setButtonText] = useState('New Button #1')

    const handleAddButton = () => {
        console.log('Add button clicked')
        onBlockAdd?.('buttons')
    }

    const handleTextChange = (value: string) => {
        setTextContent(value)
        console.log('Text updated:', value)
    }

    // Render functions for each block type
    const renderTextBlockContent = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = {
            text: block.content?.text || 'Enter your text...',
            ...block.content
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <Textarea
                        value={content.text || ''}
                        onChange={(e) => onUpdate?.({ ...content, text: e.target.value })}
                        className='min-h-[80px] resize-none'
                        placeholder='Enter your text...'
                        data-testid={`textarea-text-content-${block.id}`}
                    />
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                            <Button size='icon' variant='ghost' className='h-6 w-6'>
                                <Smile className='h-3 w-3' />
                            </Button>
                            <Button size='icon' variant='ghost' className='h-6 w-6'>
                                <Link className='h-3 w-3' />
                            </Button>
                            <Button size='icon' variant='ghost' className='h-6 w-6'>
                                <AtSign className='h-3 w-3' />
                            </Button>
                        </div>
                        <span className='text-xs text-muted-foreground'>{(content.text || '').length} / 2000</span>
                    </div>
                </div>
            </div>
        )
    }

    const renderImageBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { url: '' }

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                // Basic validation
                if (file.size > 10 * 1024 * 1024) {
                    alert('File size must be less than 10MB')
                    return
                }
                if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
                    alert('Only PNG, JPG, GIF, and WebP files are allowed')
                    return
                }

                // Create a local URL for preview
                const url = URL.createObjectURL(file)
                onUpdate?.({ ...content, url, fileName: file.name })
            }
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted-foreground'>Image Upload</label>
                    <div
                        className='border-2 border-dashed border-muted rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors'
                        onClick={() => document.getElementById(`file-input-${block.id}`)?.click()}
                    >
                        <Upload className='h-8 w-8 mx-auto text-muted-foreground mb-2' />
                        <p className='text-sm text-muted-foreground'>Click to upload or drag image here</p>
                        <p className='text-xs text-muted-foreground mt-1'>PNG, JPG, GIF up to 10MB</p>
                        {content.url && <div className='mt-2 p-2 bg-muted rounded text-xs'>{content.fileName || 'Image uploaded'}</div>}
                    </div>
                    <input
                        id={`file-input-${block.id}`}
                        type='file'
                        accept='image/png,image/jpeg,image/gif,image/webp'
                        onChange={handleFileChange}
                        className='hidden'
                        data-testid={`input-file-${block.id}`}
                    />
                </div>
            </div>
        )
    }

    const renderDocumentBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { url: '' }

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                // Basic validation
                if (file.size > 100 * 1024 * 1024) {
                    alert('File size must be less than 100MB')
                    return
                }
                const allowedTypes = [
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'text/plain'
                ]
                if (!allowedTypes.includes(file.type)) {
                    alert('Only PDF, DOC, DOCX, and TXT files are allowed')
                    return
                }

                // Create a local URL for the file
                const url = URL.createObjectURL(file)
                onUpdate?.({ ...content, url, fileName: file.name })
            }
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted-foreground'>Document Upload</label>
                    <div
                        className='border-2 border-dashed border-muted rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors'
                        onClick={() => document.getElementById(`file-input-doc-${block.id}`)?.click()}
                    >
                        <FileText className='h-8 w-8 mx-auto text-muted-foreground mb-2' />
                        <p className='text-sm text-muted-foreground'>Click to upload or drag file here</p>
                        <p className='text-xs text-muted-foreground mt-1'>PDF, DOC, TXT up to 100MB</p>
                        {content.url && <div className='mt-2 p-2 bg-muted rounded text-xs'>{content.fileName || 'Document uploaded'}</div>}
                    </div>
                    <input
                        id={`file-input-doc-${block.id}`}
                        type='file'
                        accept='.pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain'
                        onChange={handleFileChange}
                        className='hidden'
                        data-testid={`input-file-doc-${block.id}`}
                    />
                </div>
            </div>
        )
    }

    const renderVideoBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { url: '' }

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                // Basic validation
                if (file.size > 500 * 1024 * 1024) {
                    alert('File size must be less than 500MB')
                    return
                }
                const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo']
                if (!allowedTypes.includes(file.type)) {
                    alert('Only MP4, MOV, and AVI files are allowed')
                    return
                }

                // Create a local URL for the video
                const url = URL.createObjectURL(file)
                onUpdate?.({ ...content, url, fileName: file.name })
            }
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted-foreground'>Video Upload</label>
                    <div
                        className='border-2 border-dashed border-muted rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors'
                        onClick={() => document.getElementById(`file-input-video-${block.id}`)?.click()}
                    >
                        <Video className='h-8 w-8 mx-auto text-muted-foreground mb-2' />
                        <p className='text-sm text-muted-foreground'>Click to upload or drag video here</p>
                        <p className='text-xs text-muted-foreground mt-1'>MP4, MOV, AVI up to 500MB</p>
                        {content.url && <div className='mt-2 p-2 bg-muted rounded text-xs'>{content.fileName || 'Video uploaded'}</div>}
                    </div>
                    <input
                        id={`file-input-video-${block.id}`}
                        type='file'
                        accept='video/mp4,video/quicktime,video/x-msvideo,.mp4,.mov,.avi'
                        onChange={handleFileChange}
                        className='hidden'
                        data-testid={`input-file-video-${block.id}`}
                    />
                </div>
            </div>
        )
    }

    const renderAudioBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { url: '' }

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                // Basic validation
                if (file.size > 100 * 1024 * 1024) {
                    alert('File size must be less than 100MB')
                    return
                }
                const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg']
                if (!allowedTypes.includes(file.type)) {
                    alert('Only MP3, WAV, and OGG files are allowed')
                    return
                }

                // Create a local URL for the audio
                const url = URL.createObjectURL(file)
                onUpdate?.({ ...content, url, fileName: file.name })
            }
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted-foreground'>Audio Upload</label>
                    <div
                        className='border-2 border-dashed border-muted rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors'
                        onClick={() => document.getElementById(`file-input-audio-${block.id}`)?.click()}
                    >
                        <Volume2 className='h-8 w-8 mx-auto text-muted-foreground mb-2' />
                        <p className='text-sm text-muted-foreground'>Click to upload or drag audio here</p>
                        <p className='text-xs text-muted-foreground mt-1'>MP3, WAV, OGG up to 100MB</p>
                        {content.url && <div className='mt-2 p-2 bg-muted rounded text-xs'>{content.fileName || 'Audio uploaded'}</div>}
                    </div>
                    <input
                        id={`file-input-audio-${block.id}`}
                        type='file'
                        accept='audio/mpeg,audio/wav,audio/ogg,.mp3,.wav,.ogg'
                        onChange={handleFileChange}
                        className='hidden'
                        data-testid={`input-file-audio-${block.id}`}
                    />
                </div>
            </div>
        )
    }

    const renderButtonsBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = { buttons: [{ text: 'Button 1', url: '' }], ...block.content }

        const addButton = () => {
            const newButtons = [...content.buttons, { text: `Button ${content.buttons.length + 1}`, url: '' }]
            onUpdate?.({ ...content, buttons: newButtons })
        }

        const removeButton = (index: number) => {
            const newButtons = content.buttons.filter((_: any, i: number) => i !== index)
            onUpdate?.({ ...content, buttons: newButtons })
        }

        const updateButton = (index: number, field: string, value: string) => {
            const newButtons = content.buttons.map((button: any, i: number) => (i === index ? { ...button, [field]: value } : button))
            onUpdate?.({ ...content, buttons: newButtons })
        }

        return (
            <div className='space-y-3 mt-3'>
                <label className='text-sm font-medium text-muted-foreground'>Interactive Buttons</label>
                {content.buttons.map((button: any, index: number) => (
                    <div key={index} className='space-y-2 p-3 border rounded-md'>
                        <div className='flex items-center justify-between'>
                            <span className='text-xs font-medium text-muted-foreground'>Button {index + 1}</span>
                            {content.buttons.length > 1 && (
                                <Button
                                    size='icon'
                                    variant='ghost'
                                    className='h-6 w-6'
                                    onClick={() => removeButton(index)}
                                    data-testid={`button-remove-${block.id}-${index}`}
                                >
                                    <X className='h-3 w-3' />
                                </Button>
                            )}
                        </div>
                        <Input
                            placeholder='Button text'
                            value={button.text}
                            onChange={(e) => updateButton(index, 'text', e.target.value)}
                            data-testid={`input-button-text-${block.id}-${index}`}
                            style={{ width: '320px' }}
                            className='!w-[320px]'
                        />
                        <Input
                            placeholder='URL or action (optional)'
                            value={button.url}
                            onChange={(e) => updateButton(index, 'url', e.target.value)}
                            data-testid={`input-button-url-${block.id}-${index}`}
                            style={{ width: '320px' }}
                            className='!w-[320px]'
                        />
                    </div>
                ))}
                <Button variant='outline' className='w-full' onClick={addButton} data-testid={`button-add-button-${block.id}`}>
                    <Plus className='h-3 w-3 mr-2' />
                    Add Button
                </Button>
            </div>
        )
    }

    const renderListBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = { items: [{ title: 'Item 1' }], ...block.content }

        const addItem = () => {
            const newItems = [...content.items, { title: `Item ${content.items.length + 1}` }]
            onUpdate?.({ ...content, items: newItems })
        }

        const removeItem = (index: number) => {
            const newItems = content.items.filter((_: any, i: number) => i !== index)
            onUpdate?.({ ...content, items: newItems })
        }

        const updateItem = (index: number, field: string, value: string) => {
            const newItems = content.items.map((item: any, i: number) => (i === index ? { ...item, [field]: value } : item))
            onUpdate?.({ ...content, items: newItems })
        }

        return (
            <div className='space-y-3 mt-3'>
                <label className='text-sm font-medium text-muted-foreground'>List Items</label>
                {content.items.map((item: any, index: number) => (
                    <div key={index} className='space-y-2 p-3 border rounded-md'>
                        <div className='flex items-center justify-between'>
                            <span className='text-xs font-medium text-muted-foreground'>Item {index + 1}</span>
                            {content.items.length > 1 && (
                                <Button
                                    size='icon'
                                    variant='ghost'
                                    className='h-6 w-6'
                                    onClick={() => removeItem(index)}
                                    data-testid={`button-remove-item-${block.id}-${index}`}
                                >
                                    <X className='h-3 w-3' />
                                </Button>
                            )}
                        </div>
                        <Input
                            placeholder='Item title'
                            value={item.title}
                            onChange={(e) => updateItem(index, 'title', e.target.value)}
                            data-testid={`input-item-title-${block.id}-${index}`}
                            style={{ width: '320px' }}
                            className='!w-[320px]'
                        />
                    </div>
                ))}
                <Button variant='outline' className='w-full' onClick={addItem} data-testid={`button-add-item-${block.id}`}>
                    <Plus className='h-3 w-3 mr-2' />
                    Add Item
                </Button>
            </div>
        )
    }

    const renderContactBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { name: '', phone: '' }

        return (
            <div className='space-y-3 mt-3'>
                <label className='text-sm font-medium text-muted-foreground'>Contact Information</label>
                <Input
                    placeholder='Full name'
                    value={content.name || ''}
                    onChange={(e) => onUpdate?.({ ...content, name: e.target.value })}
                    data-testid={`input-contact-name-${block.id}`}
                    style={{ width: '350px' }}
                    className='!w-[350px]'
                />
                <Input
                    placeholder='Phone number'
                    value={content.phone || ''}
                    onChange={(e) => onUpdate?.({ ...content, phone: e.target.value })}
                    data-testid={`input-contact-phone-${block.id}`}
                    style={{ width: '350px' }}
                    className='!w-[350px]'
                />
            </div>
        )
    }

    const renderLocationBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { latitude: '', longitude: '' }

        return (
            <div className='space-y-3 mt-3'>
                <label className='text-sm font-medium text-muted-foreground'>Location Coordinates</label>
                <div className='grid grid-cols-2 gap-2'>
                    <Input
                        placeholder='Latitude'
                        value={content.latitude || ''}
                        onChange={(e) => onUpdate?.({ ...content, latitude: e.target.value })}
                        data-testid={`input-location-latitude-${block.id}`}
                        style={{ width: '140px' }}
                        className='!w-[140px]'
                    />
                    <Input
                        placeholder='Longitude'
                        value={content.longitude || ''}
                        onChange={(e) => onUpdate?.({ ...content, longitude: e.target.value })}
                        data-testid={`input-location-longitude-${block.id}`}
                        style={{ width: '140px' }}
                        className='!w-[140px]'
                    />
                </div>
            </div>
        )
    }

    const renderStickerBlock = (block: MessageBlock, onUpdate?: (content: any) => void) => {
        const content = block.content || { url: '' }

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0]
            if (file) {
                // Basic validation
                if (file.size > 5 * 1024 * 1024) {
                    alert('Sticker file size must be less than 5MB')
                    return
                }
                if (file.type !== 'image/webp') {
                    alert('Only WebP format is allowed for stickers')
                    return
                }

                // Create a local URL for the sticker
                const url = URL.createObjectURL(file)
                onUpdate?.({ ...content, url, fileName: file.name })
            }
        }

        return (
            <div className='space-y-3 mt-3'>
                <div className='space-y-2'>
                    <label className='text-sm font-medium text-muted-foreground'>Sticker Upload</label>
                    <div
                        className='border-2 border-dashed border-muted rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors'
                        onClick={() => document.getElementById(`file-input-sticker-${block.id}`)?.click()}
                    >
                        <ImageIcon className='h-8 w-8 mx-auto text-muted-foreground mb-2' />
                        <p className='text-sm text-muted-foreground'>Click to upload WebP sticker</p>
                        <p className='text-xs text-muted-foreground mt-1'>WebP format, 512x512 pixels</p>
                        {content.url && <div className='mt-2 p-2 bg-muted rounded text-xs'>{content.fileName || 'Sticker uploaded'}</div>}
                    </div>
                    <input
                        id={`file-input-sticker-${block.id}`}
                        type='file'
                        accept='image/webp,.webp'
                        onChange={handleFileChange}
                        className='hidden'
                        data-testid={`input-file-sticker-${block.id}`}
                    />
                </div>
            </div>
        )
    }

    // Sortable Block Component
    function SortableBlock({
        block,
        onDelete,
        onUpdate
    }: {
        block: MessageBlock
        onDelete?: (id: string) => void
        onUpdate?: (id: string, content: any) => void
    }) {
        const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })

        const style = {
            transform: CSS.Transform.toString(transform),
            transition,
            opacity: isDragging ? 0.5 : 1
        }

        const handleUpdate = (content: any) => {
            onUpdate?.(block.id, content)
        }

        const renderBlockContent = () => {
            switch (block.type) {
                case 'text':
                    return renderTextBlockContent(block, handleUpdate)
                case 'image':
                    return renderImageBlock(block, handleUpdate)
                case 'document':
                    return renderDocumentBlock(block, handleUpdate)
                case 'video':
                    return renderVideoBlock(block, handleUpdate)
                case 'audio':
                    return renderAudioBlock(block, handleUpdate)
                case 'buttons':
                    return renderButtonsBlock(block, handleUpdate)
                case 'list':
                    return renderListBlock(block, handleUpdate)
                case 'contact':
                    return renderContactBlock(block, handleUpdate)
                case 'location':
                    return renderLocationBlock(block, handleUpdate)
                case 'sticker':
                    return renderStickerBlock(block, handleUpdate)
                default:
                    return (
                        <div className='mt-3 p-4 border rounded-md text-center text-muted-foreground'>
                            <p className='text-sm'>Block type "{block.type}" editor not implemented yet</p>
                        </div>
                    )
            }
        }

        return (
            <Card ref={setNodeRef} style={style} {...attributes} className={`group relative ${isDragging ? 'shadow-lg z-50' : ''}`}>
                <CardHeader className='pb-4'>
                    <div className='flex items-center justify-between pr-12'>
                        <Badge variant='secondary' className='text-xs capitalize'>
                            {block.type === 'text'
                                ? 'Text Block'
                                : block.type === 'buttons'
                                ? 'Interactive Buttons'
                                : block.type === 'list'
                                ? 'List Message'
                                : block.type === 'contact'
                                ? 'Contact Card'
                                : block.type === 'location'
                                ? 'Location'
                                : block.type === 'sticker'
                                ? 'Sticker'
                                : block.type === 'document'
                                ? 'File'
                                : `${block.type.charAt(0).toUpperCase() + block.type.slice(1)} Block`}
                        </Badge>

                        {/* Drag handle on the right */}
                        <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
                            <button
                                {...listeners}
                                title='Drag to reorder'
                                data-testid={`button-drag-${block.id}`}
                                className='cursor-grab active:cursor-grabbing text-foreground'
                            >
                                <GripVertical className='h-4 w-4' />
                            </button>
                        </div>
                    </div>

                    {/* Action buttons in top right corner */}
                    <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute top-2 right-2 flex items-center gap-1 z-10 pt-[13px] pb-[13px] mt-[3px] mb-[3px] pl-[3px] pr-[3px]'>
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                console.log('Duplicate block:', block.id)
                                // TODO: implement duplicate function
                            }}
                            title='Duplicate block'
                            data-testid={`button-duplicate-${block.id}`}
                            className='text-foreground'
                        >
                            <Copy className='h-4 w-4' />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                console.log('Attempting to delete block:', block.id)
                                onDelete?.(block.id)
                            }}
                            title='Delete block'
                            data-testid={`button-delete-${block.id}`}
                            className='text-foreground'
                        >
                            <X className='h-4 w-4' />
                        </button>
                    </div>
                </CardHeader>
                <CardContent className='pt-0'>{renderBlockContent()}</CardContent>
            </Card>
        )
    }

    return (
        <Card className='flex flex-col h-full'>
            <CardHeader className='pb-4 flex-shrink-0'>
                <div className='flex items-center justify-between'>
                    <div>
                        <h2 className='text-lg font-semibold'>Message Builder</h2>
                        <p className='text-sm text-muted-foreground'>
                            {messageId ? `Editing: ${messageName}` : 'Select a message to edit'}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className='overflow-auto pt-0 flex-1'>
                {!messageId ? (
                    <div className='text-center text-muted-foreground py-12'>
                        <p className='text-sm'>No message selected</p>
                        <p className='text-xs mt-1'>Select a message from the list to start building</p>
                    </div>
                ) : (
                    <div className='space-y-4'>
                        {/* Render all blocks */}
                        {blocks.length > 0 && (
                            <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                                <div className='space-y-4'>
                                    {blocks.map((block) => (
                                        <SortableBlock key={block.id} block={block} onDelete={onBlockDelete} onUpdate={onBlockUpdate} />
                                    ))}
                                </div>
                            </SortableContext>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
