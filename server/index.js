require('dotenv').config();
const express = require('express');
const cors = require('cors');

const usersRouter = require('./routes/users');
const communitiesRouter = require('./routes/communities');
const membersRouter = require('./routes/members');
const calendarRouter = require('./routes/calendar');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'happid-api' }));

app.use('/api/users', usersRouter);
app.use('/api/communities', communitiesRouter);
app.use('/api/members', membersRouter);
app.use('/api/calendar', calendarRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Happid API running on http://localhost:${PORT}`);
});
