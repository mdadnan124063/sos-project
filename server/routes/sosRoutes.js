const express = require("express");
const router = express.Router();
const Sos = require("../models/Sos");
const auth = require("../middleware/authMiddleware");

// OPTIONAL SMS (agar file hai to chalega)
let sendSMS;
try {
  sendSMS = require("../utils/sendSMS");
} catch {
  console.log("SMS not configured");
}

// 🟢 CREATE SOS
router.post("/", auth, async (req, res) => {
  try {
    const sosData = new Sos(req.body);
    await sosData.save();

    // 📩 SMS (DEMO SAFE)
    if (sendSMS) {
      for (let c of req.body.contacts) {
        if (c.number) {
          await sendSMS(
            c.number,
            `🚨 EMERGENCY ALERT!\nLocation:\n${req.body.location}`
          );
        }
      }
    }

    res.json({
      success: true,
      message: "SOS saved successfully",
      data: sosData
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// 🟢 GET ALL
router.get("/", auth, async (req, res) => {
  try {
    const data = await Sos.find().sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 🟢 DELETE
router.delete("/:id", auth, async (req, res) => {
  try {
    await Sos.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;