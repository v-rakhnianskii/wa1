import IPhonePreview from '../IPhonePreview'

export default function IPhonePreviewExample() {
    const mockMessages = [
        {
            id: 'bot-1',
            type: 'text' as const,
            content: 'Привет! Я бот Arriwa.\nНажмите на кнопку ниже, чтобы начать.',
            buttons: ['New Button #1', 'Contact Support'],
            isBot: true,
            timestamp: '14:23'
        },
        {
            id: 'user-1',
            type: 'text' as const,
            content: 'Hello! I need help with my order.',
            isBot: false,
            timestamp: '14:25'
        }
    ]

    return (
        <div className='h-[700px] w-80'>
            <IPhonePreview
                messages={mockMessages}
                botName='Arriwa ai'
                botAvatar='/api/placeholder/40/40'
                onSendTest={(message) => console.log('Test message sent:', message)}
            />
        </div>
    )
}
