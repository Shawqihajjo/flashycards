"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cardFormSchema } from "@/lib/validation/card";

import { createCard, updateCard } from "./actions";

type CardFormDialogProps =
  | { mode: "create"; deckId: string }
  | { mode: "edit"; card: { id: string; front: string; back: string } };

export function CardFormDialog(props: CardFormDialogProps) {
  const initial = props.mode === "edit" ? props.card : null;

  const [open, setOpen] = useState(false);
  const [front, setFront] = useState(initial?.front ?? "");
  const [back, setBack] = useState(initial?.back ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    // Reset to the saved values (or blank) whenever the dialog opens/closes.
    setFront(initial?.front ?? "");
    setBack(initial?.back ?? "");
    setError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = cardFormSchema.safeParse({ front, back });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    startTransition(async () => {
      const result =
        props.mode === "edit"
          ? await updateCard({ cardId: props.card.id, front, back })
          : await createCard({ deckId: props.deckId, front, back });

      if (result.success) {
        setOpen(false);
        setFront(props.mode === "edit" ? front : "");
        setBack(props.mode === "edit" ? back : "");
      } else {
        setError(result.error);
      }
    });
  }

  const isEdit = props.mode === "edit";
  const idPrefix = isEdit ? `card-${props.card.id}` : "new-card";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {isEdit ? (
        <DialogTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Edit card" />
          }
        >
          <PencilIcon />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          Add card
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit card" : "Add card"}</DialogTitle>
            <DialogDescription>
              The front is the prompt; the back is the answer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={`${idPrefix}-front`}>Front</Label>
            <Textarea
              id={`${idPrefix}-front`}
              value={front}
              onChange={(e) => setFront(e.target.value)}
              maxLength={1000}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${idPrefix}-back`}>Back</Label>
            <Textarea
              id={`${idPrefix}-back`}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              maxLength={1000}
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEdit ? "Save card" : "Add card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
