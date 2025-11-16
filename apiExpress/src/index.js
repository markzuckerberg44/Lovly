const express = require('express')
const app = express()
const port = 3000

require("dotenv").config();
app.use(express.json());

app.use("/events", eventRoutes);

app.listen(port, () => console.log(`API running on port ${port}`));

const eventRoutes = require("./src/routes/event.routes");