/**
 * Factory that builds the 4 controller functions (add / list / dates)
 * for a given Mongoose Card model. Each of the 4 cards gets its own
 * router built from this factory -> "4 different routes for all".
 */

function getTodayDateStr() {
  // YYYY-MM-DD in server local time
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getCurrentTimeStr() {
  // HH:MM in server local time
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

function buildCardController(Model) {
  // POST / (admin only) - feed a new time:number entry
  async function addEntry(req, res) {
    try {
      const { time, number, date } = req.body;

      if (!time || number === undefined || number === null) {
        return res.status(400).json({ message: "'time' and 'number' are required." });
      }
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
        return res.status(400).json({ message: "'time' must be in HH:MM 24-hour format." });
      }
      if (isNaN(Number(number))) {
        return res.status(400).json({ message: "'number' must be numeric." });
      }

      const entryDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : getTodayDateStr();

      const entry = await Model.create({
        time,
        number: Number(number),
        date: entryDate,
      });

      res.status(201).json(entry);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  // GET /?date=YYYY-MM-DD  (public, no auth)
  // - defaults to today
  // - for today: only entries whose time has already passed are returned (live reveal)
  // - for a past date: the full day's data is returned (day is over, nothing to hide)
  // - a future date returns nothing (no peeking at unscheduled data)
  async function getEntries(req, res) {
    try {
      const today = getTodayDateStr();
      const requestedDate = req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
        ? req.query.date
        : today;

      let query = { date: requestedDate };

      if (requestedDate === today) {
        const currentTime = getCurrentTimeStr();
        query.time = { $lte: currentTime };
      } else if (requestedDate > today) {
        return res.json({ date: requestedDate, isToday: false, entries: [] });
      }

      const entries = await Model.find(query).sort({ time: 1 });
      res.json({ date: requestedDate, isToday: requestedDate === today, entries });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  // GET /all?date=YYYY-MM-DD (admin only) - full unfiltered day data, including
  // entries whose scheduled time hasn't arrived yet (so admin can verify what they fed)
  async function getEntriesAdmin(req, res) {
    try {
      const requestedDate = req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
        ? req.query.date
        : getTodayDateStr();

      const entries = await Model.find({ date: requestedDate }).sort({ time: 1 });
      res.json({ date: requestedDate, entries });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  // GET /dates - distinct list of days that have any data, newest first
  async function getDates(req, res) {
    try {
      const dates = await Model.distinct("date");
      dates.sort((a, b) => (a < b ? 1 : -1));
      res.json({ dates });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  // PATCH /:id (admin only) - edit an existing entry's time / number / date
  async function updateEntry(req, res) {
    try {
      const { id } = req.params;
      const { time, number, date } = req.body;

      const update = {};
      if (time !== undefined) {
        if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
          return res.status(400).json({ message: "'time' must be in HH:MM 24-hour format." });
        }
        update.time = time;
      }
      if (number !== undefined) {
        if (isNaN(Number(number))) {
          return res.status(400).json({ message: "'number' must be numeric." });
        }
        update.number = Number(number);
      }
      if (date !== undefined) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return res.status(400).json({ message: "'date' must be in YYYY-MM-DD format." });
        }
        update.date = date;
      }

      if (Object.keys(update).length === 0) {
        return res.status(400).json({ message: "Nothing to update." });
      }

      const entry = await Model.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
      });

      if (!entry) {
        return res.status(404).json({ message: "Entry not found." });
      }

      res.json(entry);
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  // DELETE /:id (admin only) - permanently remove an entry
  async function deleteEntry(req, res) {
    try {
      const { id } = req.params;
      const entry = await Model.findByIdAndDelete(id);

      if (!entry) {
        return res.status(404).json({ message: "Entry not found." });
      }

      res.json({ message: "Entry deleted.", entry });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  return { addEntry, getEntries, getEntriesAdmin, getDates, updateEntry, deleteEntry };
}

module.exports = buildCardController;
