import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [userDetails, setUserDetails] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("No token found. Please login first.");
          setTimeout(() => navigate("/login"), 2000);
          return;
        }

        const response = await fetch("http://localhost:3000/api/user", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 403) {
            setError("Session expired. Please login again.");
            localStorage.removeItem("token");
            setTimeout(() => navigate("/login"), 2000);
            return;
          }
          setError(data.message || "Failed to fetch user details");
          return;
        }

        setUserDetails(data.user || data);
        console.log("User details:", data);
      } catch (err) {
        setError("An error occurred while fetching user details.");
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch("http://localhost:3000/api/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (err) {
      console.log("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h1>Loading...</h1>
      </div>
    );
  }

  if (error && !userDetails) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h1 style={{ color: "red" }}>{error}</h1>
      </div>
    );
  }

  const countryMap = {
    101: "India",
    102: "USA",
    103: "Japan",
  };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Home</h1>
        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {userDetails ? (
        <div>
          <h2>Welcome, {userDetails.full_name || userDetails.username}! 👋</h2>
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              backgroundColor: "#f9f9f9",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Your Profile Information</h3>
            <div style={{ lineHeight: "2" }}>
              <p>
                <strong>Full Name:</strong> {userDetails.full_name}
              </p>
              <p>
                <strong>Username:</strong> {userDetails.username}
              </p>
              <p>
                <strong>Email:</strong> {userDetails.email_id}
              </p>
              <p>
                <strong>Mobile Number:</strong> {userDetails.mobile_number}
              </p>
              <p>
                <strong>Country:</strong>{" "}
                {countryMap[userDetails.country_row_id] ||
                  userDetails.country_row_id}
              </p>
              {userDetails.referral_id && (
                <p>
                  <strong>Referral ID:</strong> {userDetails.referral_id}
                </p>
              )}
              <p>
                <strong>User ID:</strong> {userDetails.id}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <p>No user details available</p>
      )}
    </div>
  );
}
