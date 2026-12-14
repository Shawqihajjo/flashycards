import { auth } from "@clerk/nextjs/server";
import { SparklesIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FEATURES, FREE_DECK_LIMIT } from "@/lib/billing";
import { countDecks } from "@/lib/db/queries/decks";

import { CreateDeckDialog } from "./create-deck-dialog";

/**
 * Shows the "New deck" button, or an upgrade prompt once a free user has
 * reached the deck limit. The server action enforces the limit as well.
 */
export async function NewDeckAction() {
  const { userId, has } = await auth();
  if (!userId) redirect("/");

  const canCreate =
    has({ feature: FEATURES.unlimitedDecks }) ||
    (await countDecks(userId)) < FREE_DECK_LIMIT;

  if (canCreate) return <CreateDeckDialog />;

  return (
    <Alert className="max-w-sm">
      <SparklesIcon />
      <AlertTitle>Deck limit reached</AlertTitle>
      <AlertDescription>
        <p>
          Free plans are limited to {FREE_DECK_LIMIT} decks. Upgrade to Pro for
          unlimited decks.
        </p>
        <Button
          size="sm"
          nativeButton={false}
          render={<Link href="/pricing" />}
        >
          Upgrade to Pro
        </Button>
      </AlertDescription>
    </Alert>
  );
}
