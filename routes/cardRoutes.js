const express = require("express");
const router = express.Router();

const buildCardRouter = require("./cardRouteFactory");
const Card1Entry = require("../models/Card1Entry");
const Card2Entry = require("../models/Card2Entry");
const Card3Entry = require("../models/Card3Entry");
const Card4Entry = require("../models/Card4Entry");

// 4 separate, independent routes - one per card/model
router.use("/card1", buildCardRouter(Card1Entry));
router.use("/card2", buildCardRouter(Card2Entry));
router.use("/card3", buildCardRouter(Card3Entry));
router.use("/card4", buildCardRouter(Card4Entry));

module.exports = router;
