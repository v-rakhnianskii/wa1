import { useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Undo2, Redo2, Save, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'unsaved'

export interface StatusBarProps {
    // Undo/Redo state
    canUndo?: boolean
    canRedo?: boolean
    onUndo?: () => void
    onRedo?: () => void

    // Save state
    saveStatus?: SaveStatus
    lastSavedTime?: Date | null
    onSave?: () => void

    // Error handling
    saveError?: string | null
}

export default function StatusBar({
    canUndo = false,
    canRedo = false,
    onUndo,
    onRedo,
    saveStatus = 'idle',
    lastSavedTime = null,
    onSave,
    saveError = null
}: StatusBarProps) {
    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyboard = (event: KeyboardEvent) => {
            // Ctrl+Z for undo
            if (event.ctrlKey && event.key === 'z' && !event.shiftKey) {
                event.preventDefault()
                if (canUndo && onUndo) {
                    onUndo()
                }
            }

            // Ctrl+Shift+Z for redo
            if (event.ctrlKey && event.shiftKey && event.key === 'Z') {
                event.preventDefault()
                if (canRedo && onRedo) {
                    onRedo()
                }
            }

            // Ctrl+S for save
            if (event.ctrlKey && event.key === 's') {
                event.preventDefault()
                if (onSave) {
                    onSave()
                }
            }
        }

        document.addEventListener('keydown', handleKeyboard)
        return () => document.removeEventListener('keydown', handleKeyboard)
    }, [canUndo, canRedo, onUndo, onRedo, onSave])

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

    return (
        <Card className='border-b border-t-0 border-l-0 border-r-0 rounded-none bg-background/95 backdrop-blur-sm'>
            <div className='flex items-center justify-between px-4 py-2'>
                {/* Left: Action buttons */}
                <div className='flex items-center gap-1'>
                    <Button
                        size='sm'
                        variant='ghost'
                        disabled={!canUndo}
                        onClick={onUndo}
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
                        disabled={!canRedo}
                        onClick={onRedo}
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
                        onClick={onSave}
                        title='Save (Ctrl+S)'
                        data-testid='button-save'
                        className='h-8 px-3'
                    >
                        <Save className='h-4 w-4 mr-1' />
                        Save
                    </Button>
                </div>

                {/* Right: Status indicator */}
                <div className='flex items-center gap-3'>
                    {saveError && (
                        <span className='text-xs text-destructive' data-testid='status-error-message' title={saveError}>
                            {saveError.length > 50 ? `${saveError.substring(0, 50)}...` : saveError}
                        </span>
                    )}

                    <div data-testid='status-indicator'>{renderStatusIndicator()}</div>
                </div>
            </div>
        </Card>
    )
}
