import json
import os
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from app.db.session import SessionLocal, engine
from app.db.base_class import Base
from app.models.user import User
from app.models.category import Category
from app.models.book import Book
from app.models.chapter import Chapter
from app.core.security import get_password_hash


def seed_database():
    print("Starting database seeding...")
    
    # Ensure tables are created
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed Users
        admin_email = "admin@example.com"
        admin_user = db.query(User).filter(User.email == admin_email).first()
        if not admin_user:
            admin_user = User(
                email=admin_email,
                password_hash=get_password_hash("admin123"),
                full_name="System Admin",
                role="ADMIN",
                is_active=True
            )
            db.add(admin_user)
            print(f"Created Admin user: {admin_email}")

        reader_email = "user@example.com"
        reader_user = db.query(User).filter(User.email == reader_email).first()
        if not reader_user:
            reader_user = User(
                email=reader_email,
                password_hash=get_password_hash("user123"),
                full_name="Demo Reader",
                role="READER",
                is_active=True
            )
            db.add(reader_user)
            print(f"Created Reader user: {reader_email}")

        db.commit()

        # 2. Load sample_book.json
        sample_path = backend_dir.parent / "docs" / "sample_book.json"
        if not sample_path.exists():
            print(f"Error: {sample_path} not found.")
            return

        with open(sample_path, "r", encoding="utf-8") as f:
            book_data = json.load(f)

        # 3. Seed Category
        category_name = book_data.get("category", "Business & Entrepreneurship")
        category_slug = category_name.lower().replace(" ", "-").replace("&", "and")
        
        category = db.query(Category).filter(Category.name == category_name).first()
        if not category:
            category = Category(
                name=category_name,
                slug=category_slug,
                description=f"Books related to {category_name}"
            )
            db.add(category)
            db.commit()
            db.refresh(category)
            print(f"Created Category: {category_name}")

        # 4. Seed Book
        book_slug = book_data.get("slug")
        book = db.query(Book).filter(Book.slug == book_slug).first()
        if not book:
            book = Book(
                title=book_data.get("title"),
                slug=book_slug,
                author=book_data.get("author"),
                description=book_data.get("description"),
                cover_image_url="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000&auto=format&fit=crop",
                category_id=category.id,
                is_published=book_data.get("is_published", True),
                is_featured=book_data.get("is_featured", True),
            )
            db.add(book)
            db.commit()
            db.refresh(book)
            print(f"Created Book: {book.title}")
        else:
            print(f"Book already exists: {book.title}")

        # 5. Seed Chapters
        chapters_data = book_data.get("chapters", [])
        for ch in chapters_data:
            ch_num = ch.get("chapter_number")
            existing_ch = db.query(Chapter).filter(
                Chapter.book_id == book.id,
                Chapter.chapter_number == ch_num
            ).first()

            if not existing_ch:
                chapter = Chapter(
                    book_id=book.id,
                    chapter_number=ch_num,
                    title=ch.get("title"),
                    content=ch.get("content"),
                    is_free=ch.get("is_free", False)
                )
                db.add(chapter)
                print(f"  - Added Chapter {ch_num}: {chapter.title} (Free: {chapter.is_free})")
            else:
                existing_ch.title = ch.get("title")
                existing_ch.content = ch.get("content")
                existing_ch.is_free = ch.get("is_free", False)

        db.commit()
        print("Database seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
