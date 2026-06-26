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

  const { name, phone, email, subject, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Missing required fields: name, phone, message' });
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    
    const query = 'INSERT INTO messages (name, phone, email, subject, message) VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at';
    const values = [name, phone, email || null, subject || null, message];
    
    const result = await client.query(query, values);
    const newMessage = result.rows[0];

    return res.status(200).json({ 
      success: true, 
      message: 'Message successfully saved in database!', 
      messageId: newMessage.id,
      createdAt: newMessage.created_at
    });
  } catch (error) {
    console.error('Database query error:', error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  } finally {
    await client.end();
  }
};
