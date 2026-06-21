import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Book";
import AddBook from "./pages/AddBook";
import Requests from "./pages/Requests";
import SentRequests from "./pages/SentRequests";
import Shelf from "./pages/Shelf";
import "./App.css";

function ProtectedRoute({ children }) {
  const token = sessionStorage.getItem("token");
  return token ? children : <Navigate to="/" replace />;
}

// Structural wrapper to monitor route changes and inject permanent layouts dynamically
function AppLayout() {
  const location = useLocation();

  // Define screens that should not render structural layout bars (e.g. login/registration)
  const isAuthPage =
    location.pathname === "/" ||
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {/* Structural layout navbar is injected only for application interior views */}
      {!isAuthPage && <Header />}

      {/* Primary dynamic screen viewer */}
      <div style={{ flex: 1, width: "100%" }}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/books" element={<ProtectedRoute><Books /></ProtectedRoute>} />
          <Route path="/add-book" element={<ProtectedRoute><AddBook /></ProtectedRoute>} />
          <Route path="/requests" element={<ProtectedRoute><Requests /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute><SentRequests /></ProtectedRoute>} />
          <Route path="/shelf" element={<ProtectedRoute><Shelf /></ProtectedRoute>} />
        </Routes>
      </div>

      {/* Structural footer component pinned to the screen bottom */}
      {!isAuthPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
