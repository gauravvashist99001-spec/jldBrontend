const mongoose = require("mongoose");
const buildCardEntrySchema = require("./cardEntrySchema");

const schema = buildCardEntrySchema();

// Separate physical collection per card, as requested (4 models, 4 routes)
module.exports = mongoose.model("Card4Entry", schema, "card4_entries");
