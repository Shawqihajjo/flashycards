import { auth } from "@clerk/nextjs/server";
import { ArrowLeftIcon, PlayIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FEATURES } from "@/lib/billing";
import { getDeckWithCards } from "@/lib/db/queries/decks";
import { deckIdSchema } from "@/lib/validation/deck";

import { DeleteDeckButton } from "../../../delete-deck-button";
import { CardFormDialog } from "./card-form-dialog";
import { DeleteCardButton } from "./delete-card-button";
import { EditDeckForm } from "./edit-deck-form";
import { GenerateCardsButton } from "./generate-cards-button";

export const metadata: Metadata = {
  title: "Edit deck | FlashyCardy",
};

export default function EditDeckPage({
  params,
}: PageProps<"/dashboard/decks/[deckId]/edit">) {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-background px-4 py-8 text-foreground sm:px-8">
      <Suspense fallback={<EditSkeleton />}>
        {params.then(({ deckId }) => (
          <EditContent deckId={deckId} />
        ))}
      </Suspense>
    </main>
  );
}

async function EditContent({ deckId }: { deckId: string }) {
  const { userId, has } = await auth();
  if (!userId) {
    redirect("/");
  }
  const canUseAi = has({ feature: FEATURES.aiFlashCardGenerated });

  const parsedId = deckIdSchema.safeParse(deckId);
  if (!parsedId.success) {
    notFound();
  }

  const deck = await getDeckWithCards(userId, parsedId.data, {
    cardOrder: "updated-desc",
  });
  if (!deck) {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Button
          variant="link"
          size="sm"
          className="w-fit px-0"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back to dashboard
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Edit deck</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={`/dashboard/decks/${deck.id}/study`} />}
            >
              <PlayIcon data-icon="inline-start" />
              Study
            </Button>
            <DeleteDeckButton
              deckId={deck.id}
              deckName={deck.name}
              redirectTo="/dashboard"
            />
          </div>
        </div>
      </div>

      <EditDeckForm deck={deck} />

      <Card>
        <CardHeader>
          <CardTitle>Cards</CardTitle>
          <CardDescription>
            {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"} in
            this deck.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start gap-2">
            <CardFormDialog mode="create" deckId={deck.id} />
            <GenerateCardsButton
              deckId={deck.id}
              canUseAi={canUseAi}
              hasDescription={
                Boolean(deck.name.trim()) && Boolean(deck.description?.trim())
              }
            />
          </div>
          {deck.cards.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This deck doesn&apos;t have any cards yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {deck.cards.map((card) => (
                <li key={card.id}>
                  <Card size="sm">
                    <CardContent className="flex items-start gap-2">
                      <div className="grid min-w-0 flex-1 gap-1">
                        <p className="font-medium wrap-break-word whitespace-pre-wrap">
                          {card.front}
                        </p>
                        <p className="text-sm text-muted-foreground wrap-break-word whitespace-pre-wrap">
                          {card.back}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center">
                        <CardFormDialog mode="edit" card={card} />
                        <DeleteCardButton cardId={card.id} />
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function EditSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
    </div>
  );
}
