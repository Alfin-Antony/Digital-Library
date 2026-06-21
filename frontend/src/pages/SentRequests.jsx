import { useEffect, useState } from "react";
import API from "../services/api";

function SentRequests() {

  const [requests, setRequests] =
  useState([]);

  useEffect(() => {

    fetchRequests();

  }, []);

  const fetchRequests = async () => {

    const res =
    await API.get(
      "/requests/sent"
    );

    setRequests(res.data);

  };

  return (

    <div className="requests-page">

      <h1>My Borrow Requests</h1>

      {requests.map((request) => (

        <div
          key={request._id}
          className="request-card"
        >

          <h2>
            {request.book?.title}
          </h2>

          <p>
            Owner :
            {" "}
            {request.owner?.name}
          </p>

          <p>
            Status :
            {" "}
            {request.status}
          </p>

        </div>

      ))}

    </div>

  );
}

export default SentRequests;