const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Gmail SMTP connection error:', error);
  } else {
    console.log('✅ Gmail SMTP server is ready to send alerts');
  }
});

async function sendAlertEmail(toEmail, alertMessage) {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM,
      to: toEmail,
      subject: '🚨 URGENT: Flood Danger Alert',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #b02a2a; margin-top: 0;">🚨 Flood Danger Alert</h2>
          <p style="font-size: 16px; line-height: 1.5; color: #333;">
            ${alertMessage}
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #888;">
            This is an automated alert from FloodPath. Please take immediate precautions.
          </p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Alert sent to ${toEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Failed to send alert to ${toEmail}:`, error);
    return { success: false, error: error.message };
  }
}

module.exports = { sendAlertEmail };