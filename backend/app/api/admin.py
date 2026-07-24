from typing import List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_admin_user
from app.models.category import Category
from app.models.book import Book
from app.models.chapter import Chapter
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse
from app.schemas.book import BookCreate, BookUpdate, BookResponse, BookDetailResponse
from app.schemas.chapter import ChapterCreate, ChapterUpdate, ChapterDetailResponse, ChapterTOCResponse
from app.schemas.user import UserResponse
from app.api.chapters import _build_chapter_response

router = APIRouter()


# ==========================================
# CATEGORIES CRUD (ADMIN)
# ==========================================

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    category_in: CategoryCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Create a new category.
    """
    existing_name = db.query(Category).filter(Category.name == category_in.name).first()
    if existing_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category with this name already exists"
        )
    existing_slug = db.query(Category).filter(Category.slug == category_in.slug).first()
    if existing_slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category with this slug already exists"
        )

    category = Category(
        name=category_in.name,
        slug=category_in.slug,
        description=category_in.description
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category_in: CategoryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Update an existing category.
    """
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    update_data = category_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> None:
    """
    [Admin] Delete a category.
    """
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    db.delete(category)
    db.commit()


# ==========================================
# BOOKS CRUD (ADMIN)
# ==========================================

@router.post("/books", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def create_book(
    book_in: BookCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Create a new book.
    """
    existing_slug = db.query(Book).filter(Book.slug == book_in.slug).first()
    if existing_slug:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Book with this slug already exists"
        )

    if book_in.category_id:
        category = db.query(Category).filter(Category.id == book_in.category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category not found"
            )

    book = Book(**book_in.model_dump())
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


@router.put("/books/{book_id}", response_model=BookResponse)
def update_book(
    book_id: int,
    book_in: BookUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Update an existing book.
    """
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )

    update_data = book_in.model_dump(exclude_unset=True)
    if "category_id" in update_data and update_data["category_id"] is not None:
        category = db.query(Category).filter(Category.id == update_data["category_id"]).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category not found"
            )

    for field, value in update_data.items():
        setattr(book, field, value)

    db.commit()
    db.refresh(book)
    return book


@router.delete("/books/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(
    book_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> None:
    """
    [Admin] Delete a book and all its chapters.
    """
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )
    db.delete(book)
    db.commit()


# ==========================================
# CHAPTERS CRUD (ADMIN)
# ==========================================

@router.post("/books/{book_id}/chapters", response_model=ChapterDetailResponse, status_code=status.HTTP_201_CREATED)
def create_chapter(
    book_id: int,
    chapter_in: ChapterCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Add a chapter to a book.
    """
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found"
        )

    existing_chapter = db.query(Chapter).filter(
        Chapter.book_id == book_id,
        Chapter.chapter_number == chapter_in.chapter_number
    ).first()
    if existing_chapter:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Chapter number {chapter_in.chapter_number} already exists for this book"
        )

    chapter = Chapter(
        book_id=book_id,
        **chapter_in.model_dump()
    )
    db.add(chapter)
    db.commit()
    db.refresh(chapter)

    return _build_chapter_response(db, chapter, admin)


@router.put("/chapters/{chapter_id}", response_model=ChapterDetailResponse)
def update_chapter(
    chapter_id: int,
    chapter_in: ChapterUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Update an existing chapter.
    """
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found"
        )

    update_data = chapter_in.model_dump(exclude_unset=True)
    if "chapter_number" in update_data and update_data["chapter_number"] != chapter.chapter_number:
        existing = db.query(Chapter).filter(
            Chapter.book_id == chapter.book_id,
            Chapter.chapter_number == update_data["chapter_number"]
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Chapter number {update_data['chapter_number']} already exists for this book"
            )

    for field, value in update_data.items():
        setattr(chapter, field, value)

    db.commit()
    db.refresh(chapter)

    return _build_chapter_response(db, chapter, admin)


@router.delete("/chapters/{chapter_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chapter(
    chapter_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> None:
    """
    [Admin] Delete a chapter.
    """
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found"
        )
    db.delete(chapter)
    db.commit()


# ==========================================
# USERS LIST & ACTIVITY (ADMIN)
# ==========================================

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin_user),
) -> Any:
    """
    [Admin] Get list of all registered users with their email addresses and login timestamps.
    """
    query = db.query(User)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (User.email.ilike(search_term)) | (User.full_name.ilike(search_term))
        )
    users = query.order_by(User.last_login_at.desc().nullslast(), User.created_at.desc()).offset(skip).limit(limit).all()
    return users

