# 🏗️ Blueprint Library Architecture & System Diagrams

This document contains complete, production-grade Mermaid diagrams detailing the architecture, data models, component hierarchy, authentication lifecycle, and deployment topology of the **Blueprint Library Ebook Reading Platform**.

---

## 1. System Architecture

High-level architectural overview showing the end-to-end integration between the React SPA client, Nginx web server, FastAPI application server, and database layer.

```mermaid
graph TD
    subgraph ClientLayer ["Client Layer (User Browser)"]
        Browser["React 19 SPA"]
        LocalStorage["Local Storage (JWT Token & Theme)"]
    end

    subgraph ReverseProxy ["Reverse Proxy / Web Server"]
        Nginx["Nginx Alpine (Port 80)"]
    end

    subgraph ApplicationServer ["Application Server (FastAPI)"]
        FastAPI["FastAPI App (Port 8000)"]
        CORSMiddleware["CORS Middleware"]
        AuthSystem["OAuth2 / JWT Security"]
        APIRouters["API v1 Routers"]
    end

    subgraph DatabaseLayer ["Data Persistence Layer"]
        ORM["SQLAlchemy 2.0 ORM"]
        Alembic["Alembic Migrations"]
        Database[("SQLite / PostgreSQL")]
    end

    Browser -->|HTTP Requests| Nginx
    Nginx -->|Proxy Pass / Static SPA| Browser
    Browser -->|API Calls with Bearer Token| CORSMiddleware
    CORSMiddleware --> AuthSystem
    AuthSystem --> APIRouters
    APIRouters --> ORM
    ORM --> Database
    Alembic --> Database
    Browser <--> LocalStorage
```

---

## 2. Backend Architecture

Layered software architecture of the Python FastAPI backend, illustrating modular separation of concerns between configuration, security, API routing, Pydantic schemas, ORM models, and database sessions.

```mermaid
graph TB
    subgraph Core ["Core Layer"]
        Config["config.py (Settings & Validation)"]
        Security["security.py (bcrypt & PyJWT)"]
    end

    subgraph API ["API Layer (FastAPI Routers)"]
        AuthRouter["auth.py"]
        BooksRouter["books.py"]
        CategoriesRouter["categories.py"]
        ChaptersRouter["chapters.py"]
        ProgressRouter["progress.py"]
        BookmarksRouter["bookmarks.py"]
        AdminRouter["admin.py"]
    end

    subgraph Middleware ["Dependencies & Middleware"]
        Deps["deps.py (get_db, get_current_user, get_admin)"]
    end

    subgraph Schemas ["Data Transfer Objects (Pydantic)"]
        UserSchemas["user.py"]
        BookSchemas["book.py"]
        CategorySchemas["category.py"]
        ChapterSchemas["chapter.py"]
        ProgressSchemas["progress.py"]
        BookmarkSchemas["bookmark.py"]
    end

    subgraph Models ["Persistence Layer (SQLAlchemy ORM)"]
        UserModel["user.py (User)"]
        BookModel["book.py (Book)"]
        CategoryModel["category.py (Category)"]
        ChapterModel["chapter.py (Chapter)"]
        ProgressModel["progress.py (ReadingProgress)"]
        BookmarkModel["bookmark.py (Bookmark)"]
    end

    subgraph DB ["Database Engine"]
        SessionLocal["SessionLocal (SQLAlchemy Session)"]
        DBEngine[("SQLite / PostgreSQL Engine")]
    end

    API --> Middleware
    Middleware --> Core
    API --> Schemas
    API --> Models
    Middleware --> SessionLocal
    Models --> SessionLocal
    SessionLocal --> DBEngine
```

---

## 3. Frontend Component Flow

React component hierarchy and unidirectional state flow managed via Context API providers and React Router v6.

