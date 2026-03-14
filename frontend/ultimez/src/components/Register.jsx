// i want all thes efields in the register page :
// {
//   "full_name":"jhon",
//   "username":"jhon",
//   "referral_id" :"developer",
//   "email_id":"jhon@tgmail.com",
//   "country_row_id":"101",
//   "mobile_number":"8798568912",
//   "password":"123123"
// } refereal code is optional field and country_row_id is dropdown with 3 options 101,102,103

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    referral_id: "",
    email_id: "",
    country_row_id: "",
    mobile_number: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    if (!formData.full_name.trim()) {
      setError("Full Name is required");
      return false;
    }
    if (!formData.username.trim()) {
      setError("Username is required");
      return false;
    }
    if (!formData.email_id.trim()) {
      setError("Email is required");
      return false;
    }
    if (!/^\w+@[^\s@]+\.[^\s@]+$/.test(formData.email_id)) {
      setError("Invalid email format");
      return false;
    }
    if (!formData.country_row_id) {
      setError("Please select a country");
      return false;
    }
    if (!formData.mobile_number.trim()) {
      setError("Mobile number is required");
      return false;
    }
    if (!/^\d{10}$/.test(formData.mobile_number)) {
      setError("Mobile number must be 10 digits");
      return false;
    }
    if (!formData.password.trim()) {
      setError("Password is required");
      return false;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:3000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed");
        return;
      }

      setSuccess("Registration successful! Redirecting to login...");
      console.log("Registration successful:", data);

      setFormData({
        full_name: "",
        username: "",
        referral_id: "",
        email_id: "",
        country_row_id: "",
        mobile_number: "",
        password: "",
      });
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    boxSizing: "border-box",
    fontSize: "14px",
  };

  const buttonStyle = {
    width: "100%",
    padding: "10px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: loading ? "not-allowed" : "pointer",
    fontSize: "16px",
    opacity: loading ? 0.6 : 1,
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto" }}>
      <h1>Register</h1>
      {error && (
        <p
          style={{
            color: "red",
            backgroundColor: "#ffe6e6",
            padding: "10px",
            borderRadius: "4px",
          }}
        >
          {error}
        </p>
      )}
      {success && (
        <p
          style={{
            color: "green",
            backgroundColor: "#e6ffe6",
            padding: "10px",
            borderRadius: "4px",
          }}
        >
          {success}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleRegister();
        }}
      >
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={handleChange}
          style={inputStyle}
        />
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          style={inputStyle}
        />
        <input
          type="text"
          name="referral_id"
          placeholder="Referral ID (optional)"
          value={formData.referral_id}
          onChange={handleChange}
          style={inputStyle}
        />
        <input
          type="email"
          name="email_id"
          placeholder="Email ID"
          value={formData.email_id}
          onChange={handleChange}
          style={inputStyle}
        />
        <select
          name="country_row_id"
          value={formData.country_row_id}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="">Select Country</option>
          <option value="101">India</option>
          <option value="102">USA</option>
          <option value="103">Japan</option>
        </select>
        <input
          type="text"
          name="mobile_number"
          placeholder="Mobile Number"
          value={formData.mobile_number}
          onChange={handleChange}
          style={inputStyle}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          style={inputStyle}
        />
        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
      <p style={{ marginTop: "15px", textAlign: "center" }}>
        Already have an account?{" "}
        <a href="/login" style={{ color: "#007bff", textDecoration: "none" }}>
          Login here
        </a>
      </p>
    </div>
  );
}
