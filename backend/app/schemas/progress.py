from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field



class ReadingProgressBase(BaseModel):
    book_id: int
    chapter_id: int
    scroll_position: float = Field(default=0.0, ge=0.0, le=100.0)
    is_completed: bool = False


class ReadingProgressCreate(ReadingProgressBase):
    pass


class ReadingProgressResponse(ReadingProgressBase):
    id: int
    user_id: int
    last_read_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BookProgressSummaryResponse(BaseModel):
    book_id: int
    last_read_chapter_id: Optional[int] = None
    last_read_chapter_number: Optional[int] = None
    scroll_position: float = 0.0
    completed_chapters_count: int = 0
    total_chapters_count: int = 0
    reading_percentage: float = 0.0
    last_read_at: Optional[datetime] = None

