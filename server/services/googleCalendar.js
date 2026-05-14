const { google } = require('googleapis');

function getOAuthClient(accessToken) {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  client.setCredentials({ access_token: accessToken });
  return client;
}

async function addBirthdayEvent(accessToken, member) {
  const auth = getOAuthClient(accessToken);
  const calendar = google.calendar({ version: 'v3', auth });

  const birthday = new Date(member.birthday);
  const month = String(birthday.getUTCMonth() + 1).padStart(2, '0');
  const day = String(birthday.getUTCDate()).padStart(2, '0');
  const year = new Date().getFullYear();
  const dateStr = `${year}-${month}-${day}`;

  await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: `🎂 ${member.name}'s Birthday`,
      description: member.wishlist ? `Wishlist: ${member.wishlist}` : '',
      start: { date: dateStr },
      end: { date: dateStr },
      recurrence: ['RRULE:FREQ=YEARLY'],
      extendedProperties: {
        private: { happidMemberId: member.id },
      },
    },
  });
}

async function removeBirthdayEvent(accessToken, memberId) {
  const auth = getOAuthClient(accessToken);
  const calendar = google.calendar({ version: 'v3', auth });

  const response = await calendar.events.list({
    calendarId: 'primary',
    privateExtendedProperty: `happidMemberId=${memberId}`,
  });

  const events = response.data.items || [];
  await Promise.all(
    events.map(event =>
      calendar.events.delete({ calendarId: 'primary', eventId: event.id })
    )
  );
}

module.exports = { addBirthdayEvent, removeBirthdayEvent };
