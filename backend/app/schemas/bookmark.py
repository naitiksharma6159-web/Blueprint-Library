from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class BookmarkBase(BaseModel):
    book_id: int
    chapter_id: int
    note: Optional[str] = None


class BookmarkCreate(BookmarkBase):
    pass


class BookmarkResponse(BookmarkBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
