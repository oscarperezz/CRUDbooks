import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { BookIcon } from "./BookIcon";

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/signin");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <BookIcon size={20} />
          <span>MyBooks</span>
        </Link>

        {user && (
          <div className="navbar-actions">
            <Link to="/books/new" className="btn btn-white">
              + Add Book
            </Link>
            <span className="user-pill">{user.name || user.email}</span>
            <button onClick={handleSignOut} className="btn btn-ghost">
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
