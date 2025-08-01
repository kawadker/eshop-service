const { Pool, Client } = require('pg')
require('dotenv').config({ path: '.env' })

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASS,
    port: process.env.DB_PORT,
});

(async function connectDB() {
    const now = await pool.query('SELECT NOW()')
    console.log('Connected to the database at:', now.rows[0].now);
})();





// (async function connectDB() {
//     const tableExist = await pool.query(`SELECT EXISTS (
//         SELECT FROM 
//             pg_tables
//         WHERE 
//             schemaname = 'public' AND 
//             tablename  = 'app_config'
//         )`);


//     let tablesName = ["role_master", "users", "product", "app_config", "orders", "categories", "cart"];


//     for (let i = 0; i < tablesName.length; i++) {
//         let isExist = await pool.query(`
//         SELECT EXISTS (
//             SELECT FROM 
//                 pg_tables
//             WHERE 
//                 schemaname = 'public' AND 
//                 tablename  = '${tablesName[i]}'
//             )`);

//         console.log("isExist==================-->", 'table name ', tablesName[i], isExist['rows'][0]['exists']);
//     }

//     if (!tableExist['rows'][0]['exists']) {
//         let createTbl = await pool.query(`
//         CREATE TABLE public.app_config (
//             id serial NOT NULL,
//             org_id int4 NOT NULL,
//             user_role int4 NOT NULL,
//             feature_key text NOT NULL,
//             menu_config _json NOT NULL,
//             created_at timestamp NOT NULL DEFAULT now(),
//             updated_at timestamp NOT NULL DEFAULT now()
//         )`)
//     }
// })();



module.exports = pool;

