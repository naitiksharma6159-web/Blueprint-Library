from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from app.schemas.category import CategoryResponse
from app.schemas.chapter import ChapterTOCResponse


class BookBase(BaseModel):
    title: str
    slug: str
    author: str
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[int] = None
    is_published: bool = True
    is_featured: bool = False


class BookCreate(BookBase):
    pass


class BookUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    author: Optional[str] = None
    description: Optional[str] = None
    cover_image_url: Optional[str] = None
    category_id: Optional[int] = None
    is_published: Optional[bool] = None
    is_featured: Optional[bool] = None


class BookResponse(BookBase):
    id: int
    created_at: datetime
    updated_at: datetime
    category: Optional[CategoryResponse] = None

    model_config = ConfigDict(from_attributes=True)


class BookDetailResponse(BookResponse):
    chapters: List[ChapterTOCResponse] = []
