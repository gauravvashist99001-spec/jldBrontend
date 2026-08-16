const mongoose = require("mongoose");

/**
 * Shared schema for all 4 "card" collections.
 * Each entry = one piece of data an admin feeds in:
 *   - time   : "HH:MM" (24hr, e.g. "11:00") -> when it should start showing
 *   - number : the number to display
 *   - date   : "YYYY-MM-DD" -> which calendar day this entry belongs to
 * Entries are never auto-deleted. They just become "visible" once
 * the current clock time (on that entry's date, if it's today) has
 * passed the entry's `time`.
 */
function buildCardEntrySchema() {
  return new mongoose.Schema(
    {
      time: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):([0-5]\d)$/, // HH:MM 24hr
      },
      number: {
        type: Number,
        required: true,
      },
      date: {
        type: String, // YYYY-MM-DD
        required: true,
        index: true,
      },
    },
    { timestamps: true }
  );
}

module.exports = buildCardEntrySchema;
