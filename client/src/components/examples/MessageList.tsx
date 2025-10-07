import MessageList from '../MessageList'

export default function MessageListExample() {
    const mockMessages = [
        {
            id: 'msg-1',
            name: 'Welcome Message',
            blockCount: 3,
            order: 1,
            isDisappearing: false
        },
        {
            id: 'msg-2',
            name: 'Product Information',
            blockCount: 5,
            order: 2,
            isDisappearing: true
        },
        {
            id: 'msg-3',
            name: 'Contact Form',
            blockCount: 2,
            order: 3,
            isDisappearing: false
        }
    ]

    return (
        <div className='h-[600px] w-80'>
            <MessageList
                messages={mockMessages}
                activeMessageId='msg-1'
                onMessageSelect={(id) => console.log('Selected message:', id)}
                onMessageAdd={() => console.log('Add new message')}
                onMessageEdit={(id) => console.log('Edit message:', id)}
                onMessageDelete={(id) => console.log('Delete message:', id)}
                onMessageDuplicate={(id) => console.log('Duplicate message:', id)}
            />
        </div>
    )
}