```mermaid
graph TD
    subgraph RootApp ["Application Entry (App.jsx)"]
        ErrorBoundary["ErrorBoundary"]
        ThemeProvider["ThemeProvider"]
        AuthProvider["AuthProvider"]
        ToastProvider["ToastProvider"]
        Router["BrowserRouter"]
    end

    subgraph Layout ["Global Layout Shell"]
        Header["Header (Brand, Nav, Theme Toggle, Profile)"]
        Main["Main Content (<Suspense>)"]
        Footer["Footer"]
        ToastContainer["ToastContainer"]
    end

    subgraph PublicPages ["Public Pages"]
        LandingPage["LandingPage"]
        BrowseBooksPage["BrowseBooksPage"]
        BookDetailsPage["BookDetailsPage"]
        ChapterReaderPage["ChapterReaderPage"]
        LoginPage["LoginPage"]
        RegisterPage["RegisterPage"]
    end

    subgraph AuthenticatedPages ["Authenticated Pages (ProtectedRoute)"]
        ContinueReadingPage["ContinueReadingPage"]
        BookmarksPage["BookmarksPage"]
        ProfilePage["ProfilePage"]
    end

    subgraph AdminPages ["Admin Pages (AdminRoute)"]
        AdminDashboardPage["AdminDashboardPage"]
        AdminCategoriesPage["AdminCategoriesPage"]
        AdminBooksPage["AdminBooksPage"]
        AdminChaptersPage["AdminChaptersPage"]
    end

    subgraph ReaderComponents ["Reader Sub-Components"]
        ReaderToolbar["ReaderToolbar (Width, Font, Theme, Progress)"]
        LockScreen["LockScreen (Paywall Overlay)"]
    end

    ErrorBoundary --> ThemeProvider
    ThemeProvider --> AuthProvider
    AuthProvider --> ToastProvider
    ToastProvider --> Router
    Router --> Header
    Router --> Main
    Router --> Footer
    Router --> ToastContainer

    Main --> PublicPages
    Main --> AuthenticatedPages
    Main --> AdminPages

    ChapterReaderPage --> ReaderToolbar
    ChapterReaderPage --> LockScreen
```

---

## 4. Authentication Flow

Sequence diagram depicting User Registration, Login credential verification, JWT token issuance, and subsequent authenticated request validation with Bearer headers.

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Client
    participant AuthAPI as FastAPI (/api/v1/auth)
    participant Security as Security Module (bcrypt / PyJWT)
    participant DB as Database

    %% User Registration
    rect rgb(30, 41, 59)
    note right of User: User Registration Flow
    User->>AuthAPI: POST /auth/register { email, password, full_name }
    AuthAPI->>DB: Query existing user by email
    DB-->>AuthAPI: User not found
    AuthAPI->>Security: get_password_hash(password)
    Security-->>AuthAPI: Hashed Password (bcrypt)
    AuthAPI->>DB: Save new User record
    DB-->>AuthAPI: User created
    AuthAPI-->>User: HTTP 201 Created (UserResponse)
    end

    %% User Login
    rect rgb(30, 41, 59)
    note right of User: User Login Flow
    User->>AuthAPI: POST /auth/login { email, password }
    AuthAPI->>DB: Query User by email
    DB-->>AuthAPI: Return User record
    AuthAPI->>Security: verify_password(password, user.password_hash)
    Security-->>AuthAPI: Password match (True)
    AuthAPI->>Security: create_access_token(subject=user.id, role=user.role)
    Security-->>AuthAPI: Encoded JWT Access Token
    AuthAPI-->>User: HTTP 200 OK { access_token, token_type: "bearer", user }
    end

    %% Authenticated API Call
    rect rgb(30, 41, 59)
    note right of User: Authenticated Request Flow
    User->>AuthAPI: GET /auth/me [Header: Authorization: Bearer <token>]
    AuthAPI->>Security: decode_access_token(token)
    Security-->>AuthAPI: Valid Payload { sub: user_id, role, exp }
    AuthAPI->>DB: Query User by id
    DB-->>AuthAPI: Return active User record
    AuthAPI-->>User: HTTP 200 OK (User Profile Data)
    end
