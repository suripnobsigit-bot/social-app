const express = require("express");
const router = express.Router();

// 🔥 IMPORT LOCATION (sementara kita share memory)
const locations = require("./locationStore");

// HITUNG JARAK (SIMPLE)
function distance(a, b) {
  const dx = a.lat - b.lat;
  const dy = a.lng - b.lng;
  return Math.sqrt(dx * dx + dy * dy);
}

// GET USER TERDEKAT
router.get("/", (req, res) => {
  const me = req.session.user;

  if (!me) return res.json({ error: "Belum login" });

  const myLoc = locations[me];
  if (!myLoc) return res.json({ error: "Lokasi belum ada" });

  let result = [];

  for (let user in locations) {
    if (user !== me) {
      result.push({
        user,
        jarak: distance(myLoc, locations[user])
      });
    }
  }

  res.json(result);
});

module.exports = router;