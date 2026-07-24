# Ebook Reading Platform Specification

## Overview
A premium Ebook Reading Platform designed for seamless reading experiences, chapter access controls, reading progress tracking, bookmarks, and comprehensive admin book management.

## Core Features
- **Guest Access**: Browse catalog, view book details, read free chapters without logging in.
- **Access Control**: Premium chapters locked behind user authentication/subscription.
- **Authentication**: JWT-based user registration, login, profile management.
- **Reader Experience**: Clean typography, adjustable font size, light/dark reading themes, reading progress auto-save, bookmarking, and "Continue Reading" shortcuts.
- **Admin Panel**: Manage books, authors, categories, chapters (content, order, free/premium status), and user roles.

## Tech Stack Requirements
### Frontend
- React
- Vite
- Tailwind CSS
- React Router (v6+)
- TanStack Query (React Query v5)

### Backend
- FastAPI (Python 3.10+)
- SQLAlchemy (2.0+ ORM)
- Alembic (Database migrations)
- SQLite (PostgreSQL ready with clean connection string abstraction)
- JWT Authentication (PyJWT / Passlib / Argon2 / bcrypt)

### Strictly Excluded
- Canvas API / CAD / PDF rendering engines / Spatial Pin Annotations / Drawing versioning.
