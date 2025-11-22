require("dotenv").config();
const express = require('express');
const cors = require('cors');
const app = express();
const { Pool } = require('pg');
const port = process.env.PORT || 3004;
const eventRoutes = require("./src/routes/event.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./src/config/swagger");



app.use(cors()); 
app.use(express.json());

app.use("/important-events", eventRoutes); 

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.listen(port, () => console.log(`API running on port ${port}`));