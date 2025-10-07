import { Card, CardHeader, CardContent } from '@/components/ui/card'
import BlockElement from './BlockElement'

export interface BlockType {
    type: 'text' | 'image' | 'document' | 'video' | 'audio' | 'buttons' | 'list' | 'contact' | 'location' | 'sticker'
    title: string
    description: string
    category: 'basic' | 'interactive'
}

export interface MessageBlocksProps {
    onBlockSelect?: (type: string) => void
}

const basicElements: BlockType[] = [
    { type: 'text', title: 'Text', description: 'Simple text with optional link preview', category: 'basic' },
    { type: 'image', title: 'Image', description: 'JPEG/PNG with optional caption (max 5MB)', category: 'basic' },
    { type: 'document', title: 'File', description: 'PDF, DOC, XLS with caption (max 100MB)', category: 'basic' },
    { type: 'video', title: 'Video', description: 'MP4 with caption (max 16MB)', category: 'basic' },
    { type: 'audio', title: 'Audio', description: 'AAC/MP4/OGG voice (max 16MB, NO caption)', category: 'basic' }
]

const interactiveElements: BlockType[] = [
    { type: 'buttons', title: 'Buttons', description: 'Up to 3 reply buttons with header', category: 'interactive' },
    { type: 'list', title: 'List Menu', description: 'Up to 10 options in sections', category: 'interactive' },
    { type: 'contact', title: 'Contact', description: 'vCard with name, phone, email', category: 'interactive' },
    { type: 'location', title: 'Location', description: 'GPS coordinates with name', category: 'interactive' },
    { type: 'sticker', title: 'Sticker', description: 'WebP 512x512px (max 500KB)', category: 'interactive' }
]

export default function MessageBlocks({ onBlockSelect }: MessageBlocksProps) {
    return (
        <Card>
            <CardHeader className='pb-4'>
                <div>
                    <h2 className='text-lg font-semibold'>Message Blocks</h2>
                    <p className='text-sm text-muted-foreground'>Add content block</p>
                </div>
            </CardHeader>

            <CardContent className='space-y-6 pt-0 pb-6'>
                <div className='space-y-2'>
                    <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide'>Basic Elements</p>
                    <div className='space-y-1'>
                        {basicElements.map((element) => (
                            <BlockElement key={element.type} {...element} onSelect={onBlockSelect} />
                        ))}
                    </div>
                </div>

                <div className='space-y-2'>
                    <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide'>Interactive Elements</p>
                    <div className='space-y-1'>
                        {interactiveElements.map((element) => (
                            <BlockElement key={element.type} {...element} onSelect={onBlockSelect} />
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
