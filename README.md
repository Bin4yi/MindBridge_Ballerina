# MindBridge - Voice-Enabled AI Mental Health Support

> A sophisticated voice-to-voice mental health platform powered by multi-agent AI therapy system

![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node.js](https://img.shields.io/badge/node.js-16+-brightgreen.svg)
![Status](https://img.shields.io/badge/status-production--ready-success.svg)

## Overview

MindBridge transforms mental health support through voice-first AI interaction. Users speak naturally about their mental health concerns and receive comprehensive therapeutic guidance through a sophisticated multi-agent AI system that processes responses in approximately 36 seconds.

### Key Features
- **Voice-to-Voice Interface** - Natural speech input and AI-generated audio responses
- **Multi-Agent Processing** - 6 specialized AI therapists working in parallel
- **Crisis Detection** - Automatic safety protocol activation and emergency resource display
- **Session Memory** - Continuous therapeutic relationship across conversations
- **Professional Integration** - Emergency hotlines and crisis intervention resources
- **Real-Time Processing** - Complete analysis in under 40 seconds

## System Architecture

### Voice Processing Pipeline
```
User Speech → OpenAI Whisper → Multi-Agent AI → ElevenLabs TTS → User Audio
     ↓              ↓               ↓              ↓           ↓
  Recording    Transcription   Analysis &    Synthesis   Playback
               (Real-time)     Therapy      (Natural     (Auto or
                              (36 sec)      Voice)       Manual)
```

### Technology Stack
- **Backend:** Node.js + Express
- **Frontend:** Vanilla JavaScript with modern UI
- **Speech-to-Text:** OpenAI Whisper API
- **Text-to-Speech:** ElevenLabs API (with Web Speech API fallback)
- **AI Processing:** Custom multi-agent crisis support system
- **Audio Handling:** MediaRecorder API with format optimization

## Multi-Agent System

MindBridge employs 6 specialized AI agents that process user input sequentially with shared session memory:

### Agent Processing Flow
| Agent | Processing Time | Function | Memory Integration |
|-------|----------------|----------|-------------------|
| **Crisis Detection** | 5.0s | Immediate safety assessment, risk level evaluation (1-5 scale) | Session risk history |
| **Mood Analysis** | 3.3s | Emotional state tracking, pattern recognition, intensity mapping | Emotional progression tracking |
| **Empathy Specialist** | 6.0s | Therapeutic relationship building, validation, connection | Relationship continuity |
| **Primary Therapist** | 7.0s | Professional treatment guidance, intervention strategies | Treatment plan evolution |
| **Recommendation Engine** | 4.5s | Personalized therapeutic interventions and resources | Progress-based suggestions |
| **Session Manager** | 10.0s | Conversation continuity, progress tracking, coordination | Complete session history |

**Total Processing Time:** 36.1 seconds + synthesis time

### Agent Coordination
- **Shared Session Memory** - All agents access previous conversation context
- **Risk Level Progression** - Crisis detection builds on previous assessments  
- **Emotional State Tracking** - Mood patterns analyzed across sessions
- **Therapeutic Continuity** - Treatment recommendations evolve with user progress

## Installation

### Prerequisites
- Node.js 16.x or higher
- npm 8.x or higher  
- Modern web browser with MediaRecorder API support
- Microphone access for voice input

### Quick Setup

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd mindbridge
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create `.env` file in project root:
   ```env
   # Required: OpenAI API Key for Speech-to-Text
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Optional: ElevenLabs API Key for Text-to-Speech
   ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
   
   # Agent Configuration
   AGENT_ENDPOINT=http://localhost:8001/chat
   PORT=3000
   ```

4. **Directory Structure**
   ```
   mindbridge/
   ├── server.js              # Backend voice processing server
   ├── package.json           # Dependencies and scripts
   ├── public/
   │   └── index.html         # Frontend voice interface
   ├── uploads/               # Temporary audio files (auto-created)
   ├── .env                   # Environment variables
   └── README.md              # This file
   ```

## Configuration

### API Keys Setup

#### OpenAI (Required for Speech-to-Text)
1. Sign up at https://platform.openai.com/
2. Create API key in dashboard
3. Free tier includes $5 credit for new users
4. Cost: ~$0.006 per minute of audio

#### ElevenLabs (Optional for Text-to-Speech)
1. Sign up at https://elevenlabs.io/
2. Free tier: 10,000 characters/month
3. Get API key from profile settings
4. Fallback: Web Speech API (completely free)

### Multi-Agent System Integration
The voice interface connects to your crisis support agent running on port 8001. Ensure your agent is running before starting the voice interface:

```bash
# Your crisis agent should respond to:
curl -X POST http://localhost:8001/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "test message"}'
```

## Usage

### Starting the System

1. **Start Crisis Agent** (if separate service)
   ```bash
   # Start your multi-agent crisis support system on port 8001
   go run main.go  # or your specific command
   ```

2. **Start Voice Interface**
   ```bash
   npm start
   ```

3. **Access Interface**
   Open http://localhost:3000 in your browser

### User Interaction Flow

1. **Click Record** - Microphone activates with visual feedback
2. **Speak Naturally** - Share mental health concerns or thoughts
3. **Processing Phase** - Watch calming quotes during 36-second AI analysis
4. **Receive Response** - Listen to personalized therapeutic guidance
5. **Continue Conversation** - Build ongoing therapeutic relationship

### Crisis Detection

When users express concerning thoughts:
- **Immediate Detection** - Crisis agent activates within 5 seconds
- **Visual Alerts** - Red crisis banner appears
- **Emergency Resources** - 988 hotline and crisis numbers highlighted
- **Continued Support** - Therapeutic conversation continues with safety focus

## API Documentation

### Core Endpoints

#### POST /process-voice
Complete voice-to-voice processing pipeline.

**Request:**
- Content-Type: multipart/form-data
- Body: audio file (WebM, MP4, WAV, or OGG)

**Response:**
- Success: Audio file (audio/mpeg) or JSON with text fallback
- Error: JSON with error message

**Example:**
```javascript
const formData = new FormData();
formData.append('audio', audioBlob, 'recording.mp4');

fetch('/process-voice', {
  method: 'POST',
  body: formData
})
```

#### POST /test-agent
Test agent connectivity without voice processing.

**Request:**
```json
{
  "text": "Hello, this is a test message"
}
```

**Response:**
```json
{
  "response": "Agent response text",
  "processingTime": 36.1,
  "agentType": "crisis_support"
}
```

#### GET /health
System health check.

**Response:**
```json
{
  "status": "Server is running",
  "timestamp": "2025-08-31T16:45:37.405Z",
  "uptime": 3600
}
```

## Development

### Project Structure

```
mindbridge/
├── server.js                 # Main backend server
│   ├── Speech-to-text processing (OpenAI Whisper)
│   ├── Multi-agent integration
│   ├── Text-to-speech conversion (ElevenLabs)
│   └── Request deduplication
├── public/
│   └── index.html            # Frontend application
│       ├── Voice recording interface
│       ├── Real-time status updates
│       ├── Crisis alert system
│       └── Conversation history
├── package.json              # Dependencies and scripts
└── uploads/                  # Temporary audio storage
```

### Key Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1", 
    "cors": "^2.8.5",
    "axios": "^1.6.0",
    "form-data": "^4.0.0",
    "dotenv": "^16.3.1"
  }
}
```

### Development Commands

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev

# Start in production mode
npm start

# Test agent connectivity
curl -X POST http://localhost:3000/test-agent \
  -H "Content-Type: application/json" \
  -d '{"text": "test"}'
```

