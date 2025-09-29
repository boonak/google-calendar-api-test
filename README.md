# Google Calendar API Test Application

A simple web application to test Google Calendar API integration with service account authentication.

## Features

- Create new calendar events
- View upcoming events
- Edit existing events
- Delete events
- Bangkok timezone support
- Service account authentication

## Setup Instructions

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd google-calendar-api-test
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Google Service Account Credentials**
   - Copy `credentials.example.json` to `credentials.json`
   - Replace the placeholder values with your actual service account credentials
   - Get your service account JSON from Google Cloud Console
   
4. **Configure Calendar Access**
   - Share your Google Calendar with the service account email
   - Update the `CALENDAR_ID` in `server.js` with your calendar ID
   
5. **Start the Server**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Open your browser and go to: `http://localhost:3000`

## Getting Google Service Account Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Calendar API
4. Go to "Credentials" → "Create Credentials" → "Service Account"
5. Create a service account and download the JSON key file
6. Copy the contents to your `credentials.json` file

## Project Structure

```
├── server.js          # Node.js backend server
├── credentials.json   # Google service account credentials
├── package.json       # Project dependencies
├── README.md         # This file
└── public/           # Frontend files
    ├── index.html    # Main HTML page
    ├── style.css     # Styling
    └── script.js     # Frontend JavaScript
```

## API Endpoints

- `GET /api/events` - Get all upcoming events
- `POST /api/events` - Create a new event
- `PUT /api/events/:eventId` - Update an existing event
- `DELETE /api/events/:eventId` - Delete an event

## Usage

1. **Create Event**: Fill in the form fields and click "Create Event"
2. **Edit Event**: Click "Edit" button on any event in the list
3. **Delete Event**: Click "Delete" button on any event (with confirmation)
4. **Refresh**: Click "Refresh Events" to reload the events list

## Security Notes

⚠️ **Important**: Never commit `credentials.json` to version control!

- The `.gitignore` file excludes `credentials.json` from git
- Use `credentials.example.json` as a template
- Keep your service account credentials secure
- Consider using environment variables for production deployment

## Troubleshooting

- Make sure the service account has access to the calendar
- Check that the calendar ID is correct
- Verify internet connection for API calls
- Check browser console for any JavaScript errors
- Ensure `credentials.json` exists and has valid service account data