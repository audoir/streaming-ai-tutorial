export const dynamic = "force-dynamic";

const SAMPLE_SENTENCE =
  "Streaming data from the server to the client is a powerful technique that enables real-time updates without polling.";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET() {
  const words = SAMPLE_SENTENCE.split(" ");

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      for (const word of words) {
        const event = `data: ${JSON.stringify({ word })}\n\n`;
        controller.enqueue(encoder.encode(event));
        await sleep(1000);
      }

      // Signal the end of the stream
      controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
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
