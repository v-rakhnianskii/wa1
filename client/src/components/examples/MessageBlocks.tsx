import MessageBlocks from '../MessageBlocks'

export default function MessageBlocksExample() {
    return (
        <div className='h-[600px] w-72'>
            <MessageBlocks onBlockSelect={(type) => console.log('Selected block type:', type)} />
        </div>
    )
}
