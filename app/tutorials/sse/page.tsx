"use client";

import Link from "next/link";
import { useState, useCallback } from "react";

export default function SSETutorialPage() {
  const [words, setWords] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const startStream = useCallback(async () => {
    setWords([]);
    setIsDone(false);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/sse");

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by double newlines
        const events = buffer.split("\n\n");
        // Keep the last (potentially incomplete) chunk in the buffer
        buffer = events.pop() ?? "";

        for (const event of events) {
          const line = event.trim();
          if (!line.startsWith("data: ")) continue;

          const data = line.slice("data: ".length);

          if (data === "[DONE]") {
            setIsDone(true);
            break;
          }

          try {
            const parsed = JSON.parse(data) as { word: string };
            setWords((prev) => [...prev, parsed.word]);
          } catch {
            // ignore malformed events
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black min-h-screen">
      <main className="flex flex-1 w-full max-w-3xl flex-col py-16 px-16 bg-white dark:bg-black gap-10">
        {/* Back link */}
        <Link
          href="/"
          className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors w-fit"
        >
          ← Back to tutorials
        </Link>

        {/* Header */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            Tutorial
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-black dark:text-zinc-50">
            HTTP Streaming with SSE
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-7">
            Server-Sent Events (SSE) is a standard that allows a server to push
            data to a browser over a single, long-lived HTTP connection. Unlike
            WebSockets, SSE is unidirectional — data flows only from server to
            client — making it a great fit for streaming text, logs, or AI
            responses.
          </p>
        </div>

        {/* How it works */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            How it works
          </h2>
          <ol className="list-decimal list-inside flex flex-col gap-2 text-zinc-600 dark:text-zinc-400 text-sm leading-7">
            <li>
              The client opens a{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                fetch()
              </code>{" "}
              request to{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                /api/sse
              </code>
              .
            </li>
            <li>
              The server returns a{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                ReadableStream
              </code>{" "}
              with{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                Content-Type: text/event-stream
              </code>
              .
            </li>
            <li>
              The server writes one word per second in SSE format:{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                {'data: {"word":"Hello"}\n\n'}
              </code>
              .
            </li>
            <li>
              The client reads chunks from{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                response.body.getReader()
              </code>{" "}
              and appends each word to the UI as it arrives.
            </li>
          </ol>
        </div>

        {/* Demo */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Live demo
          </h2>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col gap-5">
            {/* Output area */}
            <div className="min-h-[80px] flex items-start">
              {words.length === 0 && !isStreaming ? (
                <p className="text-zinc-400 dark:text-zinc-600 text-sm italic">
                  Press &ldquo;Start streaming&rdquo; to begin…
                </p>
              ) : (
                <p className="text-black dark:text-zinc-50 text-lg leading-9 font-mono">
                  {words.join(" ")}
                  {isStreaming && (
                    <span className="inline-block w-2 h-5 ml-1 bg-zinc-800 dark:bg-zinc-200 animate-pulse align-middle" />
                  )}
                  {isDone && (
                    <span className="ml-2 text-sm text-green-600 dark:text-green-400 font-sans font-medium">
                      ✓ Done
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Controls */}
            <button
              onClick={startStream}
              disabled={isStreaming}
              className="self-start flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 px-5 py-2.5 text-sm font-medium transition-opacity disabled:opacity-40 hover:opacity-80"
            >
              {isStreaming ? (
                <>
                  <span className="inline-block w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 border-t-transparent animate-spin" />
                  Streaming…
                </>
              ) : (
                "Start streaming"
              )}
            </button>
          </div>
        </div>

        {/* Code snippets */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Key code
          </h2>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Server —{" "}
                <code className="font-mono text-xs">app/api/sse/route.ts</code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`export async function GET() {
  const words = sentence.split(" ");

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      for (const word of words) {
        const event = \`data: \${JSON.stringify({ word })}\\n\\n\`;
        controller.enqueue(encoder.encode(event));
        await sleep(1000); // one word per second
      }
      controller.enqueue(encoder.encode("data: [DONE]\\n\\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream" },
  });
}`}</code>
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Client — reading the stream
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`const response = await fetch("/api/sse");
const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = "";

while (true) {
  const { value, done } = await reader.read();
  if (done) break;

  buffer += decoder.decode(value, { stream: true });
  const events = buffer.split("\\n\\n");
  buffer = events.pop() ?? "";

  for (const event of events) {
    const data = event.trim().slice("data: ".length);
    if (data === "[DONE]") break;
    const { word } = JSON.parse(data);
    appendWordToUI(word);
  }
}`}</code>
              </pre>
            </div>
          </div>
          {/* Why the buffer pattern */}
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
              Why we buffer incomplete chunks
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
              Even though the server sends each SSE event as a complete{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                data: …\n\n
              </code>{" "}
              message, the network does not guarantee that chunk boundaries
              align with what{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                reader.read()
              </code>{" "}
              returns. TCP, HTTP chunked transfer encoding, and HTTP/2 framing
              can all coalesce or split bytes arbitrarily before they reach your
              JavaScript. A single{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                reader.read()
              </code>{" "}
              call might return:
            </p>
            <ul className="list-disc list-inside flex flex-col gap-2 text-zinc-600 dark:text-zinc-400 text-sm leading-7">
              <li>
                <strong>Two events merged</strong> — e.g.{" "}
                <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded whitespace-nowrap">
                  {'data: {"word":"Hello"}\\n\\ndata: {"word":"world"}\\n\\n'}
                </code>{" "}
                (harmless —{" "}
                <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                  split(&quot;\n\n&quot;)
                </code>{" "}
                handles this correctly).
              </li>
              <li>
                <strong>A partial event</strong> — e.g.{" "}
                <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded whitespace-nowrap">
                  {'data: {"word":"Hel'}
                </code>{" "}
                with the rest arriving in the next read (dangerous — calling{" "}
                <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                  JSON.parse
                </code>{" "}
                on this would throw).
              </li>
            </ul>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
              The fix is the two lines after{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                split(&quot;\n\n&quot;)
              </code>
              :
            </p>
            <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
              <code>{`const events = buffer.split("\\n\\n");
buffer = events.pop() ?? ""; // save the trailing fragment for next iteration`}</code>
            </pre>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
              After splitting, the <strong>last element</strong> is whatever
              came after the final{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                \n\n
              </code>{" "}
              — either an empty string (chunk ended cleanly) or a partial event
              fragment. Popping it off and keeping it in{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                buffer
              </code>{" "}
              ensures that fragment is prepended to the next chunk before
              splitting again, so you never try to parse an incomplete event. In
              practice with this demo the 1-second delay means each read almost
              always returns one complete event — but that is a timing
              coincidence, not a protocol guarantee.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
