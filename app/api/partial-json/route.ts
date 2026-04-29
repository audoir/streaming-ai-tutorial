export const dynamic = "force-dynamic";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// A complex JSON object representing an AI-generated character profile
const FULL_JSON = {
  character: {
    name: "Aria Voss",
    age: 34,
    occupation: "Quantum Engineer",
    personality: {
      traits: ["analytical", "curious", "resilient"],
      mbti: "INTJ",
      alignment: "Neutral Good",
    },
    backstory:
      "Born in a small coastal town, Aria discovered her passion for physics at age twelve when she built her first radio transmitter from salvaged parts. She earned dual degrees in quantum mechanics and computer science before joining a secretive research lab.",
    skills: [
      { name: "Quantum Computing", level: 95 },
      { name: "Cryptography", level: 88 },
      { name: "Robotics", level: 72 },
      { name: "Linguistics", level: 61 },
    ],
    inventory: [
      "quantum entanglement device",
      "encrypted data chip",
      "holographic map",
    ],
    stats: {
      health: 100,
      energy: 87,
      reputation: 74,
    },
  },
};

export async function GET() {
  const jsonString = JSON.stringify(FULL_JSON, null, 2);

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      // Stream the JSON string character by character in small chunks
      // to simulate how an LLM would generate tokens
      const chunkSize = 3;
      for (let i = 0; i < jsonString.length; i += chunkSize) {
        const chunk = jsonString.slice(i, i + chunkSize);
        const event = `data: ${JSON.stringify({ chunk })}\n\n`;
        controller.enqueue(encoder.encode(event));
        await sleep(30);
      }

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
