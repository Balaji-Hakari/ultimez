import { Routes, Route, Link } from "react-router-dom";
import Register from "./components/Register";
import Login from "./components/Login";
import ProtectRoute from "./components/ProtectedRoute";
import Home from "./components/Home";
import "./App.css";

function App() {
  return (
    <>
      <main style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/Home" element={<ProtectRoute element={<Home />} />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
