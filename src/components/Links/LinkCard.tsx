"use client";

import { LinkItem } from "@/lib/store";
import { Link2, MoreVertical, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

interface LinkCardProps {
    link: LinkItem;
    onDelete: (id: string) => void;
    onEdit: (link: LinkItem) => void;
}

export default function LinkCard({ link, onDelete, onEdit }: LinkCardProps) {
    const domain = new URL(link.url).hostname.replace("www.", "");

    return (
        <div className="group relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Link2 size={20} />
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400">
                            <MoreVertical size={16} />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(link)}>
                            <Edit2 size={14} className="mr-2" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="text-red-600 focus:text-red-600"
                            onClick={() => onDelete(link.id)}
                        >
                            <Trash2 size={14} className="mr-2" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-2">
                <h3 className="font-semibold text-zinc-900 dark:text-white line-clamp-1">
                    {link.title}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 min-h-[40px]">
                    {link.description}
                </p>
                <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs text-zinc-400 hover:text-indigo-500 transition-colors mt-2"
                >
                    <Link2 size={12} className="mr-1" />
                    {domain}
                </a>
            </div>

            <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-x-0 bottom-0 top-14 z-0"
                aria-label={`Open ${link.title}`}
            />
        </div>
    );
}
