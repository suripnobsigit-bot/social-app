const express = require("express");
const router = express.Router();

// 🔥 ambil dari store (shared)
const locations = require("./locationStore");

router.post("/", (req, res) => {
  if (!req.session.user) {
    return res.json({ error: "Belum login" });
  }

  const { lat, lng } = req.body;

  locations[req.session.user] = { lat, lng };

  res.json({ message: "Lokasi tersimpan" });
});

router.get("/", (req, res) => {
  res.json(locations);
});

module.exports = router;