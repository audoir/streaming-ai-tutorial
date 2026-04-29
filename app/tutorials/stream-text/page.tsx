"use client";

import Link from "next/link";
import { useCompletion } from "@ai-sdk/react";

export default function StreamTextPage() {
  const { completion, complete, isLoading } = useCompletion({
    api: "/api/completion",
  });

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
            Stream Text from GPT
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-7">
            Use the Vercel AI SDK&apos;s{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              streamText
            </code>{" "}
            function on the server and the{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              useCompletion
            </code>{" "}
            hook on the client to stream GPT responses token-by-token in
            real-time — no manual SSE parsing required.
          </p>
        </div>

        {/* How it works */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            How it works
          </h2>
          <ol className="list-decimal list-inside flex flex-col gap-2 text-zinc-600 dark:text-zinc-400 text-sm leading-7">
            <li>
              The client calls{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                complete(prompt)
              </code>{" "}
              from the{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                useCompletion
              </code>{" "}
              hook, which POSTs the prompt to{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                /api/completion
              </code>
              .
            </li>
            <li>
              The server calls{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                streamText()
              </code>{" "}
              from the{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                ai
              </code>{" "}
              package with the OpenAI GPT-4o model.
            </li>
            <li>
              The result is returned as a UI message stream via{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                result.toUIMessageStreamResponse()
              </code>
              .
            </li>
            <li>
              The{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                useCompletion
              </code>{" "}
              hook reads the stream and updates the{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                completion
              </code>{" "}
              string in real-time as tokens arrive.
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
            <div className="min-h-[100px] flex items-start">
              {!completion && !isLoading ? (
                <p className="text-zinc-400 dark:text-zinc-600 text-sm italic">
                  Press &ldquo;Ask GPT&rdquo; to begin streaming…
                </p>
              ) : (
                <p className="text-black dark:text-zinc-50 text-base leading-8 whitespace-pre-wrap">
                  {completion}
                  {isLoading && (
                    <span className="inline-block w-2 h-5 ml-1 bg-zinc-800 dark:bg-zinc-200 animate-pulse align-middle" />
                  )}
                </p>
              )}
            </div>

            {/* Controls */}
            <button
              onClick={async () => {
                await complete("Why is the sky blue?");
              }}
              disabled={isLoading}
              className="self-start flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 px-5 py-2.5 text-sm font-medium transition-opacity disabled:opacity-40 hover:opacity-80"
            >
              {isLoading ? (
                <>
                  <span className="inline-block w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 border-t-transparent animate-spin" />
                  Streaming…
                </>
              ) : (
                "Ask GPT"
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
                <code className="font-mono text-xs">
                  app/api/completion/route.ts
                </code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  const { prompt } = await req.json();

  const result = streamText({
    model: openai('gpt-4o'),
    system: 'You are a helpful assistant.',
    prompt,
  });

  return result.toUIMessageStreamResponse();
}`}</code>
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Client —{" "}
                <code className="font-mono text-xs">
                  app/tutorials/stream-text/page.tsx
                </code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`'use client';

import { useCompletion } from '@ai-sdk/react';

export default function Page() {
  const { completion, complete, isLoading } = useCompletion({
    api: '/api/completion',
  });

  return (
    <div>
      <p>{completion}</p>
      <button
        onClick={() => complete('Why is the sky blue?')}
        disabled={isLoading}
      >
        Ask GPT
      </button>
    </div>
  );
}`}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Why AI SDK */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Why use the AI SDK?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            Compared to manually parsing SSE events (as in the previous
            tutorial), the Vercel AI SDK abstracts away the streaming protocol
            entirely. The{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              streamText
            </code>{" "}
            function handles the OpenAI API call and wraps the response in a
            standard stream format. On the client,{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              useCompletion
            </code>{" "}
            manages the fetch request, reads the stream, and accumulates tokens
            into the{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              completion
            </code>{" "}
            string — all with built-in loading state and error handling.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            This means you get real-time token streaming with just a few lines
            of code, without worrying about buffer management, chunk boundaries,
            or SSE parsing.
          </p>
        </div>
      </main>
    </div>
  );
}
