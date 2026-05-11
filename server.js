const path = require("path");
const express = require("express");
const cors = require("cors");
const { fetchRules, saveRule } = require("./db");
const { runRulesOnText } = require("./runRules");

const app = express();
const PORT = process.env.PORT || 3000;

const uiFolder = path.join(__dirname, "client", "dist");

app.use(cors());
app.use(express.json());
app.use(express.static(uiFolder));

app.get("/api/rules", (req, res) => {
  try {
    res.json(fetchRules());
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/rules", (req, res) => {
  try {
    const {
      keyword,
      matchType,
      actionType,
      highlightColor,
      tooltipLabel,
    } = req.body || {};

    if (!keyword || typeof keyword !== "string") {
      return res.status(400).json({ error: "keyword is required" });
    }
    const okKind = ["contains", "startsWith", "exact"];
    if (!okKind.includes(matchType)) {
      return res.status(400).json({ error: "invalid matchType" });
    }
    const okAction = ["highlight", "tooltip"];
    if (!okAction.includes(actionType)) {
      return res.status(400).json({ error: "invalid actionType" });
    }
    if (actionType === "highlight" && !highlightColor) {
      return res.status(400).json({ error: "highlightColor is required for highlight" });
    }
    if (actionType === "tooltip" && !tooltipLabel) {
      return res.status(400).json({ error: "tooltipLabel is required for tooltip" });
    }

    const rule = saveRule({
      keyword: keyword.trim(),
      matchType,
      actionType,
      highlightColor: highlightColor || null,
      tooltipLabel: tooltipLabel || null,
    });
    res.status(201).json(rule);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post("/api/process", (req, res) => {
  try {
    const { text } = req.body || {};
    if (text === undefined || typeof text !== "string") {
      return res.status(400).json({ error: "text must be a string" });
    }
    const rules = fetchRules();
    const result = runRulesOnText(text, rules);
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT}`);
});
