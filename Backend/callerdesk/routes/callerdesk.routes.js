const express = require("express");
const { connectCall } = require("../controllers/callerdesk.controller");

const router = express.Router();

router.post("/connect-call", connectCall);

module.exports = router;
