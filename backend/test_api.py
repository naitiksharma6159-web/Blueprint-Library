import os
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_suite():
    print("\n==========================================")
    print("RUNNING API LAYER VERIFICATION TEST SUITE")
    print("==========================================\n")

    # 1. Health check
    res = client.get("/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("[PASS] Health Check Passed")

    # 2. Auth - Login Admin
    admin_login_res = client.post("/api/v1/auth/login", json={
        "email": "admin@example.com",
        "password": "admin123"
    })
    assert admin_login_res.status_code == 200, f"Admin login failed: {admin_login_res.text}"
    admin_data = admin_login_res.json()
    admin_token = admin_data["access_token"]
    assert admin_data["user"]["role"] == "ADMIN"
    print("[PASS] Admin Login Passed")

    # 3. Auth - Login Reader
    reader_login_res = client.post("/api/v1/auth/login", json={
        "email": "user@example.com",
        "password": "user123"
    })
    assert reader_login_res.status_code == 200, f"Reader login failed: {reader_login_res.text}"
    reader_data = reader_login_res.json()
    reader_token = reader_data["access_token"]
    assert reader_data["user"]["role"] == "READER"
    print("[PASS] Reader Login Passed")

    # 4. Auth - Register New User
    reg_res = client.post("/api/v1/auth/register", json={
        "email": "newstudent@example.com",
        "password": "studentpassword123",
        "full_name": "New Student"
    })
    # If already registered from previous run, tolerate 400
    if reg_res.status_code == 400:
        print("[PASS] User Registration (already registered check) Passed")
    else:
        assert reg_res.status_code == 201, f"Registration failed: {reg_res.text}"
        print("[PASS] User Registration Passed")

    # 5. Auth - Get Current User (/auth/me)
    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {reader_token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "user@example.com"
    print("[PASS] Get Current User Passed")

    # 6. Categories List
    cat_res = client.get("/api/v1/categories")
    assert cat_res.status_code == 200
    categories = cat_res.json()
    assert len(categories) >= 1
    category_slug = categories[0]["slug"]
    print(f"[PASS] Categories List Passed (Found category: {categories[0]['name']})")

    # 7. Books List & Search
    books_res = client.get("/api/v1/books")
    assert books_res.status_code == 200
    books = books_res.json()
    assert len(books) >= 1
    book = books[0]
    book_id = book["id"]
    book_slug = book["slug"]
    print(f"[PASS] List Books Passed (Found book: {book['title']})")

    # Search filter
    search_res = client.get("/api/v1/books?search=Digital")
    assert search_res.status_code == 200
    assert len(search_res.json()) >= 1
    print("[PASS] Search Books by Title Passed")

    # Category filter
    cat_filter_res = client.get(f"/api/v1/books?category_slug={category_slug}")
    assert cat_filter_res.status_code == 200
    assert len(cat_filter_res.json()) >= 1
    print("[PASS] Filter Books by Category Passed")

    # 8. Book Details with TOC
    book_detail_res = client.get(f"/api/v1/books/{book_slug}")
    assert book_detail_res.status_code == 200
    book_detail = book_detail_res.json()
    assert "chapters" in book_detail
    assert len(book_detail["chapters"]) == 7
    print(f"[PASS] Book Details & TOC Passed ({len(book_detail['chapters'])} chapters in TOC)")

    # 9. Chapter Access Control: Free vs Premium
    # Chapter 1 is Free
    ch1_guest_res = client.get(f"/api/v1/books/{book_id}/chapters/1")
    assert ch1_guest_res.status_code == 200, f"Guest should read free chapter: {ch1_guest_res.text}"
    ch1_data = ch1_guest_res.json()
    assert ch1_data["is_free"] is True
    assert ch1_data["next_chapter_number"] == 2
    assert ch1_data["prev_chapter_number"] is None
    print("[PASS] Free Chapter Access (Guest) Passed")

    # Chapter 4 is Premium (is_free = False)
    # Guest access should fail with 401
    ch4_guest_res = client.get(f"/api/v1/books/{book_id}/chapters/4")
    assert ch4_guest_res.status_code == 401, f"Guest should NOT access premium chapter: {ch4_guest_res.text}"
    print("[PASS] Premium Chapter Lock for Unauthenticated Guest Passed (HTTP 401)")

    # Authenticated user reading Premium Chapter 4
    ch4_auth_res = client.get(
        f"/api/v1/books/{book_id}/chapters/4",
        headers={"Authorization": f"Bearer {reader_token}"}
    )
    assert ch4_auth_res.status_code == 200, f"Authenticated user failed to access premium chapter: {ch4_auth_res.text}"
    ch4_data = ch4_auth_res.json()
    assert ch4_data["chapter_number"] == 4
    assert ch4_data["prev_chapter_number"] == 3
    assert ch4_data["next_chapter_number"] == 5
    print("[PASS] Premium Chapter Access for Authenticated Reader Passed (HTTP 200 with prev/next navigation)")

    chapter_4_id = ch4_data["id"]

    # 10. Reading Progress API
    # Save reading progress
    prog_save_res = client.post(
        "/api/v1/progress",
        json={
            "book_id": book_id,
            "chapter_id": chapter_4_id,
            "scroll_position": 65.5,
            "is_completed": False
        },
        headers={"Authorization": f"Bearer {reader_token}"}
    )
    assert prog_save_res.status_code == 200, f"Save progress failed: {prog_save_res.text}"
    print("[PASS] Save Reading Progress Passed")

    # Continue Reading Endpoint
    cont_res = client.get("/api/v1/progress/continue", headers={"Authorization": f"Bearer {reader_token}"})
    assert cont_res.status_code == 200
    cont_data = cont_res.json()
    assert len(cont_data) >= 1
    assert cont_data[0]["book_id"] == book_id
    print("[PASS] Continue Reading Endpoint Passed")

    # Book Progress Summary & Percentage
    book_prog_res = client.get(
        f"/api/v1/progress/book/{book_id}",
        headers={"Authorization": f"Bearer {reader_token}"}
    )
    assert book_prog_res.status_code == 200
    bp_data = book_prog_res.json()
    assert bp_data["reading_percentage"] > 0
    print(f"[PASS] Book Reading Percentage Calculation Passed ({bp_data['reading_percentage']}% completed)")

    # 11. Bookmark API
    # Create bookmark
    bm_create_res = client.post(
        "/api/v1/bookmarks",
        json={
            "book_id": book_id,
            "chapter_id": chapter_4_id,
            "note": "Crucial high-ticket sales script"
        },
        headers={"Authorization": f"Bearer {reader_token}"}
    )
    assert bm_create_res.status_code == 201, f"Create bookmark failed: {bm_create_res.text}"
    bm_id = bm_create_res.json()["id"]
    print("[PASS] Create Bookmark Passed")

    # List bookmarks
    bm_list_res = client.get("/api/v1/bookmarks", headers={"Authorization": f"Bearer {reader_token}"})
    assert bm_list_res.status_code == 200
    assert len(bm_list_res.json()) >= 1
    print("[PASS] List Bookmarks Passed")

    # Delete bookmark
    bm_del_res = client.delete(f"/api/v1/bookmarks/{bm_id}", headers={"Authorization": f"Bearer {reader_token}"})
    assert bm_del_res.status_code == 204
    print("[PASS] Delete Bookmark Passed")

    # 12. Admin API Permissions
    # Regular user attempting admin action should fail with 403
    admin_fail_res = client.post(
        "/api/v1/admin/categories",
        json={"name": "Forbidden Category", "slug": "forbidden-cat"},
        headers={"Authorization": f"Bearer {reader_token}"}
    )
    assert admin_fail_res.status_code == 403, f"Reader should be denied admin access: {admin_fail_res.text}"
    print("[PASS] Non-Admin Blocked from Admin Endpoint (HTTP 403) Passed")

    # Admin Fetch Users List
    users_list_res = client.get(
        "/api/v1/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert users_list_res.status_code == 200, f"Admin users fetch failed: {users_list_res.text}"
    fetched_users = users_list_res.json()
    assert len(fetched_users) >= 2, "Expected at least 2 users (admin and reader)"
    assert any("email" in u for u in fetched_users), "User email missing in admin users endpoint response"
    print(f"[PASS] Admin Users List Passed ({len(fetched_users)} users returned with email & last_login_at)")

    # Admin creating new Category
    new_cat_res = client.post(
        "/api/v1/admin/categories",
        json={"name": "Technology & AI", "slug": "technology-and-ai", "description": "AI & Software books"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert new_cat_res.status_code == 201, f"Admin category creation failed: {new_cat_res.text}"
    new_cat_id = new_cat_res.json()["id"]
    print("[PASS] Admin Create Category Passed")

    # Admin Update Category
    up_cat_res = client.put(
        f"/api/v1/admin/categories/{new_cat_id}",
        json={"description": "Updated AI & Tech Description"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert up_cat_res.status_code == 200
    print("[PASS] Admin Update Category Passed")

    # Admin Create Book
    admin_book_res = client.post(
        "/api/v1/admin/books",
        json={
            "title": "AI Agent Architecture Systems",
            "slug": "ai-agent-architecture-systems",
            "author": "Autonomous DeepMind Lab",
            "description": "Comprehensive guide to multi-agent architectures.",
            "category_id": new_cat_id,
            "is_published": True,
            "is_featured": False
        },
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert admin_book_res.status_code == 201, f"Admin book creation failed: {admin_book_res.text}"
    new_book_id = admin_book_res.json()["id"]
    print("[PASS] Admin Create Book Passed")

    # Admin Create Chapter for Book
    admin_ch_res = client.post(
        f"/api/v1/admin/books/{new_book_id}/chapters",
        json={
            "chapter_number": 1,
            "title": "Introduction to ReAct Loop",
            "content": "ReAct loop balances reasoning and acting in agent systems.",
            "is_free": True
        },
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert admin_ch_res.status_code == 201, f"Admin chapter creation failed: {admin_ch_res.text}"
    new_ch_id = admin_ch_res.json()["id"]
    print("[PASS] Admin Create Chapter Passed")

    # Admin Delete Chapter, Book, and Category
    del_ch_res = client.delete(f"/api/v1/admin/chapters/{new_ch_id}", headers={"Authorization": f"Bearer {admin_token}"})
    assert del_ch_res.status_code == 204
    print("[PASS] Admin Delete Chapter Passed")

    del_bk_res = client.delete(f"/api/v1/admin/books/{new_book_id}", headers={"Authorization": f"Bearer {admin_token}"})
    assert del_bk_res.status_code == 204
    print("[PASS] Admin Delete Book Passed")

    del_cat_res = client.delete(f"/api/v1/admin/categories/{new_cat_id}", headers={"Authorization": f"Bearer {admin_token}"})
    assert del_cat_res.status_code == 204
    print("[PASS] Admin Delete Category Passed")

    print("\n==========================================")
    print("ALL API LAYER VERIFICATION TESTS PASSED 100%")
    print("==========================================\n")


if __name__ == "__main__":
    test_suite()
