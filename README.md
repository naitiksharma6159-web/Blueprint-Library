<div align="center">

# 📚 BLUEPRINT LIBRARY

### *A High-Performance, Next-Generation Ebook Reading Platform*

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688.svg?style=for-the-badge&logo=FastAPI&logoColor=white)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB.svg?style=for-the-badge&logo=React&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF.svg?style=for-the-badge&logo=Vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC.svg?style=for-the-badge&logo=Tailwind-CSS&logoColor=white)](https://tailwindcss.com)
[![SQLAlchemy 2.0](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00.svg?style=for-the-badge&logo=SQLAlchemy&logoColor=white)](https://www.sqlalchemy.org)
[![Docker](https://img.shields.io/badge/Docker-Supported-2496ED.svg?style=for-the-badge&logo=Docker&logoColor=white)](https://www.docker.com)
[![CI Pipeline](https://img.shields.io/badge/CI-GitHub_Actions-2088FF.svg?style=for-the-badge&logo=GitHub-Actions&logoColor=white)](https://github.com/features/actions)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

<p align="center">
  <a href="#-key-features">Key Features</a> •
  <a href="#-architecture--system-design">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-api-reference">API Docs</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-deployment-guide">Deployment</a> •
  <a href="docs/portfolio.md">Portfolio Kit</a>
</p>

---

</div>

## 📌 Project Overview

**Blueprint Library** is a full-stack, enterprise-grade digital publishing and ebook reading platform engineered for high-leverage reading experiences. Built using **FastAPI (Python)** and **React 19 (Vite)**, the platform seamlessly integrates **JWT-based authentication**, **granular free/premium chapter access controls**, **cross-device scroll position synchronization**, **customizable reader typography controls**, **personal bookmarks**, and a comprehensive **Admin CMS control panel**.

Whether accessed by casual guests sampling introductory chapters or authenticated premium readers tracking their skill progression, Blueprint Library delivers a fast, responsive, and aesthetically stunning user experience.

---

## ✨ Key Features

### 📖 **Distraction-Free Reader Experience**
- **Custom Reader Typography**: Instant switching between **Sans-Serif**, **Serif** (classic book layout), and **Monospace** (code/technical layout) font families.
- **Dynamic Font Resizing**: Adjust reader font size on-the-fly from `14px` to `28px`.
- **Reading Width Controls**: Toggle reading column width between `Narrow` (`max-w-2xl`), `Standard` (`max-w-3xl`), and `Wide` (`max-w-5xl`).
- **Tri-Theme Engine**: Switch between Dark Mode, Light Mode, and Warm Sepia reading modes.
- **Sticky Progress Bar**: Real-time reading completion percentage indicator calculated dynamically on scroll.

### 🔒 **Access Control & Paywall Engine**
- **Guest Access**: Browse the entire catalog and read introductory chapters without creating an account.
- **Premium Paywall**: Non-free chapters automatically display a high-conversion locked overlay for guests, requiring authentication to unlock.
- **Role-Based Authorization**: Differentiates between standard `READER` accounts and elevated `ADMIN` accounts.

### ⚡ **Sync & Personalization**
- **Auto-Sync Reading Progress**: Debounced background tracking auto-saves scroll position down to the percentage point across sessions.
- **Continue Reading Dashboard**: Resume active reading progress with a single click across all books.
- **Personal Bookmarks & Notes**: Save chapter highlights, formulas, and notes for quick retrieval.

### 🛡️ **Admin Content Management System (CMS)**
- **Categories CRUD**: Create, edit, and categorize books by topics and slugs.
- **Book Publishing**: Manage book metadata, cover images, published status, and featured edition tags.
- **Chapter Editor**: Rich text/markdown chapter creation, sequence ordering, and free vs. premium toggles.

---

## 🖼️ Application Screenshots & Interface

<div align="center">

| 📚 Browse Catalog | 📖 Interactive Reader |
| :---: | :---: |
| ![Catalog Preview](https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&auto=format&fit=crop&q=60) | ![Reader Preview](https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=60) |

| 🔒 Premium Paywall Overlay | ⚙️ Admin CMS Control Panel |
| :---: | :---: |
| ![Paywall Preview](https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&auto=format&fit=crop&q=60) | ![Admin Preview](https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60) |

</div>

---

## 🏗️ Architecture & System Design

```mermaid
graph TD
    subgraph Client ["Client Layer (Browser)"]
        ReactApp["React 19 SPA (Vite)"]
        Router["React Router v6"]
        Context["Context API (Auth, Theme, Toast)"]
    end

    subgraph API ["Application Server (FastAPI)"]
        CORS["CORS Middleware"]
        AuthMiddleware["JWT Bearer Authentication"]
        
        subgraph Endpoints ["API v1 Routers"]
            AuthRouter["/auth"]
            BooksRouter["/books"]
            ChaptersRouter["/chapters"]
            ProgressRouter["/progress"]
            BookmarkRouter["/bookmarks"]
            AdminRouter["/admin"]
        end
    end

    subgraph Data ["Data Layer"]
        ORM["SQLAlchemy 2.0 ORM"]
        Alembic["Alembic Migrations"]
        DB[(SQLite / PostgreSQL)]
    end

    ReactApp --> Router
    Router --> Context
    Context --> CORS
    CORS --> AuthMiddleware
    AuthMiddleware --> Endpoints
    Endpoints --> ORM
    ORM --> DB
    Alembic --> DB
```

> 💡 *For all 7 interactive system diagrams (including Authentication Sequence, ER Diagram, Request Lifecycle, and Deployment Topology), see [architecture.md](file:///C:/Users/naiti/OneDrive/T%C3%A0i%20li%E1%BB%87u/blueprint-library/docs/architecture.md).*

---

## 🛠️ Tech Stack

### **Backend**
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11+)
- **ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) with Mapped type hints
- **Database**: SQLite (Development) / PostgreSQL (Production)
- **Migrations**: [Alembic](https://alembic.sqlalchemy.org/)
- **Authentication**: JWT (`pyjwt`) & Password Hashing (`bcrypt`)
- **Server**: Uvicorn / Gunicorn

### **Frontend**
- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4.0](https://tailwindcss.com/) with custom glassmorphism utilities
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: React Context API (`AuthContext`, `ThemeContext`, `ToastContext`)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **HTTP Client**: Centralized [Axios](https://axios-http.com/) client with token interceptors

### **DevOps & Infrastructure**
- **Containerization**: Docker Multi-stage builds & Docker Compose
- **Web Server**: Nginx Alpine with Gzip compression & SPA fallback
- **CI/CD**: GitHub Actions pipeline
- **Deployment Targets**: Render (Backend & Managed PostgreSQL), Vercel (Frontend)

---

## 📁 Repository Folder Structure

```
blueprint-library/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions Automated CI Pipeline
├── backend/
│   ├── alembic/                 # Alembic Database Migration Scripts
│   ├── app/
│   │   ├── api/                 # Endpoint Routers (auth, books, admin, etc.)
│   │   ├── core/                # Config, Security & JWT Helpers
│   │   ├── db/                  # SQLAlchemy Session & Base Model
│   │   ├── models/              # ORM Models (User, Book, Chapter, etc.)
│   │   └── schemas/             # Pydantic Request/Response Schemas
│   ├── Dockerfile               # Backend Production Dockerfile
│   ├── requirements.txt         # Python Package Manifest
│   ├── seed.py                  # Database Seeding Script
│   └── test_api.py              # Automated API Test Suite
├── frontend/
│   ├── src/
│   │   ├── api/                 # Centralized Axios API Services
│   │   ├── components/          # Reusable UI & Reader Components
│   │   ├── context/             # Auth, Theme & Toast Context Providers
│   │   ├── hooks/               # Custom React Hooks
│   │   ├── pages/               # Public, User & Admin Pages (14 pages)
│   │   ├── App.jsx              # Routing & Code-Split Suspense
│   │   └── index.css            # Tailwind & Glassmorphism Tokens
│   ├── Dockerfile               # Multi-Stage Frontend Dockerfile
│   ├── nginx.conf               # Nginx Production Server Config
│   ├── vercel.json              # Vercel Deployment Rewrites
│   └── vite.config.js           # Vite & Tailwind Configuration
├── docker-compose.yml           # Multi-Container Orchestration Spec
├── render.yaml                  # Render IaC Blueprint Spec
└── README.md
```

---

## 📡 API Overview

Below is a summary of the 26 production endpoints available under `/api/v1`:

| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register new user account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user & get JWT token |
| `GET` | `/api/v1/auth/me` | Bearer Token | Retrieve current user profile |
| `GET` | `/api/v1/categories` | Public | List all categories |
| `GET` | `/api/v1/books` | Public / Admin | List published books with search & category filters |
| `GET` | `/api/v1/books/{id_or_slug}` | Public / Admin | Get detailed book info & Table of Contents |
| `GET` | `/api/v1/books/{book_id}/chapters/{num}` | Free: Public<br>Premium: Token | Read chapter with prev/next navigation |
| `POST` | `/api/v1/progress` | Bearer Token | Auto-save reading scroll position & completion |
| `GET` | `/api/v1/progress/continue` | Bearer Token | Get user's active reading progress list |
| `GET` | `/api/v1/progress/book/{book_id}` | Bearer Token | Get reading percentage & progress summary |
| `POST` | `/api/v1/bookmarks` | Bearer Token | Create or update chapter bookmark |
| `GET` | `/api/v1/bookmarks` | Bearer Token | List user bookmarks |
| `DELETE` | `/api/v1/bookmarks/{id}` | Bearer Token | Delete a bookmark |
| `POST` | `/api/v1/admin/books` | Admin Role | Create a new book |
| `PUT` | `/api/v1/admin/books/{id}` | Admin Role | Update book metadata |
| `POST` | `/api/v1/admin/books/{id}/chapters` | Admin Role | Add chapter to book |
| `PUT` | `/api/v1/admin/chapters/{id}` | Admin Role | Update chapter content & free/premium state |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v20.0.0` or higher
- **Python**: `3.11` or higher
- **Docker & Docker Compose**: (Optional, for containerized run)

### 1. One-Command Setup with Docker Compose (Recommended)
```bash
# Clone repository
git clone https://github.com/your-username/blueprint-library.git
cd blueprint-library

# Copy environment variables
cp .env.example .env

# Build and start all services (PostgreSQL + FastAPI + Nginx Frontend)
docker-compose up --build
```
Access the application at:
- **Frontend App**: `http://localhost`
- **Backend API**: `http://localhost:8000`
- **Swagger Documentation**: `http://localhost:8000/docs`

---

### 2. Manual Development Setup

#### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies & seed database
pip install -r requirements.txt
python seed.py

# Verify API layer tests
python test_api.py

# Launch development server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

---

## 🔑 Default Seed Credentials

After executing `python backend/seed.py`:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `admin123` | Full CMS controls, book/chapter CRUD, view drafts |
| **Reader** | `user@example.com` | `user123` | Read premium chapters, save bookmarks, sync progress |

---

## 🌐 Production Deployment Guide

### Deploying Backend to Render
1. Create a new **Web Service** on [Render](https://render.com) pointing to your repository.
2. Set Environment to `Python`.
3. Set **Build Command**: `pip install -r backend/requirements.txt && python backend/seed.py`
4. Set **Start Command**: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Attach a managed **PostgreSQL Database** instance and set `DATABASE_URL`.
6. Set `SECRET_KEY` and `BACKEND_CORS_ORIGINS` (e.g. `https://your-app.vercel.app`).

### Deploying Frontend to Vercel
1. Import your GitHub repository to [Vercel](https://vercel.com).
2. Set Root Directory to `frontend`.
3. Set Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com/api/v1`
4. Deploy! Vercel automatically processes `frontend/vercel.json` for SPA routing.

---

## 🗺️ Future Roadmap

- [ ] **EPUB & PDF Import Engine**: Parse uploaded `.epub` files into structured chapters automatically.
- [ ] **Highlights & Inline Annotations**: Highlight specific paragraph text and attach personal notes.
- [ ] **AI Reading Assistant**: Integrated LLM chat sidecar for summarizing chapters and asking context questions.
- [ ] **Stripe Subscription Integration**: Automated tier-based subscription billing for premium access.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-username/blueprint-library/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">

**Built with ❤️ for readers & developers worldwide.**

</div>
