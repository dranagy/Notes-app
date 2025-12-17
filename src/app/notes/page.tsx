"use client";

import { useStore } from "@/lib/store";
import NoteEditor from "@/components/Notes/NoteEditor";
import NoteCard from "@/components/Notes/NoteCard";

export default function NotesPage() {
    const notes = useStore((state) => state.notes);

    return (
        <div className="space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Notes
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Capture your thoughts and ideas.
                </p>
            </div>

            <NoteEditor />

            {notes.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-zinc-500 dark:text-zinc-400">
                        No notes yet. Create one above!
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {notes.map((note) => (
                        <NoteCard key={note.id} note={note} />
                    ))}
                </div>
            )}
        </div>
    );
}
