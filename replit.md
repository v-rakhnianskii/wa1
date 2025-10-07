# WhatsApp Message Builder

## Overview

A sophisticated drag-and-drop WhatsApp message builder application designed for creating and managing multi-step conversational flows. This tool enables users to construct interactive WhatsApp messages with various content types including text, media, buttons, lists, and forms. The application features a visual interface inspired by ManyChat's builder, optimized for productivity with real-time preview capabilities and a comprehensive message management system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, utilizing modern component patterns and hooks for state management. The application uses a modular architecture with four main panels:

1. **Message List Panel** - Manages the sequence of messages in a flow
2. **Message Blocks Panel** - Provides a library of content elements 
3. **Message Builder Panel** - Main editing interface for message construction
4. **iPhone Preview Panel** - Real-time preview of messages in a mobile interface

The UI framework leverages Radix UI primitives with shadcn/ui components for consistency and accessibility. Drag-and-drop functionality is implemented using @dnd-kit for intuitive message and block reordering.

### State Management
React Query (@tanstack/react-query) handles server state management and caching. Local component state is managed through React hooks, with complex interactions coordinated via custom hooks and context providers.

### Styling System
Tailwind CSS provides utility-first styling with a custom design system based on CSS variables for theme support. The color palette includes:
- Primary: Flowise blue (#3B81F6) 
- Secondary: WhatsApp green (#25D366)
- Neutral backgrounds and borders for interface elements

### Component Architecture
The application follows a component-first approach with:
- **Layout Components**: Handle overall page structure and panel organization
- **Feature Components**: Manage specific functionality like message editing and preview
- **UI Components**: Reusable interface elements from shadcn/ui library
- **Example Components**: Development and testing components for isolated feature testing

### Drag and Drop System
Implemented using @dnd-kit with sortable contexts for:
- Reordering messages in the message list
- Arranging content blocks within messages
- Moving elements between different containers

### Theme Management
Supports light and dark modes with automatic system preference detection. Theme state is persisted in localStorage and applied via CSS class manipulation on the document element.

## External Dependencies

### UI and Component Libraries
- **Radix UI**: Headless UI primitives for accessibility and behavior
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **@dnd-kit**: Modern drag-and-drop toolkit for React

### Backend Infrastructure
- **Express.js**: Node.js web framework for API routes
- **TypeORM**: Object-Relational Mapping for PostgreSQL with decorator-based entities
- **Neon Database**: Serverless PostgreSQL database provider
- **TypeScript**: Static typing throughout the stack

### Development Tools
- **Vite**: Fast build tool and development server
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **Replit**: Development environment with custom plugins

### Build and Development
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment
- **tsx**: TypeScript execution for Node.js development server

### Form and Validation
- **React Hook Form**: Form state management and validation
- **@hookform/resolvers**: Validation resolvers for form schemas
- **Zod**: TypeScript-first schema validation

### Utility Libraries
- **clsx & tailwind-merge**: Conditional CSS class management
- **class-variance-authority**: Component variant management
- **nanoid**: Unique ID generation for message and block identifiers