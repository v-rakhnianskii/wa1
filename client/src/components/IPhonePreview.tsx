import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Wifi, Battery, Signal } from 'lucide-react'

export interface WhatsAppMessage {
    id: string
    type: 'text' | 'image' | 'button'
    content: string
    buttons?: string[]
    isBot: boolean
    timestamp?: string
}

export interface IPhonePreviewProps {
    messages?: WhatsAppMessage[]
    botName?: string
    botAvatar?: string
    onSendTest?: (message: string) => void
}

export default function IPhonePreview({ messages = [], botName = 'Arriwa ai', botAvatar = '🙃', onSendTest }: IPhonePreviewProps) {
    const [testMessage, setTestMessage] = useState('')

    const handleSendTest = () => {
        if (testMessage.trim()) {
            onSendTest?.(testMessage)
            console.log('Test message sent:', testMessage)
            setTestMessage('')
        }
    }

    const defaultMessages: WhatsAppMessage[] = [
        {
            id: 'bot-1',
            type: 'text',
            content: 'Привет! Я бот Arriwa.\nНажмите на кнопку ниже, чтобы начать.',
            buttons: ['New Button #1'],
            isBot: true,
            timestamp: '14:23'
        }
    ]

    const displayMessages = messages.length > 0 ? messages : defaultMessages

    return (
        <div className='h-full flex items-center justify-center'>
            {/* iPhone Frame */}
            <div className='w-[280px] h-[590px] bg-black rounded-[45px] p-2 shadow-2xl mx-auto relative'>
                    {/* iPhone Screen */}
                    <div className='w-full h-full bg-black rounded-[37px] overflow-hidden relative'>
                        {/* Status Bar */}
                        <div className='absolute top-0 left-0 w-full z-20 px-6 pt-3 pb-2 flex justify-between items-center text-white text-xs bg-gradient-to-b from-black/20 to-transparent'>
                            <span className='font-semibold'>3:07</span>
                            <div className='w-32 h-6 bg-black rounded-full'></div>
                            <div className='flex items-center space-x-1'>
                                <Signal className='w-3 h-3 fill-current' />
                                <Wifi className='w-3 h-3 fill-current' />
                                <div className='flex items-center'>
                                    <Battery className='w-4 h-3 fill-current' />
                                    <span className='text-xs ml-1'>87%</span>
                                </div>
                            </div>
                        </div>

                        {/* Chat Interface - Dark Pattern Background */}
                        <div className='h-full bg-black bg-opacity-95 flex flex-col pt-10 relative'>
                            {/* Dark Pattern Background */}
                            <div className='absolute inset-0 opacity-20'>
                                <div
                                    className='h-full w-full'
                                    style={{
                                        backgroundImage: `url('data:image/svg+xml;charset=UTF-8,%3csvg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg"%3e%3cpath d="M30 15C37.7 15 44 21.3 44 29s-6.3 14-14 14-14-6.3-14-14 6.3-14 14-14zm0 2c-6.6 0-12 5.4-12 12s5.4 12 12 12 12-5.4 12-12-5.4-12-12-12z" fill="%23333"%3e%3c/path%3e%3ccircle cx="23" cy="23" r="2" fill="%23333"%3e%3c/circle%3e%3ccircle cx="37" cy="23" r="2" fill="%23333"%3e%3c/circle%3e%3cpath d="M25 33c0-3 2.2-5 5-5s5 2 5 5" stroke="%23333" stroke-width="2" fill="none"%3e%3c/path%3e%3c/svg%3e')`,
                                        backgroundSize: '40px 40px'
                                    }}
                                ></div>
                            </div>

                            {/* Header */}
                            <div className='bg-black bg-opacity-60 backdrop-blur-sm p-4 flex items-center relative z-10'>
                                <ArrowLeft className='w-5 h-5 text-white mr-3' />
                                <div className='w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-lg mr-3'>
                                    {botAvatar}
                                </div>
                                <div className='text-white'>
                                    <p className='font-medium text-base'>{botName}</p>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <div className='flex-1 overflow-y-auto p-4 space-y-4 relative z-10'>
                                {displayMessages.map((message) => (
                                    <div key={message.id} className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                                        <div
                                            className={`max-w-[200px] rounded-2xl px-4 py-3 shadow-lg relative ${
                                                message.isBot
                                                    ? 'bg-gray-100 text-gray-800 rounded-bl-none'
                                                    : 'bg-blue-500 text-white rounded-br-none'
                                            }`}
                                        >
                                            <p className='text-sm leading-relaxed whitespace-pre-wrap'>{message.content}</p>
                                            {message.buttons && message.buttons.length > 0 && (
                                                <div className='mt-3 space-y-1.5'>
                                                    {message.buttons.map((button, index) => (
                                                        <div
                                                            key={index}
                                                            className='w-full text-center py-2 px-3 bg-blue-600 text-white rounded-lg text-xs font-medium cursor-pointer hover:bg-blue-700 transition-colors'
                                                            onClick={() => console.log('Button clicked:', button)}
                                                            data-testid={`preview-button-${index}`}
                                                        >
                                                            {button}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            <div
                                                className={`flex items-center justify-end mt-1 text-xs text-gray-500 ${
                                                    message.isBot ? 'text-gray-500' : 'text-gray-600'
                                                }`}
                                            >
                                                <span>{message.timestamp || '14:23'}</span>
                                                {!message.isBot && (
                                                    <div className='ml-1 flex'>
                                                        <div className='w-3 h-2 text-gray-400'>✓✓</div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Input Area */}
                            <div className='bg-black bg-opacity-60 backdrop-blur-sm p-4 relative z-10'>
                                <div className='flex-1 bg-gray-700 bg-opacity-80 rounded-full px-4 py-3 flex items-center'>
                                    <Input
                                        value={testMessage}
                                        onChange={(e) => setTestMessage(e.target.value)}
                                        placeholder='Message...'
                                        className='flex-1 border-none bg-transparent text-white placeholder-gray-300 text-sm p-0 focus-visible:ring-0 focus-visible:ring-offset-0'
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendTest()}
                                        data-testid='input-test-message'
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
        </div>
    )
}
