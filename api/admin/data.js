const crypto = require('crypto');
const { Client } = require('pg');

// Helper to verify token signature and expiry
function verifyToken(token) {
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;

    const payloadStr = Buffer.from(parts[0], 'base64').toString('utf8');
    const signature = parts[1];

    const adminPassword = process.env.ADMIN_PASSWORD || 'Rajawat123#';
    const adminEmail = process.env.ADMIN_EMAIL || 'payalrajawat789@gmail.com';

    const expectedSignature = crypto.createHmac('sha256', adminPassword).update(payloadStr).digest('hex');
    
    if (signature !== expectedSignature) return false;

    const payload = JSON.parse(payloadStr);
    if (payload.expiry < Date.now()) return false;
    return payload.email === adminEmail;
  } catch (err) {
    return false;
  }
}

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Token Verification
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
  }

  const token = authHeader.split(' ')[1];
  if (!verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized: Session expired or invalid signature' });
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    
    // Fetch bookings ordered by newest
    const bookingsResult = await client.query('SELECT * FROM bookings ORDER BY created_at DESC');
    
    // Fetch messages ordered by newest
    const messagesResult = await client.query('SELECT * FROM messages ORDER BY created_at DESC');

    return res.status(200).json({
      success: true,
      bookings: bookingsResult.rows,
      messages: messagesResult.rows
    });
  } catch (error) {
    console.error('Database query error:', error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  } finally {
    await client.end();
  }
};
