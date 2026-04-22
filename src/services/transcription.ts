import Groq from 'groq-sdk';
import { config } from '../config.js';
import fs from 'fs';
import path from 'path';
import os from 'os';

const groq = new Groq({ apiKey: config.GROQ_API_KEY });

export async function transcribeAudio(fileUrl: string): Promise<string> {
  const response = await fetch(fileUrl);
  const buffer = await response.arrayBuffer();
  
  const tempFile = path.join(os.tmpdir(), `audio_${Date.now()}.ogg`);
  fs.writeFileSync(tempFile, Buffer.from(buffer));

  try {
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(tempFile),
      model: 'whisper-large-v3',
    });

    return transcription.text;
  } finally {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }
}