## Troubleshooting

### Common Issues

#### Audio Recording Problems
```
Problem: Microphone not working
Solution: Check browser permissions, ensure HTTPS in production
```

#### API Errors
```
Problem: 401 Unauthorized (OpenAI)
Solution: Verify OPENAI_API_KEY in .env file

Problem: 400 Bad Request (Audio format)
Solution: System auto-detects best format, ensure recording length >2 seconds
```

#### Agent Connectivity
```
Problem: Agent timeout errors
Solution: Ensure crisis agent running on port 8001, check network connectivity

Problem: Multi-agent processing takes too long
Solution: Normal behavior, processing time is 36+ seconds for comprehensive analysis
```

#### Frontend Issues
```
Problem: Interface not loading
Solution: Ensure server running on port 3000, check browser console for errors

Problem: No voice playback
Solution: Check browser audio permissions, verify speakers/headphones
```

### Performance Optimization

- **Audio Quality:** Use good microphone for better transcription accuracy
- **Processing Time:** 36-second agent processing is normal for comprehensive analysis
- **Memory Usage:** Temporary audio files are automatically cleaned up
- **Error Handling:** All endpoints include graceful error handling and fallbacks

## Configuration Options

### Audio Settings
- **Supported Formats:** WAV, MP4, WebM, OGG
- **Quality:** 128kbps bitrate, 44.1kHz sample rate
- **Duration:** Minimum 2 seconds, maximum 5 minutes
- **File Size:** Maximum 25MB per recording

### Agent Timeout Settings
```javascript
// In server.js - adjust based on your agent performance
timeout: 120000  // 2 minutes for complex multi-agent processing
```

### Text-to-Speech Configuration
```javascript
// ElevenLabs voice settings
voice_settings: {
  stability: 0.5,
  similarity_boost: 0.5
}

// Web Speech API fallback settings  
utterance.rate = 0.85;
utterance.pitch = 1.1;
```

## Security Considerations

- **API Key Protection** - Store in environment variables, never commit to version control
- **Audio Privacy** - Temporary files automatically deleted after processing
- **Crisis Data** - Sensitive mental health data handled with appropriate care
- **Session Management** - No persistent storage of audio data locally

## Cost Estimates

### Free Tier Usage
- **OpenAI Whisper:** $5 free credit (new accounts) = ~830 minutes of audio
- **ElevenLabs:** 10,000 characters/month free = ~200 responses
- **Web Speech API:** Completely free (browser-based fallback)

### Production Costs
- **OpenAI:** ~$0.006 per minute of audio
- **ElevenLabs:** ~$0.18 per 1000 characters
- **Alternative:** Use Web Speech API fallback for zero TTS costs

## Contributing

### Development Guidelines
1. Follow existing code style and structure
2. Test thoroughly with various audio formats
3. Ensure crisis detection scenarios work properly
4. Maintain backwards compatibility with multi-agent system
5. Add comprehensive error handling for new features

### Testing Checklist
- [ ] Voice recording works in multiple browsers
- [ ] Crisis detection activates properly
- [ ] Agent integration responds correctly
- [ ] Audio playback functions across devices
- [ ] Error states display helpful messages
- [ ] Mobile responsive design works

## License

MIT License - see LICENSE file for details.

## Support

For technical issues or questions:
- Check troubleshooting section above
- Review browser console for error details
- Ensure all environment variables are properly set
- Verify multi-agent crisis system is running on port 8001

## Acknowledgments

- OpenAI Whisper for accurate speech transcription
- ElevenLabs for natural voice synthesis
- Multi-agent crisis support system for comprehensive mental health analysis
- Web Speech API for fallback text-to-speech capabilities
