import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AddBook.css";

function AddBook() {
  const navigate = useNavigate();

  const [book, setBook] = useState({ title: "", author: "", genre: "" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", book.title);
      formData.append("author", book.author);
      formData.append("genre", book.genre);
      if (image) formData.append("image", image);

      await API.post("/books", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setShowDialog(true);
    } catch (error) {
      alert(error.response?.data?.message || "Error adding book");
    }
  };

  const handleDialogClose = () => {
    setShowDialog(false);
    navigate("/books");
  };

  return (
    <div className="form-page-container">
      <div className="form-card">
        <div className="form-header">
          <h2>Contribute to the Shelf</h2>
          <p>Fill out the metadata details below to publish a new catalog record.</p>
        </div>

        <form onSubmit={handleSubmit} className="creative-form">
          <div className="form-group">
            <label htmlFor="title">Book Title</label>
            <input
              id="title"
              type="text"
              placeholder="e.g., The Great Gatsby"
              value={book.title}
              onChange={(e) => setBook({ ...book, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="author">Author Name</label>
            <input
              id="author"
              type="text"
              placeholder="e.g., F. Scott Fitzgerald"
              value={book.author}
              onChange={(e) => setBook({ ...book, author: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="genre">Genre / Category</label>
            <input
              id="genre"
              type="text"
              placeholder="e.g., Fiction, Historical, Sci-Fi"
              value={book.genre}
              onChange={(e) => setBook({ ...book, genre: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Book Cover Image</label>
            <input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="file-input"
            />
            {preview && (
              <img src={preview} alt="Preview" className="image-preview" />
            )}
          </div>

          <div className="form-actions-row">
            <button type="button" className="cancel-btn" onClick={() => navigate("/books")}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Publish Book
            </button>
          </div>
        </form>
      </div>

      {showDialog && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon">✨</div>
            <h3>Success!</h3>
            <p><strong>{book.title}</strong> has been successfully archived and added to your digital library shelf collection.</p>
            <button className="modal-close-btn" onClick={handleDialogClose}>
              Back to Books
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddBook;
