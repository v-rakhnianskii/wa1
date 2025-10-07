import ThemeToggle from '../ThemeToggle'

export default function ThemeToggleExample() {
    return (
        <div className='p-8 bg-background'>
            <div className='flex items-center justify-between max-w-sm'>
                <h3 className='text-lg font-semibold'>Theme Toggle</h3>
                <ThemeToggle />
            </div>
            <p className='text-sm text-muted-foreground mt-2'>Toggle between light and dark themes</p>
        </div>
    )
}
