from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_db, get_optional_current_user
from app.models.book import Book
from app.models.category import Category
from app.models.user import User
from app.schemas.book import BookResponse, BookDetailResponse

router = APIRouter()


@router.get("", response_model=List[BookResponse])
def list_books(
    search: Optional[str] = Query(None, description="Search by title or author"),
    category_id: Optional[int] = Query(None, description="Filter by category ID"),
    category_slug: Optional[str] = Query(None, description="Filter by category slug"),
    is_featured: Optional[bool] = Query(None, description="Filter featured books"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    """
    List published books with optional search, category filter, and pagination.
    Admins can see all books, regular users/guests only see published books.
    """
    query = db.query(Book).options(joinedload(Book.category))

    # Show unpublished books only if current user is admin
    if not (current_user and current_user.role.upper() == "ADMIN"):
        query = query.filter(Book.is_published == True)

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (Book.title.ilike(search_pattern)) | (Book.author.ilike(search_pattern))
        )

    if category_id:
        query = query.filter(Book.category_id == category_id)
    elif category_slug:
        query = query.join(Category).filter(Category.slug == category_slug)

    if is_featured is not None:
        query = query.filter(Book.is_featured == is_featured)

    books = query.order_by(Book.id.desc()).offset(skip).limit(limit).all()
    return books


@router.get("/{id_or_slug}", response_model=BookDetailResponse)
def get_book_details(
    id_or_slug: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> Any:
    """
    Get detailed information for a book including Table of Contents (chapters list).
    """
    query = db.query(Book).options(joinedload(Book.category), joinedload(Book.chapters))

    if id_or_slug.isdigit():
        book = query.filter(Book.id == int(id_or_slug)).first()
    else:
        book = query.filter(Book.slug == id_or_slug).first()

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

    # Sort chapters by chapter_number ascending
    book.chapters.sort(key=lambda c: c.chapter_number)
    return book
