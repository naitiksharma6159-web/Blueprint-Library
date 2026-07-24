from typing import List, Optional, Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_db, get_current_active_user
from app.models.book import Book
from app.models.chapter import Chapter
from app.models.progress import ReadingProgress
from app.models.user import User
from app.schemas.progress import ReadingProgressCreate, ReadingProgressResponse, BookProgressSummaryResponse

router = APIRouter()


@router.post("", response_model=ReadingProgressResponse)
def save_reading_progress(
    progress_in: ReadingProgressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    Save or update reading progress for a book and chapter (Auto-save).
    """
    book = db.query(Book).filter(Book.id == progress_in.book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )

    chapter = db.query(Chapter).filter(Chapter.id == progress_in.chapter_id, Chapter.book_id == progress_in.book_id).first()
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found for specified book"
        )

    # Upsert reading progress for user & book
    existing_progress = (
        db.query(ReadingProgress)
        .filter(ReadingProgress.user_id == current_user.id, ReadingProgress.book_id == progress_in.book_id)
        .first()
    )

    if existing_progress:
        existing_progress.chapter_id = progress_in.chapter_id
        existing_progress.scroll_position = progress_in.scroll_position
        if progress_in.is_completed:
            existing_progress.is_completed = True
        existing_progress.last_read_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(existing_progress)
        return existing_progress
    else:
        new_progress = ReadingProgress(
            user_id=current_user.id,
            book_id=progress_in.book_id,
            chapter_id=progress_in.chapter_id,
            scroll_position=progress_in.scroll_position,
            is_completed=progress_in.is_completed,
            last_read_at=datetime.now(timezone.utc)
        )
        db.add(new_progress)
        db.commit()
        db.refresh(new_progress)
        return new_progress


@router.get("/continue", response_model=List[ReadingProgressResponse])
def get_continue_reading_list(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    Get user's recent reading progress across all books sorted by last_read_at desc.
    """
    progress_list = (
        db.query(ReadingProgress)
        .filter(ReadingProgress.user_id == current_user.id)
        .order_by(ReadingProgress.last_read_at.desc())
        .all()
    )
    return progress_list


@router.get("/book/{book_id}", response_model=BookProgressSummaryResponse)
def get_book_reading_progress(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    Get reading progress summary and percentage calculation for a specific book.
    """
    book = db.query(Book).options(joinedload(Book.chapters)).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )

    total_chapters = len(book.chapters)
    
    progress = (
        db.query(ReadingProgress)
        .options(joinedload(ReadingProgress.chapter))
        .filter(ReadingProgress.user_id == current_user.id, ReadingProgress.book_id == book_id)
        .first()
    )

    if not progress:
        return BookProgressSummaryResponse(
            book_id=book_id,
            last_read_chapter_id=None,
            last_read_chapter_number=None,
            scroll_position=0.0,
            completed_chapters_count=0,
            total_chapters_count=total_chapters,
            reading_percentage=0.0,
            last_read_at=None
        )

    # Percentage estimate: based on current chapter number out of total chapters and scroll position
    completed_chapters_count = 1 if progress.is_completed else 0
    current_chapter_num = progress.chapter.chapter_number if progress.chapter else 1

    if total_chapters > 0:
        raw_percentage = ((current_chapter_num - 1 + (progress.scroll_position / 100.0)) / total_chapters) * 100.0
        reading_percentage = round(min(100.0, max(0.0, raw_percentage)), 2)
    else:
        reading_percentage = 0.0

    return BookProgressSummaryResponse(
        book_id=book_id,
        last_read_chapter_id=progress.chapter_id,
        last_read_chapter_number=current_chapter_num,
        scroll_position=progress.scroll_position,
        completed_chapters_count=completed_chapters_count,
        total_chapters_count=total_chapters,
        reading_percentage=reading_percentage,
        last_read_at=progress.last_read_at
    )
