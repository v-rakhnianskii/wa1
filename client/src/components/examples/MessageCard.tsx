import MessageCard from '../MessageCard'

export default function MessageCardExample() {
    return (
        <div className='space-y-2 p-4 bg-background'>
            <MessageCard
                id='msg-1'
                name='Welcome Message'
                blockCount={3}
                order={1}
                isActive={true}
                onSelect={(id) => console.log('Selected:', id)}
                onCopy={(code) => console.log('Copied code:', code)}
            />
            <MessageCard
                id='msg-2'
                name='Product Information'
                blockCount={5}
                order={2}
                isDisappearing={true}
                onSelect={(id) => console.log('Selected:', id)}
                onCopy={(code) => console.log('Copied code:', code)}
            />
            <MessageCard
                id='msg-3'
                name='Contact Form'
                blockCount={2}
                order={3}
                onSelect={(id) => console.log('Selected:', id)}
                onCopy={(code) => console.log('Copied code:', code)}
            />
        </div>
    )
}
