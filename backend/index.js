import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import cors from "cors";
const app = express();
dotenv.config();
import db from "./src/db.js";
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

app.post("/api/register", async (req, res) => {
  try {
    const {
      full_name,
      username,
      referral_id,
      email_id,
      country_row_id,
      mobile_number,
      password,
    } = req.body;

    if (
      !full_name ||
      !username ||
      !email_id ||
      !country_row_id ||
      !mobile_number ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: "All required fields are missing" });
    }

    const connection = await db.getConnection();
    const [existingUser] = await connection.execute(
      "SELECT * FROM users WHERE username = ? OR email_id = ?",
      [username, email_id],
    );

    if (existingUser.length > 0) {
      connection.release();
      return res
        .status(409)
        .json({ message: "Username or email already exists" });
    }

    const [result] = await connection.execute(
      "INSERT INTO users (full_name, username, referral_id, email_id, country_row_id, mobile_number, password) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        full_name,
        username,
        referral_id || null,
        email_id,
        country_row_id,
        mobile_number,
        password,
      ],
    );

    connection.release();

    res.status(201).json({
      message: "User registered successfully",
      userId: result.insertId,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username or email and password are required" });
    }

    const connection = await db.getConnection();
    const [user] = await connection.execute(
      "SELECT * FROM users WHERE (username = ? OR email_id = ?) AND password = ?",
      [username, username, password],
    );

    connection.release();

    if (user.length === 0) {
      return res
        .status(401)
        .json({ message: "Invalid username/email or password" });
    }

    const userData = user[0];

    // Generate JWT token
    const token = jwt.sign(
      {
        id: userData.id,
        username: userData.username,
        email: userData.email_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({
      message: "Login successful",
      token: token,
      user: {
        id: userData.id,
        full_name: userData.full_name,
        username: userData.username,
        email_id: userData.email_id,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/user", verifyToken, async (req, res) => {
  try {
    const connection = await db.getConnection();
    const [user] = await connection.execute(
      "SELECT id, full_name, username, email_id, country_row_id, mobile_number, referral_id FROM users WHERE id = ?",
      [req.userId],
    );

    connection.release();

    if (user.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User details fetched successfully",
      user: user[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(process.env.PORT || PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
