# replit.md

## Overview

This is a full-stack web application for AI-powered meeting transcript summarization. Users can upload meeting transcripts (txt, pdf, docx files) or paste text directly, provide custom summarization instructions, and generate AI summaries using OpenAI's GPT-4o model. The application allows users to edit generated summaries and share them via email. The system focuses on functionality over design with a clean, minimalistic interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **File Processing**: Multer for multipart file uploads with memory storage
- **Session Management**: Express sessions with PostgreSQL store (connect-pg-simple)
- **Development**: tsx for TypeScript execution and hot reloading

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless driver (@neondatabase/serverless)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Tables**: 
  - Users (authentication)
  - Summaries (transcript data, prompts, generated content, metadata)
  - Email logs (tracking sent summaries)
- **Storage Strategy**: In-memory storage class for development with interface for easy database swapping

### Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not fully implemented
- **Session Storage**: PostgreSQL-backed sessions configured
- **User Management**: Username/password based system with hashed passwords

### File Processing Pipeline
- **Upload Handling**: Multer with 10MB file size limit
- **Supported Formats**: .txt, .pdf, .docx files
- **Text Extraction**: Basic text extraction (production would use pdf-parse, mammoth for proper parsing)
- **Validation**: File type, size, and content validation before processing

### AI Integration
- **Provider**: OpenAI API with GPT-4o model
- **Summary Generation**: Custom prompts with predefined templates (action items, executive summary, detailed)
- **Processing**: Word count tracking, generation time measurement, compression ratio calculation
- **Error Handling**: Comprehensive error handling for API failures and rate limiting

## External Dependencies

### AI Services
- **OpenAI API**: GPT-4o model for text summarization with configurable temperature and token limits

### Database Services
- **Neon**: Serverless PostgreSQL database with connection pooling
- **PostgreSQL**: Primary data storage with Drizzle ORM abstraction layer

### Email Services
- **Nodemailer**: SMTP email delivery with support for major providers (Gmail, etc.)
- **Configuration**: Environment-based email service configuration (EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS)

### Cloud Storage
- **File Storage**: Currently in-memory via Multer, designed for easy extension to cloud storage (S3, etc.)

### Development Tools
- **Vite**: Frontend build tool with React plugin and development server
- **Replit Integration**: Cartographer plugin and runtime error overlay for Replit environment
- **TypeScript**: Full-stack type safety with shared schema definitions

### UI Dependencies
- **Radix UI**: Accessible component primitives for complex UI components
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: Carousel functionality for potential UI enhancements
- **Class Variance Authority**: Utility for component variant styling
- **date-fns**: Date manipulation and formatting utilities