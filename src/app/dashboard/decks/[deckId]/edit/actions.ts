"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { generateFlashcards } from "@/lib/ai/generate-cards";
import { FEATURES } from "@/lib/billing";
import {
  deleteCard as deleteCardRecord,
  insertCard,
  insertCards,
  updateCard as updateCardRecord,
} from "@/lib/db/queries/cards";
import { getDeckWithCards } from "@/lib/db/queries/decks";
import {
  AI_CARD_COUNT,
  generateCardsSchema,
  type GenerateCardsInput,
} from "@/lib/validation/ai";
import {
  createCardSchema,
  deleteCardSchema,
  updateCardSchema,
  type CreateCardInput,
  type DeleteCardInput,
  type UpdateCardInput,
} from "@/lib/validation/card";

export type CardActionResult =
  | { success: true }
  | { success: false; error: string };

function revalidateDeckPages() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/decks/[deckId]", "layout");
}

export async function createCard(
  input: CreateCardInput,
): Promise<CardActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = createCardSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const { deckId, ...data } = parsed.data;
  const card = await insertCard(userId, deckId, data);
  if (!card) return { success: false, error: "Deck not found" };

  revalidateDeckPages();
  return { success: true };
}

export async function updateCard(
  input: UpdateCardInput,
): Promise<CardActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = updateCardSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const { cardId, ...data } = parsed.data;
  const updated = await updateCardRecord(userId, cardId, data);
  if (!updated) return { success: false, error: "Card not found" };

  revalidateDeckPages();
  return { success: true };
}

export async function deleteCard(
  input: DeleteCardInput,
): Promise<CardActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = deleteCardSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  const deleted = await deleteCardRecord(userId, parsed.data.cardId);
  if (!deleted) return { success: false, error: "Card not found" };

  revalidateDeckPages();
  return { success: true };
}

export type GenerateCardsResult =
  | { success: true; count: number }
  | { success: false; error: string };

export async function generateCardsWithAi(
  input: GenerateCardsInput,
): Promise<GenerateCardsResult> {
  const { userId, has } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = generateCardsSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  // Re-check the feature on the server before calling the AI provider.
  if (!has({ feature: FEATURES.aiFlashCardGenerated })) {
    return {
      success: false,
      error: "AI flashcard generation requires the Pro plan.",
    };
  }

  // Verifies ownership and provides the title/description used as the topic.
  const deck = await getDeckWithCards(userId, parsed.data.deckId);
  if (!deck) return { success: false, error: "Deck not found" };

  if (!deck.name.trim() || !deck.description?.trim()) {
    return {
      success: false,
      error: "Add a title and description to this deck before generating cards.",
    };
  }

  try {
    const generated = await generateFlashcards(deck, AI_CARD_COUNT);
    const count = await insertCards(userId, deck.id, generated);
    if (count === null) return { success: false, error: "Deck not found" };

    revalidateDeckPages();
    return { success: true, count };
  } catch {
    return {
      success: false,
      error: "Failed to generate flashcards. Please try again.",
    };
  }
}
