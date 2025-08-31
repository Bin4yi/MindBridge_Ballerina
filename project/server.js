const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

// Load environment variables from .env file
require('dotenv').config();

const app = express();
const port = 3000;

// Request deduplication - prevent duplicate processing
const activeRequests = new Set();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads with proper file extensions
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Get file extension from original name or default to .webm
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB limit
  }
});

// AI Agent function - connects to your crisis support agent
async function processWithAgent(text) {
  try {
    console.log('Processing with agent:', text);
    console.log('⏳ This may take up to 2 minutes for complex processing...');
    
    // Skip processing if transcription is just punctuation or very short
    const cleanText = text.replace(/[.,!?;:\s]/g, '');
    if (cleanText.length < 2) {
      return 'I didn\'t catch that clearly. Could you please speak louder and try again?';
    }
    
    // Call your actual AI agent with extended timeout
    const agentResponse = await axios.post('http://localhost:8001/chat', {
      message: text
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 120000 // 2 minutes timeout for your complex agent
    });

    console.log('✅ Agent response received successfully after processing');
    
    // Extract the main response text
    if (agentResponse.data && agentResponse.data.response) {
      return agentResponse.data.response;
    } else {
      return 'I received your message but had trouble processing it. Please try again.';
    }
    
  } catch (error) {
    console.error('Agent processing error:', error.message);
    
    // Provide helpful fallback for different error types
    if (error.code === 'ECONNREFUSED') {
      return 'I\'m having trouble connecting to my processing system. Please make sure the agent server is running on port 8001.';
    } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
      return 'My multi-agent analysis is taking longer than expected (over 2 minutes). This sometimes happens with complex processing. Please try again with a shorter message.';
    } else {
      return 'I\'m experiencing technical difficulties. Please try again in a moment.';
    }
  }
}

// Speech-to-Text using OpenAI Whisper API (Free tier available)
async function speechToText(audioFilePath) {
  try {
    console.log('Processing audio file:', audioFilePath);
    
    // Check if file exists and get stats
    const stats = fs.statSync(audioFilePath);
    console.log('Audio file stats:', {
      size: stats.size,
      path: audioFilePath
    });
    
    // If file is too small, it might be empty/corrupted
    if (stats.size < 1000) {
      return 'Audio recording was too short or empty. Please try recording again and speak clearly.';
    }

    const formData = new FormData();
    formData.append('file', fs.createReadStream(audioFilePath));
    formData.append('model', 'whisper-1');

    console.log('Sending request to OpenAI Whisper...');
    
    const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      timeout: 30000
    });

    console.log('Whisper response successful:', response.data.text);
    return response.data.text;
    
  } catch (error) {
    console.error('Speech-to-text detailed error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response?.status === 400) {
      const errorData = error.response.data;
      if (errorData?.error?.message?.includes('file format')) {
        console.log('File format not supported. File path:', audioFilePath);
        return 'Audio format not supported. Please try again - your browser will use a different format.';
      }
    }
    
    // Return more specific fallback messages
    if (error.response?.status === 400) {
      return 'There was an issue processing the audio. Please try recording again.';
    } else if (error.response?.status === 401) {
      return 'API authentication failed. Please check your OpenAI API key.';
    } else {
      return 'Unable to process audio at the moment. Please try again.';
    }
  }
}

