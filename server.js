const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Calendar ID - Replace with your calendar ID
const CALENDAR_ID = process.env.CALENDAR_ID || '8c211b419eecd2eb0730dfc9e665f576e8a8ea2165a54f9f9da2ce39975569f1@group.calendar.google.com';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Google Calendar API
let calendar;

async function initializeCalendar() {
  try {
    const credentials = JSON.parse(fs.readFileSync('credentials.json'));
    
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/calendar']
    });

    calendar = google.calendar({ version: 'v3', auth });
    console.log('Google Calendar API initialized successfully');
  } catch (error) {
    console.error('Error initializing Google Calendar API:', error);
  }
}

// Routes

// Get all events
app.get('/api/events', async (req, res) => {
  try {
    const response = await calendar.events.list({
      calendarId: CALENDAR_ID,
      timeMin: new Date().toISOString(),
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    res.json(response.data.items || []);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Create new event
app.post('/api/events', async (req, res) => {
  try {
    const { summary, description, startDateTime, endDateTime } = req.body;

    const event = {
      summary,
      description,
      start: {
        dateTime: startDateTime,
        timeZone: 'Asia/Bangkok',
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'Asia/Bangkok',
      },
    };

    const response = await calendar.events.insert({
      calendarId: CALENDAR_ID,
      resource: event,
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update existing event
app.put('/api/events/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    const { summary, description, startDateTime, endDateTime } = req.body;

    const event = {
      summary,
      description,
      start: {
        dateTime: startDateTime,
        timeZone: 'Asia/Bangkok',
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'Asia/Bangkok',
      },
    };

    const response = await calendar.events.update({
      calendarId: CALENDAR_ID,
      eventId: eventId,
      resource: event,
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
app.delete('/api/events/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;

    await calendar.events.delete({
      calendarId: CALENDAR_ID,
      eventId: eventId,
    });

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Start server
app.listen(PORT, async () => {
  await initializeCalendar();
  console.log(`Server running on http://localhost:${PORT}`);
});