import Groq from 'groq-sdk';
import { config } from '../config.js';
import { tools, toolDefinitionsUrls } from '../tools/index.js';
import { getMessages, addMessage } from '../memory/index.js';
import { systemPrompt } from './systemPrompt.js';

const groq = new Groq({ apiKey: config.GROQ_API_KEY });
const MAX_ITERATIONS = 5;

export async function processAgentInteraction(userId: number, userInput: string): Promise<string> {
  await addMessage(userId, 'user', userInput);
  
  let iterations = 0;
  
  while (iterations < MAX_ITERATIONS) {
    iterations++;
    const history = await getMessages(userId);
    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history
    ];

    console.log(`[Agent] Iteration ${iterations}, history length: ${history.length}`);

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      tools: toolDefinitionsUrls,
      tool_choice: 'auto',
      max_tokens: 1024,
    });

    const choice = response.choices[0];
    const message = choice.message;

    // Check for both native tool_calls AND text-based JSON tool calls (fallback for Llama)
    let toolCalls = message.tool_calls || [];
    
    if (toolCalls.length === 0 && message.content && message.content.includes('"name"') && message.content.includes('"parameters"')) {
      try {
        // Try to parse multiple JSON objects if they appear line by line
        const lines = message.content.split('\n').filter(l => l.trim().startsWith('{'));
        for (const line of lines) {
          const parsed = JSON.parse(line);
          if (parsed.name && parsed.parameters) {
            toolCalls.push({
              id: 'call_' + Math.random().toString(36).substring(2, 9),
              type: 'function',
              function: {
                name: parsed.name,
                arguments: JSON.stringify(parsed.parameters)
              }
            });
          }
        }
      } catch (e) {
        // Fallback failed
      }
    }

    if (toolCalls.length > 0) {
      console.log(`[Agent] Tool calls found: ${toolCalls.length}`);
      
      await addMessage(userId, 'assistant', message.content || null, { tool_calls: toolCalls });
      
      for (const toolCall of toolCalls as any[]) {
        const toolName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments || '{}');
        
        let resultValue;
        if (tools[toolName]) {
          try {
            console.log(`[Agent] Executing tool: ${toolName} with args:`, args);
            resultValue = await tools[toolName].execute(args);
          } catch (err: any) {
            resultValue = { error: err.message };
          }
        } else {
          resultValue = { error: `Tool ${toolName} not found` };
        }
        
        await addMessage(userId, 'tool', JSON.stringify(resultValue), { tool_call_id: toolCall.id });
      }
      continue;
    }

    if (message.content) {
      console.log(`[Agent] Assistant response: ${message.content.substring(0, 50)}...`);
      await addMessage(userId, 'assistant', message.content);
      return message.content;
    }
    
    return "Lo siento, me he quedado bloqueado sin una respuesta clara.";
  }
  
  return "He alcanzado el límite de pensamiento. Prueba a preguntarme de otra forma.";
}
