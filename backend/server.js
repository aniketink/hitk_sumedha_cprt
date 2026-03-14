require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { errorHandler } = require("./middleware/errorHandler");
const verifyRoutes = require("./routes/verifyRoutes");
const historyRoutes = require("./routes/historyRoutes");

const app = express();
const PORT = process.env.PORT || 3001;

/* ── Middleware ── */
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

/* ── Health ── */
app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        service: "ArtChain API",
        timestamp: new Date().toISOString(),
        network: process.env.NETWORK_NAME || "localhost",
    });
});

/* ── Routes ── */
app.use("/api", verifyRoutes);
app.use("/api", historyRoutes);

/* ── 404 ── */
app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
});

/* ── Error handler ── */
app.use(errorHandler);

app.listen(PORT, () => {
    console.error(`\n  🔗 ArtChain API running on http://localhost:${PORT}`);
    console.error(`  📡 Network: ${process.env.NETWORK_NAME || "localhost"}`);
    console.error(`  🤖 OpenAI: ${process.env.OPENAI_API_KEY ? "configured" : "mock mode"}\n`);
});

module.exports = app;
