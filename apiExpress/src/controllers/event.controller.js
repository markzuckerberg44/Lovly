/**
 * @swagger
 * components:
 *   schemas:
 *     ImportantEvent:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         couple_id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *         event_date:
 *           type: string
 *           format: date
 *         event_time:
 *           type: string
 *           format: time
 *         location:
 *           type: string
 *         description:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /events:
 *   get:
 *     summary: Obtener lista de eventos ordenados por fecha
 *     tags: [ImportantEvent]
 *     responses:
 *       200:
 *         description: Lista de eventos
 */

/**
 * @swagger
 * /events/{id}:
 *   get:
 *     summary: Obtener detalles de un evento por ID
 *     tags: [ImportantEvent]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Evento encontrado
 *       404:
 *         description: Evento no encontrado
 */

/**
 * @swagger
 * /events:
 *   post:
 *     summary: Crear un nuevo evento
 *     tags: [ImportantEvent]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ImportantEvent'
 *     responses:
 *       201:
 *         description: Evento creado
 */
const { ImportantEvent } = require("../../models");

exports.getAllEventsByDate = async (req, res) => {
  try {
    const events = await ImportantEvent.findAll({
      order: [["event_date", "ASC"]],
    });

    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Error fetching events" });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const event = await ImportantEvent.findByPk(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    res.status(500).json({ message: "Error fetching event" });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const { couple_id, title, event_date, event_time, location, description } = req.body;

    if (!couple_id || !title || !event_date) {
      return res.status(400).json({
        message: "couple_id, title y event_date son obligatorios",
      });
    }

    const newEvent = await ImportantEvent.create({
      couple_id,
      title,
      event_date,
      event_time: event_time || null,
      location: location || null,
      description: description || null,
      created_at: new Date(),
    });

    res.status(201).json(newEvent);
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ message: "Error creating event" });
  }
};