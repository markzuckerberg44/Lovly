require('dotenv').config(); 
const { Sequelize } = require('sequelize');


const isProduction = process.env.NODE_ENV === 'production';
const dbUrl = new URL(process.env.DATABASE_URL);
const password = dbUrl.password; 
const host = dbUrl.hostname;
const user = dbUrl.username;
const dbName = dbUrl.pathname.substring(1);
const sequelizeOptions = {

    dialect: 'postgres', 
    host: host, 
    username: user, 
    password: password, 
    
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

let sequelize;

if (process.env.DATABASE_URL) {
    sequelize = new Sequelize(process.env.DATABASE_URL, sequelizeOptions);
} else {

    console.error("No se encontró la variable DATABASE_URL");
    sequelize = new Sequelize(dbName, user, password, sequelizeOptions);

}


async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log("PASS:", process.env.DB_PASSWORD, typeof process.env.DB_PASSWORD);
        console.log('Conexión a la DB establecida correctamente.');
    } catch (error) {
        console.log("PASS:", process.env.DB_PASSWORD, typeof process.env.DB_PASSWORD);
        console.error('Error de conexión a la base de datos:', error.message);
        process.exit(1);
    }
}

testConnection();

module.exports = sequelize;