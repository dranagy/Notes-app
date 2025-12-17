"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

export default function NoteEditor() {
    const addNote = useStore((state) => state.addNote);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isExpanded, setIsExpanded] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() && !content.trim()) return;

        addNote({
            title,
            content,
        });

        setTitle("");
        setContent("");
        setIsExpanded(false);
    };

    return (
        <div className="w-full max-w-2xl mx-auto mb-8">
            <form
                onSubmit={handleSubmit}
                className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800 p-4 transition-all"
            >
                {isExpanded && (
                    <Input
                        placeholder="Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mb-2 border-none px-0 text-lg font-semibold placeholder:font-normal focus-visible:ring-0 bg-transparent"
                    />
                )}
                <Textarea
                    placeholder="Take a note..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onClick={() => setIsExpanded(true)}
                    className="min-h-[40px] resize-none border-none px-0 focus-visible:ring-0 bg-transparent"
                />
                {isExpanded && (
                    <div className="flex justify-end mt-2 gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setIsExpanded(false);
                                setTitle("");
                                setContent("");
                            }}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" size="sm">
                            Save
                        </Button>
                    </div>
                )}
            </form>
        </div>
    );
}
