
// GREENSPACE RWANDA
// POSTGRESQL DATABASE CONNECTION


const { Pool } = require("pg");
require("dotenv").config();


// Create PostgreSQL connection pool

const pool = new Pool({

    host: process.env.DB_HOST || "localhost",

    port: process.env.DB_PORT || 5432,

    database: process.env.DB_NAME || "greenspace_rwanda",

    user: process.env.DB_USER || "postgres",

    password: process.env.DB_PASSWORD

});


// Test database connection

pool.connect()
    .then((client) => {

        console.log("✅ Connected to PostgreSQL!");

        client.release();

    })
    .catch((error) => {

        console.error(
            "❌ PostgreSQL connection failed:",
            error.message
        );

    });


module.exports = pool;
