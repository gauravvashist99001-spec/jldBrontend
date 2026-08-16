const express = require("express");
const buildCardController = require("../controllers/cardControllerFactory");
const requireAdminAuth = require("../middleware/authMiddleware");

/**
 * Builds a router for one card's Model.
 * Public:  GET /            (time-gated "live" data for a given/today date)
 * Public:  GET /dates       (list of days that have data - for the date picker)
 * Admin:   GET /all         (full raw day data, no time-gating)
 * Admin:   POST /           (feed a new time:number entry)
 * Admin:   PATCH /:id       (edit an existing entry)
 * Admin:   DELETE /:id      (permanently remove an entry)
 */
function buildCardRouter(Model) {
  const router = express.Router();
  const { addEntry, getEntries, getEntriesAdmin, getDates, updateEntry, deleteEntry } =
    buildCardController(Model);

  router.get("/", getEntries);
  router.get("/dates", getDates);
  router.get("/all", requireAdminAuth, getEntriesAdmin);
  router.post("/", requireAdminAuth, addEntry);
  router.patch("/:id", requireAdminAuth, updateEntry);
  router.delete("/:id", requireAdminAuth, deleteEntry);

  return router;
}

module.exports = buildCardRouter;