```

---

## 5. Database Entity-Relationship (ER) Diagram

Data schema illustrating relationships, cardinalities, foreign key constraints, and unique indexes between system entities.

```mermaid
erDiagram
    users ||--o{ reading_progress : "tracks"
    users ||--o{ bookmarks : "creates"
    categories ||--o{ books : "contains"
    books ||--o{ chapters : "has"
    books ||--o{ reading_progress : "has"
    books ||--o{ bookmarks : "has"
    chapters ||--o{ reading_progress : "referenced_in"
    chapters ||--o{ bookmarks : "referenced_in"

    users {
        int id PK
        string email UK "Indexed"
        string password_hash
        string full_name
        string role "READER / ADMIN"
        boolean is_active
        datetime created_at
    }

    categories {
        int id PK
        string name UK "Indexed"
        string slug UK "Indexed"
        text description
    }

    books {
        int id PK
        string title "Indexed"
        string slug UK "Indexed"
        string author "Indexed"
        text description
        string cover_image_url
        int category_id FK "Indexed"
        boolean is_published "Indexed"
        boolean is_featured
        datetime created_at
        datetime updated_at
    }

    chapters {
        int id PK
        int book_id FK "Indexed"
        int chapter_number "Indexed"
        string title
        text content
        boolean is_free "Indexed"
        datetime created_at
    }

    reading_progress {
        int id PK
        int user_id FK "Indexed"
        int book_id FK "Indexed"
        int chapter_id FK "Indexed"
        float scroll_position
        boolean is_completed
        datetime last_read_at
    }

    bookmarks {
        int id PK
        int user_id FK "Indexed"
        int book_id FK "Indexed"
        int chapter_id FK "Indexed"
        string note
        datetime created_at
    }
```

---

## 6. Request Lifecycle

Sequence diagram tracing an incoming HTTP API request through Nginx, CORS processing, Dependency Injection, Database Querying, and JSON serialization.

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Browser Client
    participant Nginx as Nginx Proxy
    participant FastAPI as FastAPI Router
    participant Deps as Dependency (get_db / get_current_user)
    participant ORM as SQLAlchemy ORM
    participant DB as SQLite / PostgreSQL

    Browser->>Nginx: GET /api/v1/books/1/chapters/4 [Header: Bearer Token]
    Nginx->>FastAPI: Proxy pass request to Uvicorn (Port 8000)
    FastAPI->>FastAPI: Evaluate CORS Middleware (Origin check)
    FastAPI->>Deps: Invoke Dependency (get_optional_current_user)
    Deps->>Deps: Decode JWT & validate algorithm (HS256)
    Deps->>ORM: Fetch User by ID
    ORM->>DB: SELECT * FROM users WHERE id = 2
    DB-->>ORM: User Record
    ORM-->>Deps: User Instance
    Deps-->>FastAPI: Inject current_user
    FastAPI->>ORM: Fetch Chapter 4 for Book ID 1
    ORM->>DB: SELECT * FROM chapters WHERE book_id=1 AND chapter_number=4
    DB-->>ORM: Chapter Record
    FastAPI->>FastAPI: Evaluate Access Control (is_free == False & user authenticated -> Access Granted)
    FastAPI->>ORM: Query Previous & Next Chapter Numbers
    ORM->>DB: SELECT chapter_number FROM chapters WHERE ...
    DB-->>ORM: Navigation records
    FastAPI->>FastAPI: Serialize to ChapterDetailResponse (Pydantic)
    FastAPI-->>Nginx: HTTP 200 OK (JSON Payload)
    Nginx-->>Browser: Return Response Payload
```

---

## 7. Deployment Diagram

Cloud infrastructure topology detailing Vercel frontend CDN hosting, Render backend container deployment, Managed PostgreSQL database instance, and GitHub Actions CI/CD pipeline.

```mermaid
graph TD
    subgraph GitHub ["GitHub Repository"]
        SourceCode["Code Base (Main Branch)"]
        GHActions["GitHub Actions CI Pipeline"]
    end

    subgraph FrontendHosting ["Frontend Hosting (Vercel)"]
        VercelCDN["Vercel Global Edge Network"]
        ReactBundle["Compiled React 19 Bundle"]
    end

    subgraph BackendHosting ["Backend Hosting (Render)"]
        RenderService["Render Web Service (Docker / Python)"]
        UvicornApp["Uvicorn Application Worker"]
    end

    subgraph DatabaseHosting ["Database Infrastructure (Render PostgreSQL)"]
        RenderPG["Managed PostgreSQL Database (Port 5432)"]
        PGStorage[("Persistent Storage Volume")]
    end

    SourceCode -->|Trigger CI| GHActions
    GHActions -->|Run Tests & Linting| GHActions
    SourceCode -->|Auto Deploy Frontend| VercelCDN
    SourceCode -->|Auto Deploy Backend| RenderService
    VercelCDN --> ReactBundle
    RenderService --> UvicornApp
    UvicornApp -->|PostgreSQL Connection String| RenderPG
    RenderPG --> PGStorage
    ReactBundle -->|HTTPS API Requests| UvicornApp
```
