import type { Metadata } from "next";
import { Suspense } from "react";

import { DeckList, DeckListSkeleton } from "./deck-list";
import { NewDeckAction } from "./new-deck-action";

export const metadata: Metadata = {
  title: "Dashboard | FlashyCardy",
};

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Your flashcard decks.</p>
        </div>
        <Suspense fallback={null}>
          <NewDeckAction />
        </Suspense>
      </div>

      <Suspense fallback={<DeckListSkeleton />}>
        <DeckList />
      </Suspense>
    </main>
  );
}
