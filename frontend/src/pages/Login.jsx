import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [modal, setModal] = useState({ isOpen: false, title: "", message: "", type: "" });

  const showModal = (title, message, type) => setModal({ isOpen: true, title, message, type });
  const closeModal = () => setModal({ isOpen: false, title: "", message: "", type: "" });

  useEffect(() => {
    if (sessionStorage.getItem("token")) {
      navigate("/books", { replace: true });
    }
  }, []);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(form.email)) {
      showModal("Invalid Email Format", "The email address you entered is not in the correct format. Please use a valid format like user@example.com.", "error");
      return;
    }
    try {
      const res = await API.post("/auth/login", form);
      sessionStorage.setItem("token", res.data.token);
      navigate("/books", { replace: true });
    } catch (error) {
      showModal("Login Failed", error.response?.data?.message || "Invalid credentials. Please try again.", "error");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo">📚</div>
        <h2>Digital Library</h2>
        <p className="subtitle">Login to access your library account</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>

        <div className="divider">
          <span>OR</span>
        </div>

        <button
          className="register-btn"
          onClick={() => navigate("/register")}
        >
          Register Now
        </button>
      </div>

      {modal.isOpen && (
        <div className="login-modal-overlay" onClick={closeModal}>
          <div className="login-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className={`login-modal-icon ${modal.type}`}>
              {modal.type === "success" ? "✨" : "⚠️"}
            </div>
            <h3>{modal.title}</h3>
            <p>{modal.message}</p>
            <button className="login-modal-btn" onClick={closeModal}>Acknowledge</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;