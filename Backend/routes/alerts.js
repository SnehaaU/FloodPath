const express = require('express');
const router = express.Router();
const pool = require('../db'); // Your MySQL connection
const { sendAlertEmail } = require('../utils/mailer');

router.post('/', async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ message: 'Alert message is required.' });
  }

  try {
    // 1. Fetch all user emails from the database
    const [users] = await pool.query('SELECT email FROM users');
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'No users found in the database.' });
    }

    // 2. Extract just the email strings into an array
    const emailList = users.map(u => u.email).filter(Boolean); // filter(Boolean) removes empty emails

    // 3. Send emails in the background so the request doesn't time out
    // We use Promise.allSettled so if one email fails, it doesn't stop the rest
    const emailPromises = emailList.map(email => sendAlertEmail(email, message));
    
    Promise.allSettled(emailPromises).then((results) => {
      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
      console.log(`📢 Alert broadcast complete: ${successful}/${emailList.length} emails sent.`);
    });

    // 4. Respond immediately to the Admin dashboard
    res.status(200).json({ 
      success: true, 
      message: `Alert broadcast started for ${emailList.length} users.` 
    });

  } catch (error) {
    console.error('Alert broadcast failed:', error);
    res.status(500).json({ message: 'Server error while sending alerts.' });
  }
});

module.exports = router;