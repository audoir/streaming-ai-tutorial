import { openai } from '@ai-sdk/openai';
import { streamText, Output } from 'ai';
import { heroSchema } from './schema';

export const maxDuration = 30;

export async function POST(req: Request) {
  const context = await req.json();

  const result = streamText({
    model: openai.chat('gpt-4o'),
    output: Output.object({ schema: heroSchema }),
    prompt: `Generate a detailed RPG hero character profile for this context: ${context}`,
  });

  return result.toTextStreamResponse();
}
