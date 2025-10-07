import { Card } from '@/components/ui/card'
import { Type, Image, FileText, Video, Mic, MousePointer, List, User, MapPin, Sticker } from 'lucide-react'

export interface BlockElementProps {
    type: 'text' | 'image' | 'document' | 'video' | 'audio' | 'buttons' | 'list' | 'contact' | 'location' | 'sticker'
    title: string
    description: string
    category: 'basic' | 'interactive'
    onSelect?: (type: string) => void
}

const iconMap = {
    text: Type,
    image: Image,
    document: FileText,
    video: Video,
    audio: Mic,
    buttons: MousePointer,
    list: List,
    contact: User,
    location: MapPin,
    sticker: Sticker
}

export default function BlockElement({ type, title, description, category, onSelect }: BlockElementProps) {
    const Icon = iconMap[type]

    const handleSelect = () => {
        onSelect?.(type)
        console.log(`Selected block type: ${type}`)
    }

    return (
        <Card
            className='p-3 cursor-pointer hover-elevate transition-all duration-200'
            onClick={handleSelect}
            data-testid={`block-element-${type}`}
        >
            <div className='flex items-start space-x-3'>
                <div className='flex-shrink-0'>
                    <Icon className='h-5 w-5 text-muted-foreground' />
                </div>
                <div className='flex-1 min-w-0'>
                    <h3 className='text-sm font-medium text-foreground truncate'>{title}</h3>
                    <p className='text-xs text-muted-foreground truncate'>{description}</p>
                </div>
            </div>
        </Card>
    )
}
