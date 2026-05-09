const express = require("express");
const router = express.Router();

let users = [
  { username: "sigit", age: 25 },
  { username: "andi", age: 22 }
];

let onlineUsers = {};

// LOGIN SIMPEL
router.post("/login", (req, res) => {
  const { username } = req.body;
  req.session.user = username;
  onlineUsers[username] = true;

  res.json({ message: "Login sukses" });
});

// LOGOUT
router.get("/logout", (req, res) => {
  delete onlineUsers[req.session.user];
  req.session.destroy();
  res.redirect("/pages/login.html");
});

// GET USER
router.get("/", (req, res) => {
  res.json(users);
});

// STATUS
router.get("/status/:user", (req, res) => {
  const user = req.params.user;
  res.json({ online: !!onlineUsers[user] });
});

module.exports = router;