# Constitution - Hackathon II: Todo Spec-Driven Development

## Vision
To evolve a simple console Todo application into a robust, cloud-native AI chatbot using Spec-Driven Development (SDD) methodologies.

## Core Principles
- **Spec-Driven Development (SDD)**: All code should be generated or influenced by formal specifications.
- **Modularity**: Separation of concerns between frontend, backend, and documentation.
- **Scalability**: Designed for multi-user support and cloud-native deployment.

## Technology Stack
### Phase I: Console App (Current Focus)
- **Language**: Python
- **Storage**: In-memory (as per spec)
- **Development Tool**: Spec-KitPlus / Claude Code methodology

### Phase II: Full-Stack Web Application
- **Frontend**: Next.js (React)
- **Backend**: FastAPI (Python)
- **Database**: Neon Serverless PostgreSQL
- **ORM**: SQLModel
- **Authentication**: Better Auth with JWT tokens
- **Deployment**: Vercel (Frontend), Hugging Face/Render (Backend)

## Project Structure
- `/console`: Python console application (Phase I)
- `/frontend`: Next.js application (Phase II)
- `/backend`: FastAPI application (Phase II)
- `/docs/specs`: Markdown specifications for features and components
- `/docs/architecture`: Architectural diagrams and documents
- `Constitution.md`: This document
