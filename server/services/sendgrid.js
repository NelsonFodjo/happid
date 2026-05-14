const sgMail = require('@sendgrid/mail');

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

async function sendBirthdayReminder({ to, memberName, birthdayDate }) {
  if (!process.env.SENDGRID_API_KEY) return;
  await sgMail.send({
    to,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: `🎂 ${memberName}'s birthday is coming up!`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 500px; margin: 0 auto;">
        <h1 style="color: #CC0000;">🎂 Birthday Alert!</h1>
        <p>Don't forget <strong>${memberName}</strong>'s birthday on <strong>${birthdayDate}</strong>!</p>
        <p>Log in to Happid to see their wishlist.</p>
        <a href="${process.env.CLIENT_URL}" style="background:#CC0000;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px;">
          View on Happid
        </a>
      </div>
    `,
  });
}

async function sendPendingApprovalNotification({ to, communityName, memberName }) {
  if (!process.env.SENDGRID_API_KEY) return;
  await sgMail.send({
    to,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: `New member pending approval in ${communityName}`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 500px; margin: 0 auto;">
        <h1 style="color: #CC0000;">New Member Request</h1>
        <p><strong>${memberName}</strong> has submitted a request to join <strong>${communityName}</strong>.</p>
        <p>Log in to Happid to review and approve or reject this request.</p>
        <a href="${process.env.CLIENT_URL}/dashboard" style="background:#CC0000;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:12px;">
          Review on Happid
        </a>
      </div>
    `,
  });
}

module.exports = { sendBirthdayReminder, sendPendingApprovalNotification };
