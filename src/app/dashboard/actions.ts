"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import {
  deleteDeck as deleteDeckRecord,
  insertDeck,
  insertDeckWithLimit,
  updateDeck as updateDeckRecord,
} from "@/lib/db/queries/decks";
import { FEATURES, FREE_DECK_LIMIT } from "@/lib/billing";
import {
  createDeckSchema,
  deleteDeckSchema,
  updateDeckSchema,
  type CreateDeckInput,
  type DeleteDeckInput,
  type UpdateDeckInput,
} from "@/lib/validation/deck";

export type DeckActionResult =
  | { success: true }
  | { success: false; error: string };

export type CreateDeckResult = DeckActionResult;

export async function createDeck(
  input: CreateDeckInput,
): Promise<DeckActionResult> {
  const { userId, has } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = createDeckSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  if (has({ feature: FEATURES.unlimitedDecks })) {
    await insertDeck(userId, parsed.data);
  } else {
    const created = await insertDeckWithLimit(
      userId,
      parsed.data,
      FREE_DECK_LIMIT,
    );
    if (!created) {
      return {
        success: false,
        error: "Deck limit reached. Upgrade to Pro for unlimited decks.",
      };
    }
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateDeck(
  input: UpdateDeckInput,
): Promise<DeckActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = updateDeckSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const { deckId, ...data } = parsed.data;
  const updated = await updateDeckRecord(userId, deckId, data);
  if (!updated) return { success: false, error: "Deck not found" };

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/decks/${deckId}`, "layout");
  return { success: true };
}

export async function deleteDeck(
  input: DeleteDeckInput,
): Promise<DeckActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = deleteDeckSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  const deleted = await deleteDeckRecord(userId, parsed.data.deckId);
  if (!deleted) return { success: false, error: "Deck not found" };

  revalidatePath("/dashboard");
  return { success: true };
}
