const { Client } = require('pg');

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(451).json({ error: 'Method not allowed. Use POST.' });
  }

  const { name, phone, exam } = req.body;

  if (!name || !phone || !exam) {
    return res.status(400).json({ error: 'Missing required fields: name, phone, exam' });
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    
    const query = 'INSERT INTO bookings (name, phone, exam) VALUES ($1, $2, $3) RETURNING id, created_at';
    const values = [name, phone, exam];
    
    const result = await client.query(query, values);
    const newBooking = result.rows[0];

    return res.status(200).json({ 
      success: true, 
      message: 'Booking successfully saved in database!', 
      bookingId: newBooking.id,
      createdAt: newBooking.created_at
    });
  } catch (error) {
    console.error('Database query error:', error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  } finally {
    await client.end();
  }
};
