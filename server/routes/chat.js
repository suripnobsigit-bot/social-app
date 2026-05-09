const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// KIRIM PESAN
router.post("/send", async (req, res) => {
  if (!req.session.user) {
    return res.json({ error: "Belum login" });
  }

  const { to, text } = req.body;

  await Message.create({
    from: req.session.user,
    to,
    text
  });

  res.json({ message: "Pesan terkirim" });
});

// AMBIL CHAT
router.get("/:user", async (req, res) => {
  const me = req.session.user;
  const other = req.params.user;

  if (!me) return res.json({ error: "Belum login" });

  const chat = await Message.find({
    $or: [
      { from: me, to: other },
      { from: other, to: me }
    ]
  }).sort({ time: 1 });

  res.json(chat);
});

module.exports = router;