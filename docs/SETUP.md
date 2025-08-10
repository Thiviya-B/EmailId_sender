# Meeting Minutes Generator - Setup Guide

This guide will help you set up and deploy the Meeting Minutes Generator with n8n and Lovable.

## Prerequisites

- **Node.js** 18+ 
- **Docker** and **Docker Compose**
- **OpenAI API Key** (for transcription and summarization)
- **Git** (for cloning the repository)

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd meeting-minutes-generator
```

### 2. Environment Configuration

Copy the environment template:

```bash
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Database Configuration
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/meeting_minutes

# Redis Configuration  
REDIS_URL=redis://localhost:6379

# n8n Configuration
N8N_WEBHOOK_URL=http://localhost:5678/webhook
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=admin123

# API Configuration
API_PORT=3001
NODE_ENV=development

# Frontend Configuration
REACT_APP_API_URL=http://localhost:3001
REACT_APP_N8N_URL=http://localhost:5678
```

### 3. Start Services with Docker

Start all services using Docker Compose:

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database (port 5432)
- Redis cache (port 6379) 
- n8n workflow engine (port 5678)
- API backend (port 3001)

### 4. Setup Database

The database will be automatically initialized with the schema when PostgreSQL starts.

To manually run migrations:

```bash
cd api
npm install
npm run migrate
```

### 5. Setup n8n Workflow

1. Open n8n interface: http://localhost:5678
2. Login with credentials from .env file (admin/admin123)
3. Import the workflow:
   - Go to Workflows → Import
   - Upload `n8n-workflows/meeting-minutes-processor.json`
4. Configure credentials:
   - Add OpenAI API credentials
   - Add PostgreSQL database credentials
   - Test the webhook endpoint

### 6. Start Frontend Development

```bash
cd frontend
npm install
npm start
```

The frontend will be available at http://localhost:3000

## Development Setup

### Backend API

```bash
cd api
npm install
npm run dev  # Start with nodemon for auto-reload
```

### Frontend (Alternative to Docker)

```bash
cd frontend  
npm install
npm start    # React development server
```

### n8n (Alternative to Docker)

```bash
npm install -g n8n
n8n start --tunnel
```

## Production Deployment

### 1. Environment Variables

Set production environment variables:

```env
NODE_ENV=production
DATABASE_URL=your_production_db_url
OPENAI_API_KEY=your_production_openai_key
FRONTEND_URL=https://your-domain.com
```

### 2. Build Frontend

```bash
cd frontend
npm run build
```

### 3. Deploy with Docker

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 4. SSL Certificate

Set up SSL certificate using Let's Encrypt or your certificate provider.

### 5. Environment-specific Configuration

Create production-specific configurations:
- Database connection pooling
- Redis clustering (if needed)
- Load balancing
- Monitoring and logging

## Configuration Details

### OpenAI API Setup

1. Create an OpenAI account at https://platform.openai.com
2. Generate an API key
3. Add credits to your account
4. Set the API key in your environment variables

### Database Configuration

The application uses PostgreSQL with the following tables:
- `meetings` - Meeting metadata and files
- `transcripts` - Audio transcription results  
- `summaries` - AI-generated meeting summaries
- `action_items` - Extracted tasks and action items
- `participants` - Meeting participants
- `processing_logs` - Processing status and debugging

### n8n Workflow Configuration

The n8n workflow handles:
1. File upload webhook trigger
2. OpenAI Whisper transcription
3. GPT-4 summarization and action item extraction
4. Database storage
5. Status updates

Required n8n credentials:
- OpenAI API credentials
- PostgreSQL database credentials

### File Storage

By default, uploaded files are stored locally in the `uploads/` directory.

For production, consider:
- AWS S3 or Google Cloud Storage
- CDN for file delivery
- Backup strategies

## Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check database logs
docker-compose logs postgres
```

**OpenAI API Errors**
- Verify API key is correct
- Check account credits/billing
- Ensure API key has proper permissions

**File Upload Issues**
- Check file size limits (default: 100MB)
- Verify supported file formats
- Check disk space in uploads directory

**n8n Workflow Errors**
- Verify webhook URL is accessible
- Check credential configuration
- Review workflow execution logs

### Logs and Monitoring

**API Logs**
```bash
docker-compose logs api
```

**n8n Logs**
```bash
docker-compose logs n8n
```

**Database Logs**
```bash
docker-compose logs postgres
```

**Application Logs Location**
- API: `api/logs/`
- Processing: Database `processing_logs` table

### Performance Optimization

**Database**
- Enable connection pooling
- Optimize queries with indexes
- Regular maintenance (VACUUM, ANALYZE)

**File Processing**
- Implement queue system for large files
- Background processing with workers
- File compression and optimization

**Caching**
- Redis for session/temporary data
- CDN for static assets
- Database query caching

## Security Considerations

### API Security
- Rate limiting enabled
- Input validation and sanitization
- CORS configuration
- Helmet.js security headers

### File Upload Security
- File type validation
- Size limits
- Malware scanning (recommended)
- Secure file storage

### Database Security
- Connection encryption
- Regular backups
- Access control
- Query parameterization

### Environment Security
- Secure environment variables
- API key rotation
- Regular dependency updates
- Security monitoring

## Backup and Recovery

### Database Backup
```bash
# Manual backup
docker-compose exec postgres pg_dump -U postgres meeting_minutes > backup.sql

# Restore backup
docker-compose exec -T postgres psql -U postgres meeting_minutes < backup.sql
```

### File Backup
```bash
# Backup uploads directory
tar -czf uploads-backup.tar.gz uploads/
```

### Automated Backups
Configure cron jobs or cloud backup solutions for regular backups.

## Support

For issues and questions:
1. Check this documentation
2. Review application logs
3. Check GitHub issues
4. Create a new issue with detailed information

## Next Steps

After setup:
1. Upload a test meeting recording
2. Monitor processing in n8n
3. Review generated transcripts and action items
4. Configure integrations (Slack, email, etc.)
5. Customize workflows for your needs