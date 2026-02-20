// Simple “AI summary” service (advanced version will call real LLM later)
function summarizeNote(note) {
  const text = (note || "").trim();
  if (!text) return "";

  // naive summary: first 20 words
  const words = text.split(/\s+/).slice(0, 20);
  return words.join(" ");
}

module.exports = { summarizeNote };
