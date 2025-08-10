# Meeting Minutes Generator API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication
Currently, the API does not require authentication for demo purposes. In production, implement JWT or similar authentication mechanism.

## Common Response Format

### Success Response
```json
{
  "data": {...},
  "message": "Success message",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": {...},
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Endpoints

### Health Check

#### GET /health
Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "version": "1.0.0"
}
```

### Dashboard

#### GET /dashboard/stats
Get dashboard statistics.

**Response:**
```json
{
  "totalMeetings": 42,
  "processingMeetings": 2,
  "completedMeetings": 38,
  "pendingActions": 15,
  "meetingsChange": 12,
  "completedChange": 8,
  "actionsChange": -3
}
```

### Meetings

#### GET /meetings
Get all meetings with pagination and filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `status` (string): Filter by status (uploaded, processing, completed, failed)
- `search` (string): Search in title and description

**Response:**
```json
{
  "meetings": [
    {
      "id": "uuid-here",
      "title": "Weekly Team Standup",
      "description": "Regular team sync meeting",
      "audio_file_name": "meeting.mp3",
      "audio_file_size": 1048576,
      "audio_duration": 1800,
      "status": "completed",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z",
      "processed_at": "2024-01-15T10:25:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

#### GET /meetings/recent
Get recent meetings.

**Query Parameters:**
- `limit` (number): Number of meetings to return (default: 5)

**Response:**
```json
[
  {
    "id": "uuid-here",
    "title": "Weekly Team Standup",
    "status": "completed",
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

#### GET /meetings/:id
Get specific meeting with all related data.

**Response:**
```json
{
  "id": "uuid-here",
  "title": "Weekly Team Standup",
  "description": "Regular team sync meeting",
  "audio_file_name": "meeting.mp3",
  "audio_file_size": 1048576,
  "status": "completed",
  "created_at": "2024-01-15T10:00:00Z",
  "transcript": {
    "id": "uuid-here",
    "raw_transcript": "Meeting transcript text...",
    "confidence_score": 0.95,
    "language": "en",
    "processing_time": 5000
  },
  "summary": {
    "id": "uuid-here",
    "executive_summary": "Brief summary...",
    "key_points": ["Point 1", "Point 2"],
    "decisions_made": ["Decision 1", "Decision 2"],
    "model_used": "gpt-4-turbo-preview"
  },
  "actionItems": [
    {
      "id": "uuid-here",
      "title": "Complete user authentication",
      "description": "Implement JWT-based auth system",
      "assignee": "John Doe",
      "priority": "high",
      "due_date": "2024-01-20",
      "status": "pending"
    }
  ],
  "participants": [
    {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Developer"
    }
  ]
}
```

#### POST /meetings/upload
Upload a new meeting recording.

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `audio` (file): Audio or video file (required)
- `title` (string): Meeting title (required)
- `description` (string): Meeting description (optional)
- `participants` (string): Comma-separated participant names (optional)

**Response:**
```json
{
  "meetingId": "uuid-here",
  "message": "Meeting uploaded successfully. Processing started.",
  "status": "uploaded"
}
```

**Error Response:**
```json
{
  "error": "Audio file is required"
}
```

#### POST /meetings/:id/process
Manually trigger processing for a meeting.

**Response:**
```json
{
  "message": "Processing started"
}
```

#### GET /meetings/:id/status
Get processing status for a meeting.

**Response:**
```json
{
  "id": "uuid-here",
  "status": "processing",
  "created_at": "2024-01-15T10:00:00Z",
  "processed_at": null,
  "logs": [
    {
      "id": "uuid-here",
      "step": "transcription",
      "status": "completed",
      "message": "Audio transcription completed",
      "created_at": "2024-01-15T10:05:00Z"
    }
  ]
}
```

### Action Items

#### GET /action-items
Get all action items with filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `status` (string): Filter by status
- `priority` (string): Filter by priority
- `assignee` (string): Filter by assignee
- `meeting_id` (string): Filter by meeting ID

**Response:**
```json
{
  "actionItems": [
    {
      "id": "uuid-here",
      "meeting_id": "uuid-here",
      "title": "Complete user authentication",
      "description": "Implement JWT-based auth system",
      "assignee": "John Doe",
      "priority": "high",
      "due_date": "2024-01-20",
      "status": "pending",
      "tags": ["authentication", "security"],
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

#### GET /action-items/recent
Get recent action items.

**Response:**
```json
[
  {
    "id": "uuid-here",
    "title": "Complete user authentication",
    "assignee": "John Doe",
    "priority": "high",
    "due_date": "2024-01-20"
  }
]
```

#### GET /action-items/:id
Get specific action item.

**Response:**
```json
{
  "id": "uuid-here",
  "meeting_id": "uuid-here",
  "title": "Complete user authentication",
  "description": "Implement JWT-based auth system",
  "assignee": "John Doe",
  "priority": "high",
  "due_date": "2024-01-20",
  "status": "pending",
  "tags": ["authentication", "security"],
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

#### POST /action-items
Create a new action item.

**Request Body:**
```json
{
  "meeting_id": "uuid-here",
  "title": "Complete user authentication",
  "description": "Implement JWT-based auth system",
  "assignee": "John Doe",
  "priority": "high",
  "due_date": "2024-01-20",
  "tags": ["authentication", "security"]
}
```

#### PUT /action-items/:id
Update an action item.

**Request Body:**
```json
{
  "title": "Complete user authentication module",
  "status": "in_progress",
  "assignee": "Jane Smith"
}
```

#### DELETE /action-items/:id
Delete an action item.

**Response:**
```json
{
  "message": "Action item deleted successfully"
}
```

### Transcripts

#### GET /transcripts
Get all transcripts.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `meeting_id` (string): Filter by meeting ID

#### GET /transcripts/:id
Get specific transcript.

#### GET /meetings/:id/transcript
Get transcript for a specific meeting.

### Summaries

#### GET /summaries
Get all summaries.

#### GET /summaries/:id
Get specific summary.

#### GET /meetings/:id/summary
Get summary for a specific meeting.

### Search

#### GET /search/meetings
Search meetings.

**Query Parameters:**
- `q` (string): Search query

#### GET /search/action-items
Search action items.

#### GET /search/transcripts
Search transcripts.

### Export

#### GET /meetings/:id/export/:format
Export meeting minutes.

**Parameters:**
- `format`: pdf, docx, json

**Response:** File download

#### GET /meetings/:id/action-items/export/:format
Export action items.

**Parameters:**
- `format`: csv, json, pdf

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- Upload endpoints: 5 requests per 15 minutes per IP

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `413` - Payload Too Large (file size limit)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

## File Upload Limits

- Maximum file size: 100MB
- Supported formats: MP3, WAV, M4A, MP4, MOV
- Processing timeout: 30 minutes

## Webhook Integration

The API can trigger webhooks for processing status updates:

```json
{
  "event": "meeting.processed",
  "meeting_id": "uuid-here",
  "status": "completed",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## SDK Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

// Upload meeting
const formData = new FormData();
formData.append('audio', audioFile);
formData.append('title', 'Team Meeting');

const response = await axios.post('/api/meetings/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// Get meetings
const meetings = await axios.get('/api/meetings?page=1&limit=10');
```

### Python

```python
import requests

# Upload meeting
files = {'audio': open('meeting.mp3', 'rb')}
data = {'title': 'Team Meeting'}

response = requests.post('/api/meetings/upload', files=files, data=data)

# Get meetings
meetings = requests.get('/api/meetings?page=1&limit=10')
```

### cURL

```bash
# Upload meeting
curl -X POST http://localhost:3001/api/meetings/upload \
  -F "audio=@meeting.mp3" \
  -F "title=Team Meeting"

# Get meetings
curl http://localhost:3001/api/meetings?page=1&limit=10
```