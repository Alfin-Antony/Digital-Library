import { useEffect, useState } from "react";
import API from "../services/api";
import "./Book.css";

const PAGE_SIZE = 6;

function Books() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState({ title: "", author: "", genre: "" });
  const [editImage, setEditImage] = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [successModal, setSuccessModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => { fetchBooks(); }, []);

  const fetchBooks = async () => {
    try {
      const res = await API.get("/books");
      setBooks(res.data);
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  };

  const openDetail = (book) => setSelected(book);
  const closeDetail = () => { setSelected(null); setEditModal(false); };

  const openEdit = () => {
    setEditData({ title: selected.title, author: selected.author, genre: selected.genre || "" });
    setEditPreview(selected.image ? `http://localhost:5000${selected.image}` : null);
    setEditImage(null);
    setEditModal(true);
  };

  const handleEditImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setEditImage(file);
    setEditPreview(URL.createObjectURL(file));
  };

  const deleteBook = async () => {
    try {
      await API.delete(`/books/${selected._id}`);
      setDeleteConfirm(false);
      closeDetail();
      fetchBooks();
    } catch (error) {
      console.error("Error deleting book:", error);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", editData.title);
      formData.append("author", editData.author);
      formData.append("genre", editData.genre);
      if (editImage) formData.append("image", editImage);

      const res = await API.put(`/books/${selected._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setSelected(res.data);
      setEditModal(false);
      setSuccessModal(true);
      fetchBooks();
    } catch (error) {
      alert(error.response?.data?.message || "Error updating book");
    }
  };

  const genres = [...new Set(books.map(b => b.genre).filter(Boolean))];

  const filtered = books.filter(book => {
    const matchSearch = search === "" ||
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase());
    const matchGenre = genreFilter === "" || book.genre === genreFilter;
    const matchStatus = statusFilter === "" || book.status === statusFilter;
    return matchSearch && matchGenre && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="dashboard-container">
      <header className="dashboard-hero">
        <h1>Welcome to your Literary Haven</h1>
        <p>Explore, manage, and discover your collection of digital records.</p>
      </header>

      <main className="books-section">
        <div className="section-header">
          <h3>Your Collection ({filtered.length})</h3>
        </div>

        <div className="search-filter-deck">

          <div className="search-input-wrapper">
            <span className="search-decorator-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by title or author..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="books-search-input"
            />
            {search && (
              <button type="button" className="clear-text-trigger" onClick={() => { setSearch(""); setPage(1); }}>✕</button>
            )}
          </div>

          <div className="filter-dropdowns-group">
            
            <div className="select-element-wrapper">
              <select
                value={genreFilter}
                onChange={(e) => { setGenreFilter(e.target.value); setPage(1); }}
                className="books-filter-select"
              >
                <option value="">All Genres</option>
                {genres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              <span className="dropdown-chevron-icon">▼</span>
            </div>

            <div className="select-element-wrapper">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="books-filter-select"
              >
                <option value="">All Status</option>
                <option value="Available">Available</option>
                <option value="Borrowed">Borrowed</option>
              </select>
              <span className="dropdown-chevron-icon">▼</span>
            </div>

            {(search || genreFilter || statusFilter) && (
              <button type="button" className="reset-deck-btn" onClick={() => { setSearch(""); setGenreFilter(""); setStatusFilter(""); setPage(1); }}>
                Reset Filters
              </button>
            )}

          </div>
        </div>

        {books.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📖</div>
            <p>Your shelf is looking empty. Start by adding a new book!</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state partial-match-fail">
            <div className="empty-icon">🔎</div>
            <h4>No Matching Records</h4>
            <p>We couldn't find anything matching your filters. Try adjusting your keywords.</p>
            <button type="button" className="reset-deck-btn inline-reset" onClick={() => { setSearch(""); setGenreFilter(""); setStatusFilter(""); setPage(1); }}>Clear Active Queries</button>
          </div>
        ) : (
          <>
            <div className="books-grid">
              {paginated.map((book) => (
                <div className="book-card" key={book._id} onClick={() => openDetail(book)} style={{ cursor: "pointer" }}>
                  <div className="book-cover-placeholder">
                    {book.image
                      ? <img src={`http://localhost:5000${book.image}`} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <span>📖</span>
                    }
                  </div>
                  <div className="book-info">
                    <h4 className="book-title">{book.title}</h4>
                    <p className="book-author">by {book.author || "Unknown Author"}</p>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>← Prev</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === page ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </main>

      {selected && !editModal && (
        <div className="book-modal-overlay" onClick={closeDetail}>
          <div className="book-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-x-btn" onClick={closeDetail}>✕</button>
            <div className="detail-image-wrap">
              {selected.image
                ? <img src={`http://localhost:5000${selected.image}`} alt={selected.title} />
                : <div className="detail-image-placeholder">📖</div>
              }
            </div>
            <div className="detail-info">
              <h2>{selected.title}</h2>
              <p className="detail-author">by {selected.author || "Unknown Author"}</p>
              {selected.genre && <span className="detail-genre-badge">{selected.genre}</span>}
              <div className="detail-meta">
                <div className="detail-meta-row">
                  <span>Status</span>
                  <span className={`status-pill ${selected.status?.toLowerCase()}`}>{selected.status}</span>
                </div>
              </div>
              <button className="edit-btn" onClick={openEdit}>✏️ Edit Book</button>
              <button className="delete-btn" onClick={() => setDeleteConfirm(true)}>🗑️ Delete Book</button>
            </div>
          </div>
        </div>
      )}

      {selected && editModal && (
        <div className="book-modal-overlay" onClick={() => setEditModal(false)}>
          <div className="book-edit-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-x-btn" onClick={() => setEditModal(false)}>✕</button>
            <h3>Edit Book</h3>
            <form onSubmit={handleEditSubmit} className="edit-form">
              <div className="edit-form-group">
                <label>Title</label>
                <input value={editData.title} onChange={(e) => setEditData({ ...editData, title: e.target.value })} required />
              </div>
              <div className="edit-form-group">
                <label>Author</label>
                <input value={editData.author} onChange={(e) => setEditData({ ...editData, author: e.target.value })} required />
              </div>
              <div className="edit-form-group">
                <label>Genre</label>
                <input value={editData.genre} onChange={(e) => setEditData({ ...editData, genre: e.target.value })} />
              </div>
              <div className="edit-form-group">
                <label>Cover Image</label>
                <input type="file" accept="image/*" onChange={handleEditImage} className="file-input" />
                {editPreview && <img src={editPreview} alt="preview" className="edit-image-preview" />}
              </div>
              <div className="edit-form-actions">
                <button type="button" className="cancel-edit-btn" onClick={() => setEditModal(false)}>Cancel</button>
                <button type="submit" className="save-edit-btn">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteConfirm && (
        <div className="book-modal-overlay" onClick={() => setDeleteConfirm(false)}>
          <div className="book-edit-modal" style={{ textAlign: "center", maxWidth: "380px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>🗑️</div>
            <h3 style={{ marginBottom: "8px" }}>Delete Book?</h3>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "24px" }}>Are you sure you want to delete <strong>{selected?.title}</strong>? This action cannot be undone.</p>
            <div className="edit-form-actions">
              <button className="cancel-edit-btn" onClick={() => setDeleteConfirm(false)}>Cancel</button>
              <button className="save-edit-btn" style={{ background: "#ef4444" }} onClick={deleteBook}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {successModal && (
        <div className="book-modal-overlay" onClick={() => setSuccessModal(false)}>
          <div className="book-edit-modal" style={{ textAlign: "center", maxWidth: "380px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>✅</div>
            <h3 style={{ marginBottom: "8px" }}>Updated Successfully!</h3>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "24px" }}>Your book details have been saved.</p>
            <button className="save-edit-btn" onClick={() => setSuccessModal(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Books;