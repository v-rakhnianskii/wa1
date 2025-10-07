import BlockElement from '../BlockElement'

export default function BlockElementExample() {
    return (
        <div className='space-y-2 p-4 bg-background'>
            <div className='space-y-2'>
                <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide'>Basic Elements</p>
                <BlockElement
                    type='text'
                    title='Text'
                    description='Add simple text and button'
                    category='basic'
                    onSelect={(type) => console.log('Selected:', type)}
                />
                <BlockElement
                    type='image'
                    title='Image'
                    description='Boost engagement with visuals'
                    category='basic'
                    onSelect={(type) => console.log('Selected:', type)}
                />
                <BlockElement
                    type='document'
                    title='File'
                    description='Add files to this message'
                    category='basic'
                    onSelect={(type) => console.log('Selected:', type)}
                />
            </div>

            <div className='space-y-2 pt-4'>
                <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide'>Interactive Elements</p>
                <BlockElement
                    type='buttons'
                    title='Buttons'
                    description='Add interactive buttons'
                    category='interactive'
                    onSelect={(type) => console.log('Selected:', type)}
                />
                <BlockElement
                    type='list'
                    title='List Message'
                    description='Menu with options'
                    category='interactive'
                    onSelect={(type) => console.log('Selected:', type)}
                />
                <BlockElement
                    type='contact'
                    title='Contact'
                    description='Send vCard contacts'
                    category='interactive'
                    onSelect={(type) => console.log('Selected:', type)}
                />
            </div>
        </div>
    )
}
