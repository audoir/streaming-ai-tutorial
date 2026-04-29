import { z } from 'zod';

// A complex RPG hero character schema with nested objects, arrays, and enums
export const heroSchema = z.object({
  hero: z.object({
    name: z.string().describe('Name of the fictional hero'),
    class: z
      .enum(['Warrior', 'Mage', 'Rogue', 'Paladin', 'Ranger'])
      .describe('Character class'),
    level: z
      .number()
      .int()
      .min(1)
      .max(100)
      .describe('Character level between 1 and 100'),
    backstory: z
      .string()
      .describe('Short backstory in 2–3 sentences'),
    stats: z
      .object({
        strength: z.number().int().min(1).max(20),
        dexterity: z.number().int().min(1).max(20),
        intelligence: z.number().int().min(1).max(20),
        charisma: z.number().int().min(1).max(20),
      })
      .describe('Core D&D-style stats (1–20)'),
    abilities: z
      .array(
        z.object({
          name: z.string().describe('Ability name'),
          description: z.string().describe('What the ability does'),
          cooldown: z.number().describe('Cooldown in seconds'),
        }),
      )
      .describe('List of 3 special abilities'),
    equipment: z
      .object({
        weapon: z.string().describe('Primary weapon'),
        armor: z.string().describe('Armor type'),
        accessory: z.string().describe('Special accessory or trinket'),
      })
      .describe('Equipment loadout'),
    alignment: z
      .enum([
        'Lawful Good',
        'Neutral Good',
        'Chaotic Good',
        'Lawful Neutral',
        'True Neutral',
        'Chaotic Neutral',
        'Lawful Evil',
        'Neutral Evil',
        'Chaotic Evil',
      ])
      .describe('Moral alignment'),
  }),
});

export type HeroSchema = typeof heroSchema;
