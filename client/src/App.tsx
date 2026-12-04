import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./components/AuthProvider";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/Navbar";
import { SignInPage } from "./pages/SignInPage";
import { BooksListPage } from "./pages/BooksListPage";
import { BookDetailPage } from "./pages/BookDetailPage";
import { BookFormPage } from "./pages/BookFormPage";

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Navbar />
      {children}
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/signin" element={<SignInPage />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <BooksListPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/books/new"
            element={
              <ProtectedLayout>
                <BookFormPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/books/:id"
            element={
              <ProtectedLayout>
                <BookDetailPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/books/:id/edit"
            element={
              <ProtectedLayout>
                <BookFormPage />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
