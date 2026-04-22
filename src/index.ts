import { Bot } from 'grammy';
import { config, allowedUsers } from './config.js';
import { processAgentInteraction } from './agent/index.js';
import { clearMemory } from './memory/index.js';

const bot = new Bot(config.TELEGRAM_BOT_TOKEN);

// Middleware for authorization
bot.use(async (ctx, next) => {
  if (ctx.from && allowedUsers.includes(ctx.from.id)) {
    await next();
  } else {
    console.warn(`Unauthorized access attempt from user ID: ${ctx.from?.id}`);
  }
});

bot.command('start', async (ctx) => {
  await ctx.reply("Hello! I am OpenWonder. Ready to assist you.");
});

bot.command('clear', async (ctx) => {
  if (ctx.from) {
    await clearMemory(ctx.from.id);
    await ctx.reply("Memory cleared.");
  }
});

import { transcribeAudio } from './services/transcription.js';

import { textToSpeech } from './services/tts.js';
import { InputFile } from 'grammy';
import fs from 'fs';

bot.on(['message:voice', 'message:audio'], async (ctx) => {
  const userId = ctx.from.id;
  const file = await ctx.getFile();
  const fileUrl = `https://api.telegram.org/file/bot${config.TELEGRAM_BOT_TOKEN}/${file.file_path}`;

  try {
    await ctx.replyWithChatAction('typing');
    const transcribedText = await transcribeAudio(fileUrl);
    
    if (!transcribedText || transcribedText.trim() === '') {
      await ctx.reply("I couldn't hear anything in that audio.");
      return;
    }

    await ctx.reply(`🎤 *Transcripción:* ${transcribedText}`, { parse_mode: 'Markdown' });
    
    const reply = await processAgentInteraction(userId, transcribedText);
    
    const voiceKeywords = ['voz', 'audio', 'habla', 'dime', 'escuchar', 'nota', 'artemis'];
    if (voiceKeywords.some(k => transcribedText.toLowerCase().includes(k))) {
      await ctx.reply(reply); // Send text first
      await ctx.replyWithChatAction('upload_voice');
      const voiceText = reply.length > 2000 ? reply.substring(0, 2000) + " (Contenido truncado por longitud)" : reply;
      try {
        const audioPath = await textToSpeech(voiceText);
        await ctx.replyWithVoice(new InputFile(audioPath));
        if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
      } catch (ttsErr: any) {
        console.error('TTS skipping due to error:', ttsErr.message);
      }
    } else {
      await ctx.reply(reply);
    }
  } catch (error: any) {
    console.error('Error processing audio interaction:', error);
    await ctx.reply(`Error interpreting audio: ${error.message}`);
  }
});

bot.on('message:text', async (ctx) => {
  const userId = ctx.from.id;
  const userInput = ctx.message.text;

  try {
    await ctx.replyWithChatAction('typing');
    const reply = await processAgentInteraction(userId, userInput);
    
    const voiceKeywords = ['voz', 'audio', 'habla', 'dime', 'escuchar', 'nota', 'format voz'];
    if (voiceKeywords.some(k => userInput.toLowerCase().includes(k))) {
      await ctx.reply(reply); // Send text first
      await ctx.replyWithChatAction('upload_voice');
      const voiceText = reply.length > 2000 ? reply.substring(0, 2000) + " (Contenido truncado por longitud)" : reply;
      const audioPath = await textToSpeech(voiceText);
      await ctx.replyWithVoice(new InputFile(audioPath));
      if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath);
    } else {
      await ctx.reply(reply);
    }
  } catch (error: any) {
    console.error('Error processing interaction:', error);
    await ctx.reply(`Error: ${error.message}`);
  }
});

bot.catch((err) => {
  console.error('Bot Error:', err);
});

console.log("Starting OpenWonder...");
bot.start();
