const express = require("express");
const router = express.Router();

// 🔥 SIMULASI DATABASE USER
let users = [];

// REGISTER
router.post("/register", (req, res) => {
  const { username, password } = req.body;

  const cek = users.find(u => u.username === username);
  if (cek) return res.json({ error: "User sudah ada" });

  users.push({ username, password });

  res.json({ message: "Register sukses" });
});

// LOGIN
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);

  if (!user) return res.json({ error: "User tidak ditemukan" });

  if (user.password !== password) {
    return res.json({ error: "Password salah" });
  }

  req.session.user = user.username;

  res.json({ message: "Login sukses" });
});

// CEK LOGIN
router.get("/me", (req, res) => {
  if (!req.session.user) {
    return res.json({ error: "Belum login" });
  }

  res.json({ user: req.session.user });
});

// LOGOUT
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logout" });
});

module.exports = router;