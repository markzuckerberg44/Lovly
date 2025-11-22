const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Important Events API",
      version: "1.0.0",
      description: "API para gestionar fechas importantes",
    },
    servers: [
      {
        url: "http://localhost:3004", // URL local de desarrollo
        description: "Servidor Local de Desarrollo",
      },
      {
        // Esta URL será la que te dé Railway cuando hagas el deploy
        url: "https://lovly-production.up.railway.app/", 
        description: "Servidor de Producción (Railway)",
      },
    ],
  },
  
  apis:[
    "./src/routes/*.js",        
    "./src/controllers/*.js",   
  ], 
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;