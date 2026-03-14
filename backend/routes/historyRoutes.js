const { Router } = require("express");
const { getHistory, getStats } = require("../controllers/historyController");

const router = Router();

/* GET /api/history/:address — past registrations for a wallet */
router.get("/history/:address", getHistory);

/* GET /api/stats — contract-level statistics */
router.get("/stats", getStats);

module.exports = router;
