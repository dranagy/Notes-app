"use client";

import { useStore, type Note } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface NoteCardProps {
    note: Note;
}

export default function NoteCard({ note }: NoteCardProps) {
    const deleteNote = useStore((state) => state.deleteNote);

    return (
        <div className="group relative bg-white dark:bg-zinc-900 rounded-lg p-4 shadow-sm border border-zinc-200 dark:border-zinc-800 hover:shadow-md transition-shadow">
            <h3 className="font-semibold text-lg mb-2 text-zinc-900 dark:text-zinc-100">
                {note.title}
            </h3>
            <p className="text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap mb-8">
                {note.content}
            </p>
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                <span className="text-xs text-zinc-400">
                    {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={() => deleteNote(note.id)}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
