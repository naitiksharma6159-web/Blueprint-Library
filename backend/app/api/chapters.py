from typing import Optional, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_optional_current_user
from app.models.book import Book
from app.models.chapter import Chapter
from app.models.user import User
from app.schemas.chapter import ChapterDetailResponse

router = APIRouter()


def _build_chapter_response(db: Session, chapter: Chapter, current_user: Optional[User]) -> ChapterDetailResponse:
    # Access control: free vs premium
    if not chapter.is_free:
        if not current_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication required to access premium chapters",
                headers={"WWW-Authenticate": "Bearer"},
            )
        if not current_user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Inactive user account"
            )

    # Get prev and next chapter numbers
    prev_chapter = (
        db.query(Chapter.chapter_number)
        .filter(Chapter.book_id == chapter.book_id, Chapter.chapter_number < chapter.chapter_number)
        .order_by(Chapter.chapter_number.desc())
        .first()
    )

    next_chapter = (
        db.query(Chapter.chapter_number)
        .filter(Chapter.book_id == chapter.book_id, Chapter.chapter_number > chapter.chapter_number)
        .order_by(Chapter.chapter_number.asc())
        .first()
    )

    prev_num = prev_chapter[0] if prev_chapter else None
    next_num = next_chapter[0] if next_chapter else None

    return ChapterDetailResponse(
        id=chapter.id,
        book_id=chapter.book_id,
        chapter_number=chapter.chapter_number,
        title=chapter.title,
        is_free=chapter.is_free,
        created_at=chapter.created_at,
        content=chapter.content,
        prev_chapter_number=prev_num,
        next_chapter_number=next_num
    )


@router.get("/books/{book_id}/chapters/{chapter_number}", response_model=ChapterDetailResponse)
def get_chapter_by_book_and_number(
    book_id: int,
    chapter_number: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    """
    Read a specific chapter by book_id and chapter_number.
    Enforces free vs premium access control.
    """
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )
    
    if not book.is_published:
        if not (current_user and current_user.role.upper() == "ADMIN"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Book not found"
            )

    chapter = (
        db.query(Chapter)
        .filter(Chapter.book_id == book_id, Chapter.chapter_number == chapter_number)
        .first()
    )
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Chapter {chapter_number} not found for this book"
        )

    return _build_chapter_response(db, chapter, current_user)


@router.get("/chapters/{chapter_id}", response_model=ChapterDetailResponse)
def get_chapter_by_id(
    chapter_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    """
    Read a specific chapter by chapter ID.
    Enforces free vs premium access control.
    """
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found"
        )

    return _build_chapter_response(db, chapter, current_user)
