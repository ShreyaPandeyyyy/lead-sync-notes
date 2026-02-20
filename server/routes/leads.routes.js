const express = require("express");
const router = express.Router();

const {
  getLeads,
  createLead,
  getLeadNote,
  updateLeadNote,
  generateSummary,
} = require("../controllers/leads.controller");

router.get("/", getLeads);
router.post("/", createLead);

router.get("/:id/note", getLeadNote);
router.post("/:id/note", updateLeadNote);

router.post("/:id/generate-summary", generateSummary);

module.exports = router;
