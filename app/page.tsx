import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-start justify-center py-32 px-16 bg-white dark:bg-black gap-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-zinc-50 mb-3">
            Streaming AI Tutorial
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            A collection of tutorials demonstrating HTTP streaming techniques.
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Tutorials
          </h2>
          <Link
            href="/tutorials/sse"
            className="flex flex-col gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <span className="text-lg font-medium text-black dark:text-zinc-50">
              HTTP Streaming with SSE →
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Learn how to stream data from the server to the client using
              Server-Sent Events (SSE) and the Web Streams API.
            </span>
          </Link>
          <Link
            href="/tutorials/partial-json"
            className="flex flex-col gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <span className="text-lg font-medium text-black dark:text-zinc-50">
              Streaming Structured JSON with partial-json →
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Parse incomplete JSON in real-time as an AI streams it token by
              token, and render a live structured UI using the partial-json
              library.
            </span>
          </Link>
          <Link
            href="/tutorials/stream-text"
            className="flex flex-col gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <span className="text-lg font-medium text-black dark:text-zinc-50">
              Stream Text from GPT →
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Use the Vercel AI SDK&apos;s streamText and useCompletion hook to
              stream GPT responses token-by-token in real-time with minimal
              boilerplate.
            </span>
          </Link>
          <Link
            href="/tutorials/stream-object"
            className="flex flex-col gap-1 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <span className="text-lg font-medium text-black dark:text-zinc-50">
              Stream Object with Zod Schema →
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Use streamObject and experimental_useObject to stream a complex,
              nested JSON object in real-time — validated by a Zod schema as
              each field arrives.
            </span>
          </Link>
        </div>
      </main>
    </div>
  );
}
