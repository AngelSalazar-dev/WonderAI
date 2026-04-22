import { config } from '../config.js';
import fs from 'fs';
import path from 'path';
import os from 'os';

export async function textToSpeech(text: string): Promise<string> {
  if (!config.ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY is not configured.");
  }

  const voiceId = "pqHfZKP75CvOlQylNhV4"; // "Bill" - confirmed available
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': config.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`ElevenLabs API error: ${JSON.stringify(errorData)}`);
  }

  const buffer = await response.arrayBuffer();
  // Use os.tmpdir() to avoid tsx watching the file creation
  const tempFile = path.join(os.tmpdir(), `tts_${Date.now()}.mp3`);
  fs.writeFileSync(tempFile, Buffer.from(buffer));
  
  return tempFile;
}