// Text-to-Speech using ElevenLabs API (has free tier)
async function textToSpeech(text) {
  try {
    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM`, // Default voice ID
      {
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        },
      },
      {
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
        },
        responseType: 'stream',
      }
    );

    return response.data;
  } catch (error) {
    console.error('Text-to-speech error:', error.message);
    return null;
  }
}

// Alternative TTS using Web Speech API (backup)
function generateSimpleTTS(text) {
  // This will be handled by the frontend using Web Speech API
  // as a fallback when ElevenLabs is not available
  return { useWebSpeech: true, text: text };
}

// Main endpoint: Process voice input (with request deduplication)
app.post('/process-voice', upload.single('audio'), async (req, res) => {
  const requestId = Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    // Create unique request identifier based on file content
    const fileHash = req.file.filename + '-' + req.file.size;
    
    // Check if this exact request is already being processed
    if (activeRequests.has(fileHash)) {
      console.log(`🚫 [${requestId}] Duplicate request detected, ignoring:`, fileHash);
      fs.unlink(req.file.path, () => {}); // Clean up duplicate file
      return res.status(429).json({ error: 'Request already being processed' });
    }
    
    // Mark this request as active
    activeRequests.add(fileHash);
    console.log(`🎯 [${requestId}] Starting voice processing for:`, req.file.filename);

    // Step 1: Convert speech to text
    const transcribedText = await speechToText(req.file.path);
    console.log(`📝 [${requestId}] Transcribed text:`, transcribedText);

    // Skip agent processing if transcription failed or is too short
    if (transcribedText.includes('There was an issue') || 
        transcribedText.includes('too short') ||
        transcribedText.includes('try recording again')) {
      
      console.log(`⚠️ [${requestId}] Skipping agent - transcription issue`);
      
      // Clean up and remove from active requests
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
      activeRequests.delete(fileHash);
      
      return res.json({
        transcribedText: transcribedText,
        agentResponse: transcribedText,
        useWebSpeech: true
      });
    }

    // Step 2: Process with AI agent (single call only)
    console.log(`🤖 [${requestId}] Sending to agent...`);
    const agentResponse = await processWithAgent(transcribedText);
    console.log(`✅ [${requestId}] Agent processing complete`);

    // Step 3: Convert response to speech
    console.log(`🔊 [${requestId}] Converting to speech...`);
    const audioStream = await textToSpeech(agentResponse);
    
    if (audioStream && !audioStream.useWebSpeech) {
      // Return audio file
      console.log(`🎵 [${requestId}] Returning audio response`);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', 'attachment; filename="response.mp3"');
      audioStream.pipe(res);
    } else {
      // Return text for Web Speech API fallback
      console.log(`📱 [${requestId}] Returning JSON response`);
      res.json({
        transcribedText: transcribedText,
        agentResponse: agentResponse,
        useWebSpeech: true
      });
    }

    // Clean up uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error('Error deleting file:', err);
    });

    console.log(`🎉 [${requestId}] Request completed successfully`);

  } catch (error) {
    console.error(`❌ [${requestId}] Processing error:`, error);
    res.status(500).json({ error: 'Internal server error' });
    
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
  } finally {
    // Always remove from active requests when done
    if (req.file) {
      const fileHash = req.file.filename + '-' + req.file.size;
      activeRequests.delete(fileHash);
      console.log(`🧹 [${requestId}] Cleaned up request tracking`);
    }
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Test agent endpoint
app.post('/test-agent', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'No text provided' });
  }
  
  processWithAgent(text)
    .then(response => res.json({ response }))
    .catch(error => res.status(500).json({ error: error.message }));
});

// Test agent connection on startup (skip for faster startup)
async function testAgentConnection() {
  console.log('ℹ️  Skipping agent connection test (agent takes ~1 minute to respond)');
  console.log('   Your crisis agent should be running on http://localhost:8001/chat');
  console.log('   The voice system will test the connection on first use');
  return true;
}

app.listen(port, async () => {
  console.log(`🚀 Voice Agent Backend running on http://localhost:${port}`);
  console.log('📝 Environment variables status:');
  console.log(`   - OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`   - ELEVENLABS_API_KEY: ${process.env.ELEVENLABS_API_KEY ? '✅ Set' : '❌ Missing (will use Web Speech API)'}`);
  console.log(`   - Agent endpoint: ${process.env.AGENT_ENDPOINT || 'http://localhost:8001/chat'}`);
  console.log('📁 Create uploads/ directory if it doesn\'t exist');
  console.log('⏱️  Agent timeout set to 2 minutes for complex processing');
  
  // Skip connection test for faster startup
  await testAgentConnection();
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}