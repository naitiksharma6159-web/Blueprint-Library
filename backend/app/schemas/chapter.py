from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ChapterBase(BaseModel):
    chapter_number: int
    title: str
    is_free: bool = False


class ChapterCreate(ChapterBase):
    content: str


class ChapterUpdate(BaseModel):
    chapter_number: Optional[int] = None
    title: Optional[str] = None
    content: Optional[str] = None
    is_free: Optional[bool] = None


class ChapterTOCResponse(ChapterBase):
    id: int
    book_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChapterDetailResponse(ChapterTOCResponse):
    content: str
    prev_chapter_number: Optional[int] = None
    next_chapter_number: Optional[int] = None

