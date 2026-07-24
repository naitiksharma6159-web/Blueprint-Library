import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.auth import router as auth_router
from app.api.categories import router as categories_router
from app.api.books import router as books_router
from app.api.chapters import router as chapters_router
from app.api.progress import router as progress_router
from app.api.bookmarks import router as bookmarks_router
from app.api.admin import router as admin_router
from pydantic import BaseModel

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("ebook_platform")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# CORS middleware configuration
origins = settings.BACKEND_CORS_ORIGINS if isinstance(settings.BACKEND_CORS_ORIGINS, list) else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API v1 Routers
app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(categories_router, prefix=f"{settings.API_V1_STR}/categories", tags=["Categories"])
app.include_router(books_router, prefix=f"{settings.API_V1_STR}/books", tags=["Books"])
app.include_router(chapters_router, prefix=f"{settings.API_V1_STR}", tags=["Chapters"])
app.include_router(progress_router, prefix=f"{settings.API_V1_STR}/progress", tags=["Reading Progress"])
app.include_router(bookmarks_router, prefix=f"{settings.API_V1_STR}/bookmarks", tags=["Bookmarks"])
app.include_router(admin_router, prefix=f"{settings.API_V1_STR}/admin", tags=["Admin Panel"])


class RootResponse(BaseModel):
    message: str
    version: str
    docs_url: str


class HealthCheckResponse(BaseModel):
    status: str


@app.get("/", response_model=RootResponse)
def root():
    return {
        "message": "Welcome to Ebook Reading Platform API",
        "version": settings.VERSION,
        "docs_url": "/docs",
    }


@app.get("/health", response_model=HealthCheckResponse)
def health_check():
    return {"status": "healthy"}
