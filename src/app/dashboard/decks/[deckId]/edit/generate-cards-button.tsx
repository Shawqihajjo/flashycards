"use client";

import { InfoIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AI_CARD_COUNT } from "@/lib/validation/ai";

import { generateCardsWithAi } from "./actions";

type GenerateCardsButtonProps = {
  deckId: string;
  /** Computed on the server from `has()`; the action re-checks it. */
  canUseAi: boolean;
  /** Whether the deck has a non-empty description (title is required). */
  hasDescription: boolean;
};

export function GenerateCardsButton({
  deckId,
  canUseAi,
  hasDescription,
}: GenerateCardsButtonProps) {
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!canUseAi) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/pricing" />}
              />
            }
          >
            <SparklesIcon data-icon="inline-start" />
            Generate cards with AI
          </TooltipTrigger>
          <TooltipContent>
            Generating cards with AI is a paid feature. Click to view pricing
            and upgrade to Pro.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  if (!hasDescription) {
    return (
      <div className="flex flex-col gap-2">
        <div>
          <Button variant="outline" disabled>
            <SparklesIcon data-icon="inline-start" />
            Generate cards with AI
          </Button>
        </div>
        <Alert className="max-w-sm">
          <InfoIcon />
          <AlertTitle>Add a description first</AlertTitle>
          <AlertDescription>
            AI uses the deck title and description to generate cards. Add a
            description in the deck details above, save it, then try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  function handleClick() {
    setMessage(null);
    startTransition(async () => {
      const result = await generateCardsWithAi({ deckId });
      setMessage(
        result.success
          ? {
              type: "success",
              text: `Added ${result.count} AI-generated ${result.count === 1 ? "card" : "cards"}.`,
            }
          : { type: "error", text: result.error },
      );
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button variant="outline" onClick={handleClick} disabled={isPending}>
          {isPending ? (
            <Loader2Icon data-icon="inline-start" className="animate-spin" />
          ) : (
            <SparklesIcon data-icon="inline-start" />
          )}
          {isPending
            ? "Generating..."
            : "Generate cards with AI"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Generates {AI_CARD_COUNT} cards from the deck title and description.
      </p>
      {message && (
        <p
          className={
            message.type === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
