"use client";

import { useState, useEffect } from "react";
import { LinkItem } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { X } from "lucide-react";

interface AddLinkModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (link: Omit<LinkItem, "id" | "createdAt">) => void;
    onUpdate: (id: string, updates: Partial<LinkItem>) => void;
    editLink?: LinkItem | null;
}

export default function AddLinkModal({
    isOpen,
    onClose,
    onSave,
    onUpdate,
    editLink,
}: AddLinkModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [url, setUrl] = useState("");

    useEffect(() => {
        if (editLink) {
            setTitle(editLink.title);
            setDescription(editLink.description);
            setUrl(editLink.url);
        } else {
            setTitle("");
            setDescription("");
            setUrl("");
        }
    }, [editLink, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !url.trim()) return;

        if (editLink) {
            onUpdate(editLink.id, { title, description, url });
        } else {
            onSave({ title, description, url });
        }
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="flex justify-between items-center p-4 border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                        {editLink ? "Edit Link" : "Add New Link"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            Title
                        </label>
                        <Input
                            required
                            placeholder="e.g. Project Documentation"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            URL
                        </label>
                        <Input
                            required
                            type="url"
                            placeholder="https://example.com"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            Description
                        </label>
                        <Textarea
                            placeholder="Briefly describe what this link is for..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="resize-none"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={!title.trim() || !url.trim()}>
                            {editLink ? "Save Changes" : "Add Link"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
