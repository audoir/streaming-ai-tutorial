"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import { parse, Allow } from "partial-json";

// Type for the streamed character profile
interface CharacterProfile {
  character?: {
    name?: string;
    age?: number;
    occupation?: string;
    personality?: {
      traits?: string[];
      mbti?: string;
      alignment?: string;
    };
    backstory?: string;
    skills?: Array<{ name?: string; level?: number }>;
    inventory?: string[];
    stats?: {
      health?: number;
      energy?: number;
      reputation?: number;
    };
  };
}

function StatBar({ value }: { value?: number }) {
  const pct = value ?? 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-zinc-500 w-6 text-right">
        {value ?? "…"}
      </span>
    </div>
  );
}

function SkillBar({ name, level }: { name?: string; level?: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
        <span>{name ?? "…"}</span>
        <span className="font-mono">{level ?? "…"}</span>
      </div>
      <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-zinc-700 dark:bg-zinc-300 transition-all duration-300"
          style={{ width: level ? `${level}%` : "0%" }}
        />
      </div>
    </div>
  );
}

export default function PartialJsonTutorialPage() {
  const [rawJson, setRawJson] = useState("");
  const [parsed, setParsed] = useState<CharacterProfile | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "raw">("preview");

  const startStream = useCallback(async () => {
    setRawJson("");
    setParsed(null);
    setIsDone(false);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/partial-json");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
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
            const { chunk } = JSON.parse(data) as { chunk: string };
            accumulated += chunk;
            setRawJson(accumulated);

            // Use partial-json to parse the incomplete JSON string
            try {
              const partialResult = parse(accumulated, Allow.ALL);
              setParsed(partialResult as CharacterProfile);
            } catch {
              // partial-json throws on truly malformed input — ignore
            }
          } catch {
            // ignore malformed SSE events
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  const char = parsed?.character;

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
            Streaming Structured JSON with{" "}
            <code className="font-mono">partial-json</code>
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-7">
            When an LLM generates a JSON object, it emits tokens one by one —
            meaning the JSON is <em>incomplete</em> until the very last token
            arrives. The{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              partial-json
            </code>{" "}
            library lets you parse these in-flight fragments so you can render a
            live, structured UI while the model is still writing.
          </p>
        </div>

        {/* How it works */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            How it works
          </h2>
          <ol className="list-decimal list-inside flex flex-col gap-2 text-zinc-600 dark:text-zinc-400 text-sm leading-7">
            <li>
              The server streams a complex JSON string in small 3-character
              chunks over SSE, mimicking LLM token output.
            </li>
            <li>
              The client accumulates every chunk into a growing string —{" "}
              <em>never</em> a complete JSON object until the very end.
            </li>
            <li>
              After each chunk,{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                parse(accumulated, Allow.ALL)
              </code>{" "}
              from{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                partial-json
              </code>{" "}
              extracts whatever structure is already valid.
            </li>
            <li>
              The parsed object drives the live preview — fields appear and fill
              in as the stream progresses.
            </li>
          </ol>
        </div>

        {/* Demo */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Live demo
          </h2>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => setActiveTab("preview")}
                className={`px-5 py-3 text-sm font-medium transition-colors ${
                  activeTab === "preview"
                    ? "text-black dark:text-zinc-50 border-b-2 border-black dark:border-zinc-50 -mb-px"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                Structured Preview
              </button>
              <button
                onClick={() => setActiveTab("raw")}
                className={`px-5 py-3 text-sm font-medium transition-colors ${
                  activeTab === "raw"
                    ? "text-black dark:text-zinc-50 border-b-2 border-black dark:border-zinc-50 -mb-px"
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                Raw JSON stream
              </button>
            </div>

            {/* Preview tab */}
            {activeTab === "preview" && (
              <div className="p-6 min-h-[320px]">
                {!parsed && !isStreaming ? (
                  <p className="text-zinc-400 dark:text-zinc-600 text-sm italic">
                    Press &ldquo;Start streaming&rdquo; to generate a character
                    profile…
                  </p>
                ) : (
                  <div className="flex flex-col gap-6">
                    {/* Identity */}
                    <div className="flex flex-col gap-1">
                      <h3 className="text-xl font-bold text-black dark:text-zinc-50 flex items-center gap-2">
                        {char?.name ?? (
                          <span className="text-zinc-300 dark:text-zinc-700">
                            Generating name…
                          </span>
                        )}
                        {isStreaming && (
                          <span className="inline-block w-2 h-4 bg-zinc-800 dark:bg-zinc-200 animate-pulse" />
                        )}
                        {isDone && (
                          <span className="text-xs font-sans font-medium text-green-600 dark:text-green-400">
                            ✓ Complete
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {char?.occupation ?? "…"} · Age{" "}
                        {char?.age ?? "…"}
                      </p>
                    </div>

                    {/* Personality */}
                    {(char?.personality || isStreaming) && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                          Personality
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {char?.personality?.traits?.map((t, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                            >
                              {t}
                            </span>
                          ))}
                          {(!char?.personality?.traits ||
                            char.personality.traits.length === 0) && (
                            <span className="text-xs text-zinc-300 dark:text-zinc-700 italic">
                              …
                            </span>
                          )}
                        </div>
                        <div className="flex gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                          <span>
                            MBTI:{" "}
                            <strong className="text-zinc-700 dark:text-zinc-300">
                              {char?.personality?.mbti ?? "…"}
                            </strong>
                          </span>
                          <span>
                            Alignment:{" "}
                            <strong className="text-zinc-700 dark:text-zinc-300">
                              {char?.personality?.alignment ?? "…"}
                            </strong>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Backstory */}
                    {(char?.backstory || isStreaming) && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                          Backstory
                        </h4>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-6">
                          {char?.backstory ?? "…"}
                          {isStreaming && char?.backstory && (
                            <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-zinc-400 dark:bg-zinc-500 animate-pulse align-middle" />
                          )}
                        </p>
                      </div>
                    )}

                    {/* Skills */}
                    {(char?.skills || isStreaming) && (
                      <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                          Skills
                        </h4>
                        <div className="flex flex-col gap-3">
                          {char?.skills?.map((s, i) => (
                            <SkillBar key={i} name={s.name} level={s.level} />
                          ))}
                          {(!char?.skills || char.skills.length === 0) && (
                            <span className="text-xs text-zinc-300 dark:text-zinc-700 italic">
                              …
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Inventory */}
                    {(char?.inventory || isStreaming) && (
                      <div className="flex flex-col gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                          Inventory
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {char?.inventory?.map((item, i) => (
                            <span
                              key={i}
                              className="text-xs px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                            >
                              {item}
                            </span>
                          ))}
                          {(!char?.inventory ||
                            char.inventory.length === 0) && (
                            <span className="text-xs text-zinc-300 dark:text-zinc-700 italic">
                              …
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    {(char?.stats || isStreaming) && (
                      <div className="flex flex-col gap-3">
                        <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                          Stats
                        </h4>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                            <span className="w-20">Health</span>
                            <StatBar value={char?.stats?.health} />
                          </div>
                          <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                            <span className="w-20">Energy</span>
                            <StatBar value={char?.stats?.energy} />
                          </div>
                          <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                            <span className="w-20">Reputation</span>
                            <StatBar value={char?.stats?.reputation} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Raw JSON tab */}
            {activeTab === "raw" && (
              <div className="p-6 min-h-[320px]">
                {!rawJson && !isStreaming ? (
                  <p className="text-zinc-400 dark:text-zinc-600 text-sm italic">
                    Press &ldquo;Start streaming&rdquo; to see the raw JSON
                    stream…
                  </p>
                ) : (
                  <pre className="text-xs font-mono text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-all leading-5">
                    {rawJson}
                    {isStreaming && (
                      <span className="inline-block w-1.5 h-3 ml-0.5 bg-zinc-500 animate-pulse align-middle" />
                    )}
                  </pre>
                )}
              </div>
            )}

            {/* Controls */}
            <div className="px-6 pb-6">
              <button
                onClick={startStream}
                disabled={isStreaming}
                className="self-start flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 px-5 py-2.5 text-sm font-medium transition-opacity disabled:opacity-40 hover:opacity-80"
              >
                {isStreaming ? (
                  <>
                    <span className="inline-block w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 border-t-transparent animate-spin" />
                    Generating…
                  </>
                ) : isDone ? (
                  "Regenerate"
                ) : (
                  "Start streaming"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Code snippets */}
        <div className="flex flex-col gap-6">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Key code
          </h2>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Server —{" "}
              <code className="font-mono text-xs">
                app/api/partial-json/route.ts
              </code>
            </p>
            <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
              <code>{`const jsonString = JSON.stringify(FULL_JSON, null, 2);

const stream = new ReadableStream({
  async start(controller) {
    const encoder = new TextEncoder();
    const chunkSize = 3; // simulate LLM token chunks

    for (let i = 0; i < jsonString.length; i += chunkSize) {
      const chunk = jsonString.slice(i, i + chunkSize);
      const event = \`data: \${JSON.stringify({ chunk })}\\n\\n\`;
      controller.enqueue(encoder.encode(event));
      await sleep(30);
    }

    controller.enqueue(encoder.encode("data: [DONE]\\n\\n"));
    controller.close();
  },
});`}</code>
            </pre>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Client — accumulate chunks and parse with{" "}
              <code className="font-mono text-xs">partial-json</code>
            </p>
            <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
              <code>{`import { parse, Allow } from "partial-json";

let accumulated = "";

// inside the SSE read loop:
buffer += decoder.decode(value, { stream: true });
const events = buffer.split("\\n\\n");
buffer = events.pop() ?? "";

for (const event of events) {
  const line = event.trim();
  if (!line.startsWith("data: ")) continue;
  const data = line.slice("data: ".length);

  if (data === "[DONE]") { setIsDone(true); break; }

  const { chunk } = JSON.parse(data);
  accumulated += chunk;
  setRawJson(accumulated);

  // parse the incomplete JSON — returns whatever is valid so far
  const partial = parse(accumulated, Allow.ALL);
  setParsed(partial);
}`}</code>
            </pre>
          </div>
        </div>

        {/* Why partial-json */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Why <code className="font-mono text-2xl">partial-json</code>?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            The native{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              JSON.parse
            </code>{" "}
            throws the moment it encounters an incomplete token — a dangling
            string, an unclosed array, a missing closing brace. That makes it
            useless for streaming. The{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              partial-json
            </code>{" "}
            library is designed exactly for this scenario: it walks the partial
            string and returns the deepest valid value it can reconstruct,
            controlled by the{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              Allow
            </code>{" "}
            bitmask.
          </p>
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left px-4 py-2.5 font-semibold text-zinc-700 dark:text-zinc-300">
                    Flag
                  </th>
                  <th className="text-left px-4 py-2.5 font-semibold text-zinc-700 dark:text-zinc-300">
                    Allows partial…
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {[
                  ["Allow.STR", "strings"],
                  ["Allow.NUM", "numbers"],
                  ["Allow.ARR", "arrays"],
                  ["Allow.OBJ", "objects"],
                  ["Allow.BOOL", "booleans"],
                  ["Allow.NULL", "null"],
                  ["Allow.ALL", "everything (default)"],
                ].map(([flag, desc]) => (
                  <tr key={flag}>
                    <td className="px-4 py-2.5 font-mono text-zinc-800 dark:text-zinc-200">
                      {flag}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">
                      {desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            Flags are combined with bitwise OR:{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              Allow.STR | Allow.OBJ
            </code>{" "}
            means &ldquo;only surface a field once its string value is
            complete.&rdquo; Using{" "}
            <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
              Allow.ALL
            </code>{" "}
            (the default) gives you the most live feedback — every partial
            string, number, and nested structure is surfaced as soon as any
            bytes arrive.
          </p>
        </div>
      </main>
    </div>
  );
}
