from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.models.category import Category
from app.schemas.category import CategoryResponse

router = APIRouter()


@router.get("", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)) -> Any:
    """
    List all categories.
    """
    categories = db.query(Category).order_by(Category.name.asc()).all()
    return categories


@router.get("/{id_or_slug}", response_model=CategoryResponse)
def get_category(id_or_slug: str, db: Session = Depends(get_db)) -> Any:
    """
    Get a category by ID or Slug.
    """
    if id_or_slug.isdigit():
        category = db.query(Category).filter(Category.id == int(id_or_slug)).first()
    else:
        category = db.query(Category).filter(Category.slug == id_or_slug).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )
    return category
