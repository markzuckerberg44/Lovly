const express = require("express");
const router = express.Router();
const eventsController = require("../controllers/event.controller");

router.get("/", eventsController.getAllEventsByDate);
router.get("/:id", eventsController.getEventById);
router.post("/", eventsController.createEvent);

module.exports = router;