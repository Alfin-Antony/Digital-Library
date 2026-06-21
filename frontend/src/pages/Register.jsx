import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "",
  });

  const triggerModal = (title, message, type) => {
    setModalConfig({ isOpen: true, title, message, type });
  };

  const closeModal = () => {
    setModalConfig({ isOpen: false, title: "", message: "", type: "" });
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateField = (field, value) => {
    switch (field) {
      case "name":
        return value.trim() === "" ? "Full name is required." : "";
      case "email":
        if (value.trim() === "") return "Email address is required.";
        if (!isValidEmail(value))
          return "Enter a valid email (e.g. user@example.com).";
        return "";
      case "password":
        if (value === "") return "Password is required.";
        if (value.length < 8) return "At least 8 characters required.";
        if (!/[A-Z]/.test(value))
          return "Must contain at least 1 uppercase letter.";
        if (!/[a-z]/.test(value))
          return "Must contain at least 1 lowercase letter.";
        if (!/[0-9]/.test(value)) return "Must contain at least 1 number.";
        return "";
      case "confirmPassword":
        if (value === "") return "Please confirm your password.";
        if (value !== form.password) return "Passwords do not match.";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
    setErrors({ ...errors, [field]: validateField(field, value) });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && !selectedFile.type.startsWith("image/")) {
      setErrors({
        ...errors,
        photo: "Please upload a valid image (PNG, JPG, JPEG).",
      });
      e.target.value = null;
      setPhoto(null);
      return;
    }
    setErrors({ ...errors, photo: "" });
    setPhoto(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      password: validateField("password", form.password),
      confirmPassword: validateField("confirmPassword", form.confirmPassword),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some((err) => err !== "")) return;

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("password", form.password);
      if (photo) formData.append("photo", photo);

      await API.post("/auth/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      triggerModal(
        "Account Forged!",
        "Your credential profile has been safely saved to the community registry. Welcome aboard!",
        "success",
      );
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.log(error);
      triggerModal(
        "Registration Failed",
        "This identity email may already be linked to an active reader account. Please check your credentials.",
        "error",
      );
    }
  };

  return (
    <div className="auth-split-wrapper">
      <div className="auth-brand-side">
        <div className="brand-overlay-content">
          <div className="floating-logo">📚</div>
          <h2>Join the Circle.</h2>
          <p>
            Unlock hundreds of shared literature archives, trace borrow request
            queue systems, and trade access loops safely within a centralized
            community ledger.
          </p>
          <div className="brand-graphic-badge">
            ✨ Community Driven Marketplace
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="creative-form-card">
          <div className="form-card-header">
            <h2>Create Account</h2>
            <p>
              Fill out the parameters below to verify your administrative
              platform login.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="premium-inputs-form">
            <div className="input-group-field">
              <label className="field-descriptor-tag">Full Name</label>
              <div
                className={`input-with-icon ${errors.name ? "field-error" : ""}`}
              >
                <span className="field-inner-icon">👤</span>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
              </div>
              {errors.name && (
                <span className="field-error-msg">{errors.name}</span>
              )}
            </div>

            <div className="input-group-field">
              <label className="field-descriptor-tag">Email Address</label>
              <div
                className={`input-with-icon ${errors.email ? "field-error" : ""}`}
              >
                <span className="field-inner-icon">✉️</span>
                <input
                  type="text"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>
              {errors.email && (
                <span className="field-error-msg">{errors.email}</span>
              )}
            </div>

            <div className="input-group-field">
              <label className="field-descriptor-tag">Secure Password</label>
              <div
                className={`input-with-icon ${errors.password ? "field-error" : ""}`}
              >
                <span className="field-inner-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"} // Dynamic type switching
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                />
                <button
                  type="button" // Critical to prevent accidental form submissions
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.password && (
                <span className="field-error-msg">{errors.password}</span>
              )}
            </div>

            <div className="input-group-field">
              <label className="field-descriptor-tag">Confirm Password</label>
              <div
                className={`input-with-icon ${errors.confirmPassword ? "field-error" : ""}`}
              >
                <span className="field-inner-icon">🛡️</span>
                <input
                  type={showConfirmPassword ? "text" : "password"} // Dynamic type switching
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    handleChange("confirmPassword", e.target.value)
                  }
                />
                <button
                  type="button" // Critical to prevent accidental form submissions
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="field-error-msg">
                  {errors.confirmPassword}
                </span>
              )}
            </div>

            <div className="input-group-field">
              <label className="field-descriptor-tag">Profile Picture</label>
              <div className="custom-file-upload-wrapper">
                <input
                  type="file"
                  id="photo-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden-file-input"
                />
                <label
                  htmlFor="photo-upload"
                  className="file-upload-trigger-label"
                >
                  <span className="upload-icon">📷</span>
                  {photo ? (
                    <span className="file-name-tag">{photo.name}</span>
                  ) : (
                    <span>Choose image file...</span>
                  )}
                </label>
              </div>
              {errors.photo && (
                <span className="field-error-msg">{errors.photo}</span>
              )}
            </div>

            <button type="submit" className="creative-submit-btn">
              Initialize Account Profile
            </button>

            <button
              type="button"
              className="login-redirect-btn"
              onClick={() => navigate("/")}
            >
              Already have an account? Login
            </button>
          </form>
        </div>
      </div>

      {modalConfig.isOpen && (
        <div className="auth-modal-overlay" onClick={closeModal}>
          <div className="auth-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className={`status-graphic-ring ${modalConfig.type}`}>
              {modalConfig.type === "success" ? "✨" : "⚠️"}
            </div>
            <h3>{modalConfig.title}</h3>
            <p>{modalConfig.message}</p>
            <button className="auth-modal-dismiss" onClick={closeModal}>
              Acknowledge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;
