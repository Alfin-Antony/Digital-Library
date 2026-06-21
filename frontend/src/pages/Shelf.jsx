import { useEffect, useState } from "react";
import API from "../services/api";
import "./Shelf.css";

const PAGE_SIZE = 4;

function Shelf() {
  const [books, setBooks] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [borrowedPage, setBorrowedPage] = useState(1);
  const [availablePage, setAvailablePage] = useState(1);
  const [now, setNow] = useState(Date.now());
  const [dateModal, setDateModal] = useState({ isOpen: false, bookId: null, date: "" });
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, requestId: null });
  const [modalConfig, setModalConfig] = useState({ isOpen: false, title: "", message: "", type: "" });

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    fetchBooks();
    fetchBorrowedBooks();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await API.get("/books/available");
      setBooks(res.data);
    } catch (error) { console.log(error); }
  };

  const fetchBorrowedBooks = async () => {
    try {
      const res = await API.get("/requests/myborrowed");
      setBorrowedBooks(res.data);
    } catch (error) { console.log(error); }
  };

  const triggerModal = (title, message, type) => setModalConfig({ isOpen: true, title, message, type });
  const closeModal = () => setModalConfig({ isOpen: false, title: "", message: "", type: "" });

  const returnBook = async (requestId) => {
    try {
      await API.put(`/requests/${requestId}/return`);
      setConfirmModal({ isOpen: false, requestId: null });
      triggerModal("Book Returned!", "Book has been returned successfully.", "success");
      fetchBorrowedBooks();
      fetchBooks();
    } catch (error) { console.log(error); }
  };

  const openDateModal = (bookId) => setDateModal({ isOpen: true, bookId, date: "" });

  const submitBorrowRequest = async () => {
    try {
      await API.post("/requests/borrow", { bookId: dateModal.bookId, requestedDate: dateModal.date || null });
      setDateModal({ isOpen: false, bookId: null, date: "" });
      triggerModal("Request Submitted!", "Your borrow request has been logged successfully. The book owner will review your application shortly.", "success");
      fetchBooks();
    } catch (error) {
      setDateModal({ isOpen: false, bookId: null, date: "" });
      triggerModal("Submission Failed", "Unable to process borrow request. Please ensure you haven't already applied for this copy.", "error");
    }
  };

  const borrowedTotalPages = Math.ceil(borrowedBooks.length / PAGE_SIZE);
  const paginatedBorrowed = borrowedBooks.slice((borrowedPage - 1) * PAGE_SIZE, borrowedPage * PAGE_SIZE);

  const availableTotalPages = Math.ceil(books.length / PAGE_SIZE);
  const paginatedAvailable = books.slice((availablePage - 1) * PAGE_SIZE, availablePage * PAGE_SIZE);

  const showBorrowed = filter === "all" || filter === "borrowed";
  const showAvailable = filter === "all" || filter === "available";

  return (
    <div className="shelf-page-container">
      <header className="shelf-hero">
        <div className="hero-tag">Community Hub</div>
        <h1>The Borrow Shelf</h1>
        <p>Browse through shared literature records available right now within your circle.</p>
      </header>

      <main className="shelf-section">

        <div className="shelf-filter-tabs">
          {["all", "borrowed", "available"].map((f) => (
            <button
              key={f}
              className={`shelf-filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f === "borrowed" ? "📚 Borrowed" : "🔖 Available"}
            </button>
          ))}
        </div>

        {showBorrowed && (
          <>
            <div className="shelf-meta-bar">
              <h3>📚 My Borrowed Books ({borrowedBooks.length})</h3>
            </div>

            {borrowedBooks.length === 0 ? (
              <div className="empty-shelf-card">
                <div className="empty-shelf-icon">📭</div>
                <h4>No Borrowed Books</h4>
                <p>You have no approved borrowed books at the moment.</p>
              </div>
            ) : (
              <>
                <div className="shelf-books-grid">
                  {paginatedBorrowed.map((req) => (
                    <div key={req._id} className="premium-book-item">
                      <div className="book-card-accent borrowed-accent">
                        {req.book?.image
                          ? <img src={`http://localhost:5000${req.book.image}`} alt={req.book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <span className="floating-book-icon">📗</span>
                        }
                        {req.book?.genre && <span className="genre-pill">{req.book.genre}</span>}
                      </div>
                      <div className="book-card-body">
                        <h3 className="item-title">{req.book?.title || "Untitled"}</h3>
                        <div className="item-metadata-stack">
                          <p className="meta-row text-author">
                            <span className="row-label">Author</span>
                            <strong className="row-value">{req.book?.author || "Unknown"}</strong>
                          </p>
                          <p className="meta-row">
                            <span className="row-label">Return By</span>
                            <span className="status-approved-badge">
                              {req.approvedDate ? new Date(req.approvedDate).toLocaleDateString() : "✓ Approved"}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="book-card-footer">
                        <button
                          className="creative-borrow-btn"
                          style={{ background: "#ef4444" }}
                          onClick={() => setConfirmModal({ isOpen: true, requestId: req._id })}
                        >
                          Return Book
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="shelf-arrow-pagination">
                  <button className="shelf-arrow-btn" disabled={borrowedPage === 1} onClick={() => setBorrowedPage(borrowedPage - 1)}>←</button>
                  <span className="shelf-page-info">{borrowedPage} / {borrowedTotalPages}</span>
                  <button className="shelf-arrow-btn" disabled={borrowedPage === borrowedTotalPages} onClick={() => setBorrowedPage(borrowedPage + 1)}>→</button>
                </div>
              </>
            )}
          </>
        )}

        {filter === "all" && (
          <div className="shelf-divider">
            <span>Available to Borrow</span>
          </div>
        )}

        {showAvailable && (
          <>
            <div className="shelf-meta-bar">
              <h3>🔖 Available Titles ({books.length})</h3>
            </div>

            {books.length === 0 ? (
              <div className="empty-shelf-card">
                <div className="empty-shelf-icon">🍂</div>
                <h4>Shelf is Bare!</h4>
                <p>No titles are currently marked as available for borrowing.</p>
              </div>
            ) : (
              <>
                <div className="shelf-books-grid">
                  {paginatedAvailable.map((book) => (
                    <div key={book._id} className="premium-book-item">
                      <div className="book-card-accent">
                        {book.image
                          ? <img src={`http://localhost:5000${book.image}`} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <span className="floating-book-icon">📖</span>
                        }
                        {book.genre && <span className="genre-pill">{book.genre}</span>}
                      </div>
                      <div className="book-card-body">
                        <h3 className="item-title">{book.title}</h3>
                        <div className="item-metadata-stack">
                          <p className="meta-row text-author">
                            <span className="row-label">Author</span>
                            <strong className="row-value">{book.author || "Unknown Artist"}</strong>
                          </p>
                          <p className="meta-row text-owner">
                            <span className="row-label">Lender</span>
                            <span className="owner-badge">👤 {book.owner?.name || "Anonymous"}</span>
                          </p>
                        </div>
                      </div>
                      <div className="book-card-footer">
                        {(() => {
                          const rejectedSecsAgo = book.rejectedAt ? Math.floor((now - new Date(book.rejectedAt).getTime()) / 1000) : null;
                          const isRejectedLocked = rejectedSecsAgo !== null && rejectedSecsAgo < 60;
                          const secsLeft = isRejectedLocked ? 3600 - rejectedSecsAgo : 0;
                          if (isRejectedLocked) {
                            return (
                              <>
                                <button className="creative-borrow-btn" disabled style={{ opacity: 0.5, cursor: "not-allowed", background: "#ef4444" }}>
                                  Request Rejected
                                </button>
                                <p className="rejection-msg">Request was rejected by owner.</p>
                              </>
                            );
                          }
                          return (
                            <button
                              className="creative-borrow-btn"
                              onClick={() => book.request === 0 && openDateModal(book._id)}
                              disabled={book.request === 1}
                              style={{ opacity: book.request === 1 ? 0.5 : 1, cursor: book.request === 1 ? "not-allowed" : "pointer" }}
                            >
                              {book.request === 1 ? "Request Sent" : "Request Borrow"}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="shelf-arrow-pagination">
                  <button className="shelf-arrow-btn" disabled={availablePage === 1} onClick={() => setAvailablePage(availablePage - 1)}>←</button>
                  <span className="shelf-page-info">{availablePage} / {availableTotalPages}</span>
                  <button className="shelf-arrow-btn" disabled={availablePage === availableTotalPages} onClick={() => setAvailablePage(availablePage + 1)}>→</button>
                </div>
              </>
            )}
          </>
        )}
      </main>

      {confirmModal.isOpen && (
        <div className="shelf-modal-overlay" onClick={() => setConfirmModal({ isOpen: false, requestId: null })}>
          <div className="shelf-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="status-graphic-circle" style={{ background: "#fef2f2" }}>📦</div>
            <h3>Return Book?</h3>
            <p>Are you sure you want to return this book?</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button className="shelf-modal-dismiss" style={{ background: "#f1f5f9", color: "#1e293b" }} onClick={() => setConfirmModal({ isOpen: false, requestId: null })}>No</button>
              <button className="shelf-modal-dismiss" onClick={() => returnBook(confirmModal.requestId)}>Yes, Return</button>
            </div>
          </div>
        </div>
      )}

      {dateModal.isOpen && (
        <div className="shelf-modal-overlay" onClick={() => setDateModal({ isOpen: false, bookId: null, date: "" })}>
          <div className="shelf-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="status-graphic-circle" style={{ background: "#eff6ff" }}>📅</div>
            <h3>Select Return Date</h3>
            <p>Choose a date by which you will return this book.</p>
            <input type="date" className="date-picker-input" value={dateModal.date} min={new Date().toISOString().split("T")[0]} onChange={(e) => setDateModal({ ...dateModal, date: e.target.value })} />
            <button className="shelf-modal-dismiss" onClick={submitBorrowRequest}>Send Request</button>
          </div>
        </div>
      )}

      {modalConfig.isOpen && (
        <div className="shelf-modal-overlay" onClick={closeModal}>
          <div className="shelf-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className={`status-graphic-circle ${modalConfig.type}`}>
              {modalConfig.type === "success" ? "✨" : "⚠️"}
            </div>
            <h3>{modalConfig.title}</h3>
            <p>{modalConfig.message}</p>
            <button className="shelf-modal-dismiss" onClick={closeModal}>Return to Catalog</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Shelf;
