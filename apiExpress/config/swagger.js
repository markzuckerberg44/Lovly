const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Important Events API",
      version: "1.0.0",
      description: "API para gestionar fechas importantes",
    },
  },
  apis: ["./src/routes/*.js"], // tus rutas documentadas aquí
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;