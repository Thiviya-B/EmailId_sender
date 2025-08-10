# Meeting Minutes Generator Agent

An intelligent system that automatically transcribes and summarizes meeting discussions into actionable items using n8n workflow automation and Lovable frontend.

## Features

- 🎤 **Audio Transcription**: Automatic speech-to-text conversion using OpenAI Whisper
- 📝 **AI Summarization**: Intelligent extraction of key points and action items
- 🔄 **Automated Workflow**: n8n-powered automation pipeline
- 💻 **Modern UI**: Beautiful Lovable-built frontend interface
- 📊 **Action Item Tracking**: Categorized and prioritized task management
- 🔗 **Integration Ready**: API endpoints for external integrations

## Architecture

```
Audio Input → n8n Workflow → Transcription → AI Processing → Frontend Display
     ↓              ↓             ↓            ↓              ↓
   Upload      Trigger        Whisper      OpenAI         Lovable UI
   Meeting      Audio         API          GPT-4          Dashboard
   Recording   Processing    Service      Analysis        & Reports
```

## Tech Stack

- **Frontend**: Lovable (React-based)
- **Automation**: n8n Workflow Engine
- **Transcription**: OpenAI Whisper API
- **AI Processing**: OpenAI GPT-4/GPT-3.5-turbo
- **Database**: PostgreSQL (for storing transcripts and summaries)
- **File Storage**: Local/Cloud storage for audio files

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- n8n instance
- OpenAI API key

### Setup

1. Clone the repository
2. Configure environment variables
3. Start n8n workflow engine
4. Deploy Lovable frontend
5. Configure webhook endpoints

See detailed setup instructions in the `/docs` directory.

## Project Structure

```
meeting-minutes-generator/
├── frontend/           # Lovable frontend application
├── n8n-workflows/     # n8n workflow definitions
├── docs/              # Documentation
├── scripts/           # Utility scripts
└── docker-compose.yml # Development environment
```

## Usage

1. **Upload Meeting Recording**: Use the web interface to upload audio files
2. **Automatic Processing**: n8n workflow triggers transcription and summarization
3. **Review Results**: View generated minutes with action items
4. **Export & Share**: Download formatted reports or share via integrations

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.