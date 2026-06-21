import { useEffect, useState } from "react";
import API from "../services/api";
import "./Requests.css";

const PAGE_SIZE = 5;

function Requests() {
  const [requests, setRequests] = useState([]);
  const [page, setPage] = useState(1);
  const [approveModal, setApproveModal] = useState({ isOpen: false, requestId: null, requestedDate: null, date: "" });

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: ""
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const showModal = (title, message, type) => {
    setModalConfig({ isOpen: true, title, message, type });
  };

  const closeModal = () => {
    setModalConfig({ isOpen: false, title: "", message: "", type: "" });
  };

  const openApproveModal = (request) => {
    const prefill = request.requestedDate
      ? new Date(request.requestedDate).toISOString().split("T")[0]
      : "";
    setApproveModal({ isOpen: true, requestId: request._id, requestedDate: prefill, date: prefill });
  };

  const submitApprove = async () => {
    try {
      const response = await API.put(`/requests/${approveModal.requestId}/approve`, {
        approvedDate: approveModal.date || null
      });
      setApproveModal({ isOpen: false, requestId: null, requestedDate: null, date: "" });
      showModal("Action Successful", response.data.message || "The request has been approved.", "success");
      fetchRequests();
    } catch (error) {
      console.log(error);
      setApproveModal({ isOpen: false, requestId: null, requestedDate: null, date: "" });
      showModal("Action Failed", "Failed to approve request. Please try again.", "error");
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      const response = await API.put(`/requests/${requestId}/reject`);
      showModal("Action Successful", response.data.message || "The request has been rejected.", "success");
      fetchRequests();
    } catch (error) {
      console.log(error);
      showModal("Action Failed", "Failed to reject request. Please try again.", "error");
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests");
      setRequests(res.data);
      setPage(1);
    } catch (error) {
      console.log(error);
    }
  };

  const totalPages = Math.ceil(requests.length / PAGE_SIZE);
  const paginated = requests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="requests-page-container">
      <header className="requests-hero">
        <h1>Borrow Requests</h1>
        <p>Review, verify, and manage user book allocation requests dynamically from your central dashboard.</p>
      </header>

      <main className="requests-section">
        <div className="section-meta-header">
          <h3>Active Queue Logs ({requests.length})</h3>
        </div>

        {requests.length === 0 ? (
          <div className="empty-requests-state">
            <div className="empty-state-icon">✅</div>
            <h4>Inbox Clear!</h4>
            <p>No active borrow requests were found in the administration logs.</p>
          </div>
        ) : (
          <>
            <div className="requests-stack-layout">
              {paginated.map((request) => (
                <div key={request._id} className="request-dashboard-card">
                  <div className="request-card-details">
                    <div className="request-book-indicator">
                      {request.book?.image
                        ? <img src={`http://localhost:5000${request.book.image}`} alt={request.book.title} style={{ width: "56px", height: "56px", objectFit: "cover", borderRadius: "10px" }} />
                        : "📖"
                      }
                    </div>
                    <div className="request-text-info">
                      <h4 className="request-book-title">
                        {request.book?.title || "Untitled Book"}
                      </h4>
                      <p className="request-user-tag">
                        Requested By: <strong>{request.user?.name || "Unknown"}</strong>
                        <span className="meta-separator">•</span>
                        Email: <strong>{request.user?.email || "No Email"}</strong>
                      </p>
                      {request.requestedDate && (
                        <p className="request-user-tag">
                          Return By (Requested): <strong>{new Date(request.requestedDate).toLocaleDateString()}</strong>
                        </p>
                      )}
                      {request.approvedDate && (
                        <p className="request-user-tag">
                          Return By (Approved): <strong>{new Date(request.approvedDate).toLocaleDateString()}</strong>
                        </p>
                      )}
                      <div className="status-badge-container">
                        <span className={`status-badge ${request.status?.toLowerCase()}`}>
                          Status: {request.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {request.status === "Pending" && (
                    <div className="request-card-actions">
                      <button
                        className="action-control-btn reject-action-btn"
                        onClick={() => rejectRequest(request._id)}
                      >
                        ✕ Reject
                      </button>
                      <button
                        className="action-control-btn approve-action-btn"
                        onClick={() => openApproveModal(request)}
                      >
                        ✓ Approve
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {totalPages >= 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`page-btn ${p === page ? "active" : ""}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="page-btn"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {approveModal.isOpen && (
        <div className="modal-overlay" onClick={() => setApproveModal({ isOpen: false, requestId: null, requestedDate: null, date: "" })}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-status-icon" style={{ background: "#eff6ff" }}>📅</div>
            <h3>Confirm Return Date</h3>
            {approveModal.requestedDate && (
              <p>Requester will return by: <strong>{new Date(approveModal.requestedDate).toLocaleDateString()}</strong></p>
            )}
            <p style={{ color: "#64748b", fontSize: "13px" }}>You can keep the suggested return date or set a new one.</p>
            <input
              type="date"
              className="date-picker-input"
              value={approveModal.date}
              onChange={(e) => setApproveModal({ ...approveModal, date: e.target.value })}
            />
            <button className="modal-close-btn" onClick={submitApprove}>
              Confirm Approval
            </button>
          </div>
        </div>
      )}

      {modalConfig.isOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className={`modal-status-icon ${modalConfig.type}`}>
              {modalConfig.type === "success" ? "✨" : "⚠️"}
            </div>
            <h3>{modalConfig.title}</h3>
            <p>{modalConfig.message}</p>
            <button className="modal-close-btn" onClick={closeModal}>
              Acknowledge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Requests;
