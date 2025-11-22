
const { Sequelize } = require('sequelize');
require('dotenv').config(); 

const isProduction = process.env.NODE_ENV === 'production';

const sequelizeOptions = {

    dialect: 'postgres', 
    dialectOptions: {
        ssl: {
            require: isProduction, 
            rejectUnauthorized: false 
        },

        connectTimeout: 60000 
    },
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    logging: true
};

// ----------------------------------------------------
// 2. Inicialización de Sequelize
// ----------------------------------------------------

let sequelize;

if (process.env.DATABASE_URL) {
    sequelize = new Sequelize(process.env.DATABASE_URL, sequelizeOptions);
} else {

    console.error("No se encontró la variable DATABASE_URL.");
    

}


async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('Conexión a la DB establecida correctamente.');
    } catch (error) {
        console.error('Error de conexión a la base de datos:', error.message);
        process.exit(1);
    }
}

testConnection();

module.exports = sequelize;