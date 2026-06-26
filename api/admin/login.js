const crypto = require('crypto');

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

  const { email, password } = req.body;

  const adminEmail = process.env.ADMIN_EMAIL || 'payalrajawat789@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Rajawat123#';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (email === adminEmail && password === adminPassword) {
    // Generate a secure, signed token
    const secret = adminPassword;
    const expiry = Date.now() + 24 * 60 * 60 * 1000; // 24 hours expiry
    const payload = JSON.stringify({ email, expiry });
    const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const token = Buffer.from(payload).toString('base64') + '.' + signature;

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token: token
    });
  } else {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
};
