# WhatsApp Message Builder Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from ManyChat's visual builder interface and Flowise's existing design system, creating a professional drag-and-drop experience optimized for productivity and visual clarity.

## Core Design Elements

### A. Color Palette
**Light Mode:**
- Primary: `210 79% 46%` (Flowise blue #3B81F6)
- Secondary: `142 71% 45%` (WhatsApp green #25D366)
- Background: `0 0% 98%` (Light gray #FAFAFA)
- Surface: `0 0% 100%` (Pure white)
- Border: `220 13% 91%` (Light border #E5E7EB)
- Text Primary: `220 9% 20%` (Dark gray #303235)
- Text Secondary: `220 9% 46%` (Medium gray #6B7280)

**Dark Mode:**
- Primary: `210 79% 56%` (Lighter blue for contrast)
- Secondary: `142 71% 55%` (Lighter green for contrast)
- Background: `220 13% 7%` (Dark background #111827)
- Surface: `220 13% 11%` (Card background #1F2937)
- Border: `220 13% 18%` (Dark border #374151)
- Text Primary: `0 0% 98%` (Light text #FAFAFA)
- Text Secondary: `220 9% 66%` (Light gray #9CA3AF)

### B. Typography
- **Primary Font**: Inter via Google Fonts CDN
- **Headings**: Font weight 600, sizes from text-lg to text-2xl
- **Body Text**: Font weight 400, text-sm to text-base
- **Captions**: Font weight 500, text-xs with secondary color

### C. Layout System
**Tailwind Spacing Units**: Consistent use of 2, 4, 6, 8, 12, 16 for margins, padding, and gaps
- Small spacing: `p-2`, `m-2`, `gap-2`
- Medium spacing: `p-4`, `m-4`, `gap-4` 
- Large spacing: `p-8`, `m-8`, `gap-8`

**Panel Proportions**: 
- Message List: 22% width
- Message Blocks: 18% width  
- Message Builder: 35% width
- iPhone Preview: 25% width

### D. Component Library

**Panel Containers:**
- Rounded corners: `rounded-lg`
- Shadow: `shadow-sm` with subtle elevation
- Background: Surface color with subtle border
- Header with title and actions bar

**Message Cards:**
- Compact design with rounded-md corners
- Active state: Primary color left border (4px width)
- Hover: Subtle background color shift
- 6-character unique code display in monospace font

**Block Elements:**
- Icon + label layout in grid format
- Grayscale icons with primary color on hover
- Clean, minimal design with consistent 40px height
- Grouped by functionality with subtle section dividers

**Drag & Drop Indicators:**
- Drop zones: Dashed border with primary color + low opacity background
- Dragging element: 0.7 opacity with subtle scale transform
- Invalid drop zones: Red border with error background
- Smooth 200ms transitions for all state changes

**iPhone Preview Frame:**
- Accurate iPhone 16 dimensions and styling
- WhatsApp header with authentic colors and typography
- Message bubbles with proper spacing and corner radius
- Scroll behavior matching native WhatsApp

### E. Interaction Design

**Drag & Drop Behaviors:**
- Visual feedback: Scale up slightly on drag start
- Ghost element follows cursor with reduced opacity
- Clear drop zone highlighting with animated borders
- Constrained dragging areas with visual boundaries

**Button States:**
- Primary buttons: Solid fill with white text
- Secondary buttons: Outline style with primary border
- Icon buttons: Subtle hover background with rounded corners
- Disabled state: Reduced opacity with cursor-not-allowed

**Form Elements:**
- Input fields with subtle borders and focus rings
- Consistent padding and border radius
- Error states with red border and helper text
- Success states with green accent indicators

## Layout Specifications

**Four-Panel Layout:**
- Fixed header with Flowise branding consistency
- Vertical panel arrangement with resize handles
- Minimum panel widths to prevent content overflow
- Responsive behavior for different screen sizes (minimum 1200px width)

**Message Builder Canvas:**
- Clean workspace with subtle grid background
- Drag drop zones with clear visual hierarchy
- Property panels slide in from right when elements selected
- Toolbar with common actions (copy, delete, duplicate)

**iPhone Preview Integration:**
- Fixed aspect ratio container with device frame
- Real-time message rendering with WhatsApp styling
- Smooth scroll behavior with momentum
- Test message controls for preview functionality

## Accessibility Considerations
- High contrast ratios for text readability
- Keyboard navigation support for all interactive elements
- Screen reader friendly drag and drop interactions
- Focus indicators for all actionable components
- Consistent dark mode implementation across all panels and form inputs

## Visual Polish
- Subtle animations limited to drag/drop and state transitions only
- Consistent icon library (Heroicons) throughout interface
- Professional spacing and alignment following 8px grid system
- Minimal color palette focusing on functionality over decoration