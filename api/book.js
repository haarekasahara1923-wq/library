const { Client } = require('pg');
const { Resend } = require('resend');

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

    // Trigger Resend email notification
    if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== 're_YOUR_KEY_HERE') {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const adminEmail = process.env.ADMIN_EMAIL || 'payalrajawat789@gmail.com';
        
        await resend.emails.send({
          from: 'Parul Library Alerts <onboarding@resend.dev>',
          to: adminEmail,
          subject: `📚 New Seat Booking: ${name}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #ddd; border-radius: 8px;">
              <h2 style="color: #6c3dd1; border-bottom: 2px solid #6c3dd1; padding-bottom: 10px;">New Seat Booking Request</h2>
              <p style="font-size: 1.1rem;">You have received a new seat reservation request for Parul Library.</p>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr>
                  <td style="padding: 8px; font-weight: bold; width: 140px;">Name:</td>
                  <td style="padding: 8px;">${name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: bold;">Phone:</td>
                  <td style="padding: 8px;"><a href="tel:${phone}" style="color: #6c3dd1; font-weight: bold;">${phone}</a></td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: bold;">Preparing For:</td>
                  <td style="padding: 8px;">${exam}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: bold;">Booking ID:</td>
                  <td style="padding: 8px; font-family: monospace;">#${newBooking.id}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; font-weight: bold;">Submitted At:</td>
                  <td style="padding: 8px;">${new Date(newBooking.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} (IST)</td>
                </tr>
              </table>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="font-size: 0.9rem; color: #666;">
                Manage all bookings and messages in your <a href="https://${req.headers.host || 'yourdomain.com'}/admin.html" style="color: #6c3dd1; text-decoration: none; font-weight: bold;">Admin Dashboard</a>.
              </p>
            </div>
          `
        });
        console.log('✅ Email notification sent to admin via Resend.');
      } catch (emailError) {
        console.error('❌ Failed to send email notification:', emailError);
      }
    } else {
      console.log('⚠️ RESEND_API_KEY is not configured or is using placeholder. Skipping email notification.');
    }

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
