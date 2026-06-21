import { useNavigate } from "react-router-dom";
import "./Layout.css";

function Header() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/", { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-brand" onClick={() => navigate("/books")}>
        <span className="brand-icon">📚</span>
        <h1>Digital Library</h1>
      </div>
      
      <nav className="header-nav">
        {token && (
          <>
            <button className="nav-link-btn" onClick={() => navigate("/books")}>
              Books
            </button>
            <button className="nav-link-btn" onClick={() => navigate("/shelf")}>
              Borrow Shelf
            </button>
            <button className="nav-link-btn" onClick={() => navigate("/requests")}>
              Requests
            </button>
            <button className="nav-link-btn primary-action-btn" onClick={() => navigate("/add-book")}>
              + Add Book
            </button>
            <button className="nav-link-btn logout-action-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;