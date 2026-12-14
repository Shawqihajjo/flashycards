import { z } from "zod";

/** Number of cards generated per AI request (fixed, never client-controlled). */
export const AI_CARD_COUNT = 20;

/** Only the deck id is accepted; the topic is read from the owned deck. */
export const generateCardsSchema = z.object({
  deckId: z.uuid(),
});
export type GenerateCardsInput = z.input<typeof generateCardsSchema>;

export const generatedCardSchema = z.object({
  front: z.string().trim().min(1).max(500),
  back: z.string().trim().min(1).max(1000),
});
export const generatedCardsSchema = z.object({
  cards: z.array(generatedCardSchema),
});
export type GeneratedCard = z.infer<typeof generatedCardSchema>;
