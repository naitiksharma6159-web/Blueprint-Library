import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminRoute } from './components/common/AdminRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingSkeleton } from './components/common/LoadingSkeleton';

// Lazy Loaded Pages (Code Splitting for Optimal Performance)
const LandingPage = lazy(() => import('./pages/public/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/public/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/public/RegisterPage').then(m => ({ default: m.RegisterPage })));
const BrowseBooksPage = lazy(() => import('./pages/public/BrowseBooksPage').then(m => ({ default: m.BrowseBooksPage })));
const BookDetailsPage = lazy(() => import('./pages/public/BookDetailsPage').then(m => ({ default: m.BookDetailsPage })));
const ChapterReaderPage = lazy(() => import('./pages/public/ChapterReaderPage').then(m => ({ default: m.ChapterReaderPage })));

const ContinueReadingPage = lazy(() => import('./pages/user/ContinueReadingPage').then(m => ({ default: m.ContinueReadingPage })));
const BookmarksPage = lazy(() => import('./pages/user/BookmarksPage').then(m => ({ default: m.BookmarksPage })));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage').then(m => ({ default: m.ProfilePage })));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage').then(m => ({ default: m.AdminCategoriesPage })));
const AdminBooksPage = lazy(() => import('./pages/admin/AdminBooksPage').then(m => ({ default: m.AdminBooksPage })));
const AdminChaptersPage = lazy(() => import('./pages/admin/AdminChaptersPage').then(m => ({ default: m.AdminChaptersPage })));

const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const SuspenseFallback = () => (
  <div className="max-w-5xl mx-auto px-4 py-12">
    <LoadingSkeleton type="card" count={3} />
  </div>
);

export const App = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Router>
              <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-violet-500 selection:text-white">
                <Header />
                <main className="flex-1">
                  <Suspense fallback={<SuspenseFallback />}>
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/books" element={<BrowseBooksPage />} />
                      <Route path="/books/:idOrSlug" element={<BookDetailsPage />} />
                      <Route path="/books/:bookId/read/:chapterNumber" element={<ChapterReaderPage />} />

                      {/* Authenticated User Routes */}
                      <Route
                        path="/continue-reading"
                        element={
                          <ProtectedRoute>
                            <ContinueReadingPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/bookmarks"
                        element={
                          <ProtectedRoute>
                            <BookmarksPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <ProfilePage />
                          </ProtectedRoute>
                        }
                      />

                      {/* Admin Protected Routes */}
                      <Route
                        path="/admin"
                        element={
                          <AdminRoute>
                            <AdminDashboardPage />
                          </AdminRoute>
                        }
                      />
                      <Route
                        path="/admin/users"
                        element={
                          <AdminRoute>
                            <AdminUsersPage />
                          </AdminRoute>
                        }
                      />
                      <Route
                        path="/admin/categories"
                        element={
                          <AdminRoute>
                            <AdminCategoriesPage />
                          </AdminRoute>
                        }
                      />
                      <Route
                        path="/admin/books"
                        element={
                          <AdminRoute>
                            <AdminBooksPage />
                          </AdminRoute>
                        }
                      />
                      <Route
                        path="/admin/chapters"
                        element={
                          <AdminRoute>
                            <AdminChaptersPage />
                          </AdminRoute>
                        }
                      />

                      {/* 404 Catch All */}
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </main>
                <Footer />
                <ToastContainer />
              </div>
            </Router>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
