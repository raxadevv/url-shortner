const express = require('express');
const pool = require('./src/db');  
const routes = require('./src/routes');     
require('dotenv').config();        

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;


app.use('/', routes); 

app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');  
    res.json({
      message: 'URL Shortener is running!',
      db_time: result.rows[0].now          
    });
  } catch (err) {
    res.status(500).json({ error: 'Database connection failed' });
  }
});

app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});