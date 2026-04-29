"use client";

import Link from "next/link";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { heroSchema } from "../../api/stream-object/schema";

// Stat bar component for visual display
function StatBar({ label, value }: { label: string; value?: number }) {
  const pct = value != null ? Math.round((value / 20) * 100) : 0;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="capitalize">{label}</span>
        <span>{value ?? "—"}</span>
      </div>
      <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// Alignment badge colors
const alignmentColors: Record<string, string> = {
  "Lawful Good": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "Neutral Good": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  "Chaotic Good": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  "Lawful Neutral": "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  "True Neutral": "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  "Chaotic Neutral": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  "Lawful Evil": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  "Neutral Evil": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  "Chaotic Evil": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const classEmoji: Record<string, string> = {
  Warrior: "⚔️",
  Mage: "🔮",
  Rogue: "🗡️",
  Paladin: "🛡️",
  Ranger: "🏹",
};

function Code({ children }: { children: string }) {
  return (
    <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
      {children}
    </code>
  );
}

export default function StreamObjectPage() {
  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/stream-object",
    schema: heroSchema,
  });

  const hero = object?.hero;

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
            Stream Object with Zod Schema
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-7">
            Use the Vercel AI SDK&apos;s{" "}
            <Code>streamText</Code> with <Code>Output.object</Code> on the
            server and the <Code>experimental_useObject</Code> hook on the
            client to stream a complex, nested JSON object in real-time —
            validated by a Zod schema as it arrives.
          </p>
        </div>

        {/* How it works */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            How it works
          </h2>
          <ol className="list-decimal list-inside flex flex-col gap-2 text-zinc-600 dark:text-zinc-400 text-sm leading-7">
            <li>
              A shared Zod schema defines the shape of the object on both the
              client and server (
              <Code>app/api/stream-object/schema.ts</Code>).
            </li>
            <li>
              The client calls <Code>submit(prompt)</Code> from{" "}
              <Code>experimental_useObject</Code>, which POSTs to{" "}
              <Code>/api/stream-object</Code>.
            </li>
            <li>
              The server calls <Code>streamText()</Code> with{" "}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">
                Output.object({"{ schema }"})
              </code>{" "}
              and returns <Code>result.toTextStreamResponse()</Code> — a plain
              text stream of raw JSON.
            </li>
            <li>
              The hook reads the stream, uses{" "}
              <Code>parsePartialJson</Code> internally to parse incomplete JSON
              chunks, and exposes the growing <Code>object</Code> in real-time.
            </li>
            <li>
              The UI renders each field as it arrives — nested objects, arrays,
              and enums all appear progressively.
            </li>
          </ol>
        </div>

        {/* Live demo */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Live demo
          </h2>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col gap-6">
            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => submit("a dark fantasy world with ancient magic")}
                disabled={isLoading}
                className="flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900 px-5 py-2.5 text-sm font-medium transition-opacity disabled:opacity-40 hover:opacity-80"
              >
                {isLoading ? (
                  <>
                    <span className="inline-block w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 border-t-transparent animate-spin" />
                    Generating…
                  </>
                ) : (
                  "Generate Hero"
                )}
              </button>
              {isLoading && (
                <button
                  onClick={() => stop()}
                  className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                >
                  Stop
                </button>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-500">{error.message}</p>
            )}

            {/* Hero card — renders progressively as fields stream in */}
            {object && (
              <div className="flex flex-col gap-6">
                {/* Header row */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-2xl font-bold text-black dark:text-zinc-50">
                      {hero?.name ?? (
                        <span className="inline-block w-32 h-6 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
                      )}
                    </h3>
                    {hero?.class && (
                      <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                        {classEmoji[hero.class] ?? ""} {hero.class}
                      </span>
                    )}
                    {hero?.level != null && (
                      <span className="text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-full">
                        Lv. {hero.level}
                      </span>
                    )}
                    {hero?.alignment && (
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          alignmentColors[hero.alignment] ??
                          "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {hero.alignment}
                      </span>
                    )}
                  </div>
                  {hero?.backstory && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-6 mt-1">
                      {hero.backstory}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Stats */}
                  {hero?.stats && (
                    <div className="flex flex-col gap-3">
                      <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                        Stats
                      </h4>
                      <div className="flex flex-col gap-2">
                        <StatBar label="Strength" value={hero.stats.strength} />
                        <StatBar label="Dexterity" value={hero.stats.dexterity} />
                        <StatBar label="Intelligence" value={hero.stats.intelligence} />
                        <StatBar label="Charisma" value={hero.stats.charisma} />
                      </div>
                    </div>
                  )}

                  {/* Equipment */}
                  {hero?.equipment && (
                    <div className="flex flex-col gap-3">
                      <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                        Equipment
                      </h4>
                      <dl className="flex flex-col gap-1.5 text-sm">
                        {hero.equipment.weapon && (
                          <div className="flex gap-2">
                            <dt className="text-zinc-400 dark:text-zinc-500 w-20 shrink-0">
                              Weapon
                            </dt>
                            <dd className="text-zinc-700 dark:text-zinc-300">
                              {hero.equipment.weapon}
                            </dd>
                          </div>
                        )}
                        {hero.equipment.armor && (
                          <div className="flex gap-2">
                            <dt className="text-zinc-400 dark:text-zinc-500 w-20 shrink-0">
                              Armor
                            </dt>
                            <dd className="text-zinc-700 dark:text-zinc-300">
                              {hero.equipment.armor}
                            </dd>
                          </div>
                        )}
                        {hero.equipment.accessory && (
                          <div className="flex gap-2">
                            <dt className="text-zinc-400 dark:text-zinc-500 w-20 shrink-0">
                              Accessory
                            </dt>
                            <dd className="text-zinc-700 dark:text-zinc-300">
                              {hero.equipment.accessory}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  )}
                </div>

                {/* Abilities */}
                {hero?.abilities && hero.abilities.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                      Abilities
                    </h4>
                    <div className="flex flex-col gap-2">
                      {hero.abilities.map((ability, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-zinc-100 dark:border-zinc-800 p-3 flex flex-col gap-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-black dark:text-zinc-50">
                              {ability?.name ?? (
                                <span className="inline-block w-24 h-4 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />
                              )}
                            </span>
                            {ability?.cooldown != null && (
                              <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0">
                                {ability.cooldown}s cooldown
                              </span>
                            )}
                          </div>
                          {ability?.description && (
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-5">
                              {ability.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {!object && !isLoading && (
              <p className="text-zinc-400 dark:text-zinc-600 text-sm italic">
                Press &ldquo;Generate Hero&rdquo; to stream a character profile…
              </p>
            )}
          </div>
        </div>

        {/* Key code */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Key code
          </h2>

          <div className="flex flex-col gap-6">
            {/* Schema */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Shared schema —{" "}
                <code className="font-mono text-xs">
                  app/api/stream-object/schema.ts
                </code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`import { z } from 'zod';

export const heroSchema = z.object({
  hero: z.object({
    name: z.string().describe('Name of the fictional hero'),
    class: z.enum(['Warrior', 'Mage', 'Rogue', 'Paladin', 'Ranger']),
    level: z.number().int().min(1).max(100),
    backstory: z.string().describe('Short backstory in 2–3 sentences'),
    stats: z.object({
      strength: z.number().int().min(1).max(20),
      dexterity: z.number().int().min(1).max(20),
      intelligence: z.number().int().min(1).max(20),
      charisma: z.number().int().min(1).max(20),
    }),
    abilities: z.array(z.object({
      name: z.string(),
      description: z.string(),
      cooldown: z.number(),
    })).describe('List of 3 special abilities'),
    equipment: z.object({
      weapon: z.string(),
      armor: z.string(),
      accessory: z.string(),
    }),
    alignment: z.enum([
      'Lawful Good', 'Neutral Good', 'Chaotic Good',
      'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
      'Lawful Evil', 'Neutral Evil', 'Chaotic Evil',
    ]),
  }),
});`}</code>
              </pre>
            </div>

            {/* Server */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Server —{" "}
                <code className="font-mono text-xs">
                  app/api/stream-object/route.ts
                </code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`import { openai } from '@ai-sdk/openai';
import { streamText, Output } from 'ai';
import { heroSchema } from './schema';

export const maxDuration = 30;

export async function POST(req: Request) {
  const context = await req.json();

  const result = streamText({
    model: openai.chat('gpt-4o'),
    output: Output.object({ schema: heroSchema }),
    prompt: \`Generate a detailed RPG hero for: \${context}\`,
  });

  return result.toTextStreamResponse();
}`}</code>
              </pre>
            </div>

            {/* Client */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Client —{" "}
                <code className="font-mono text-xs">
                  app/tutorials/stream-object/page.tsx
                </code>
              </p>
              <pre className="rounded-lg bg-zinc-950 text-zinc-100 text-xs p-5 overflow-x-auto leading-6">
                <code>{`'use client';

import { experimental_useObject as useObject } from '@ai-sdk/react';
import { heroSchema } from '../../api/stream-object/schema';

export default function Page() {
  const { object, submit, isLoading, stop } = useObject({
    api: '/api/stream-object',
    schema: heroSchema,
  });

  const hero = object?.hero;

  return (
    <div>
      <button onClick={() => submit('a dark fantasy world')}
              disabled={isLoading}>
        Generate Hero
      </button>
      {isLoading && <button onClick={stop}>Stop</button>}

      {hero && (
        <div>
          <h2>{hero?.name}</h2>
          <p>{hero?.class} · Lv. {hero?.level}</p>
          <p>{hero?.backstory}</p>
          {/* stats, abilities, equipment render as they arrive */}
        </div>
      )}
    </div>
  );
}`}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Why streamObject */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-black dark:text-zinc-50">
            Why <Code>streamObject</Code>?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            When generating structured data, waiting for the entire JSON object
            to complete before rendering creates a poor user experience —
            especially for large, nested schemas. <Code>streamObject</Code>{" "}
            solves this by streaming the raw JSON text as it is generated.
            On the client, <Code>experimental_useObject</Code> uses{" "}
            <Code>parsePartialJson</Code> to parse incomplete JSON in real-time,
            exposing a growing <Code>object</Code> that your UI can render
            progressively.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-7">
            The Zod schema serves two purposes: it tells the model exactly what
            shape to generate (via JSON Schema in the request), and it provides
            type safety on the client so TypeScript knows the shape of{" "}
            <Code>object</Code> at every point during streaming. Fields that
            haven&apos;t arrived yet are <Code>undefined</Code>, which is why
            the JSX uses optional chaining (<Code>hero?.name</Code>) throughout.
          </p>
        </div>
      </main>
    </div>
  );
}
