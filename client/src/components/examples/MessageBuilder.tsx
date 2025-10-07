import MessageBuilder from '../MessageBuilder'

export default function MessageBuilderExample() {
    const mockBlocks = [
        {
            id: 'block-1',
            type: 'image',
            content: { url: 'https://example.com/image.jpg' },
            order: 2
        },
        {
            id: 'block-2',
            type: 'buttons',
            content: { buttons: ['Yes', 'No', 'Maybe'] },
            order: 3
        }
    ]

    return (
        <div className='h-[600px] w-96'>
            <MessageBuilder
                messageId='msg-1'
                messageName='Welcome Message'
                blocks={mockBlocks}
                onMessageNameChange={(name) => console.log('Message name changed:', name)}
                onBlockAdd={(type) => console.log('Add block:', type)}
                onBlockUpdate={(id, content) => console.log('Update block:', id, content)}
                onBlockDelete={(id) => console.log('Delete block:', id)}
            />
        </div>
    )
}
