const { Router } = require("express");
const upload = require("../middleware/upload");
const { x402Auth } = require("../middleware/x402Auth");
const { verifyFile, getCertificate } = require("../controllers/verifyController");

const router = Router();

/* POST /api/verify — upload + pay + analyse + register */
router.post("/verify", upload.single("file"), x402Auth, verifyFile);

/* GET /api/certificate/:hash — public certificate lookup */
router.get("/certificate/:hash", getCertificate);

module.exports = router;
