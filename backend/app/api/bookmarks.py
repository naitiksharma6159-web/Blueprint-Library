from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_active_user
from app.models.book import Book
from app.models.chapter import Chapter
from app.models.bookmark import Bookmark
from app.models.user import User
from app.schemas.bookmark import BookmarkCreate, BookmarkResponse

router = APIRouter()


@router.post("", response_model=BookmarkResponse, status_code=status.HTTP_201_CREATED)
def create_bookmark(
    bookmark_in: BookmarkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    Create a bookmark for a specific chapter in a book.
    """
    book = db.query(Book).filter(Book.id == bookmark_in.book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )

    chapter = db.query(Chapter).filter(
        Chapter.id == bookmark_in.chapter_id,
        Chapter.book_id == bookmark_in.book_id
    ).first()
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found for specified book"
        )

    existing = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.chapter_id == bookmark_in.chapter_id
    ).first()

    if existing:
        existing.note = bookmark_in.note
        db.commit()
        db.refresh(existing)
        return existing

    new_bookmark = Bookmark(
        user_id=current_user.id,
        book_id=bookmark_in.book_id,
        chapter_id=bookmark_in.chapter_id,
        note=bookmark_in.note
    )
    db.add(new_bookmark)
    db.commit()
    db.refresh(new_bookmark)
    return new_bookmark


@router.get("", response_model=List[BookmarkResponse])
def list_bookmarks(
    book_id: Optional[int] = Query(None, description="Filter bookmarks by book ID"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> Any:
    """
    List bookmarks for the current user.
    """
    query = db.query(Bookmark).filter(Bookmark.user_id == current_user.id)
    if book_id:
        query = query.filter(Bookmark.book_id == book_id)

    bookmarks = query.order_by(Bookmark.created_at.desc()).all()
    return bookmarks


@router.delete("/{bookmark_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bookmark(
    bookmark_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
) -> None:
    """
    Delete a bookmark owned by current user.
    """
    bookmark = db.query(Bookmark).filter(Bookmark.id == bookmark_id).first()
    if not bookmark:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bookmark not found"
        )

    if bookmark.user_id != current_user.id and current_user.role.upper() != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this bookmark"
        )

    db.delete(bookmark)
    db.commit()
