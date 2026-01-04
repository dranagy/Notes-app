"use client";

import { useState } from "react";
import { useStore, LinkItem } from "@/lib/store";
import { Plus, Search, LayoutGrid, List } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import LinkCard from "./LinkCard";
import AddLinkModal from "./AddLinkModal";

export default function LinksList() {
    const { links, addLink, deleteLink, updateLink } = useStore();
    const [searchQuery, setSearchQuery] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLink, setEditingLink] = useState<LinkItem | null>(null);

    const filteredLinks = links.filter(
        (link) =>
            link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            link.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            link.url.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleEdit = (link: LinkItem) => {
        setEditingLink(link);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingLink(null);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <Input
                        placeholder="Search links, title, or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-zinc-50 dark:bg-zinc-900 border-none ring-1 ring-zinc-200 dark:ring-zinc-800 focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 mr-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 bg-white dark:bg-zinc-800 shadow-sm">
                            <LayoutGrid size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                            <List size={16} />
                        </Button>
                    </div>
                    <Button onClick={handleAdd} className="flex-1 md:flex-none bg-indigo-600 hover:bg-indigo-700 text-white">
                        <Plus size={18} className="mr-2" />
                        Add New Link
                    </Button>
                </div>
            </div>

            {filteredLinks.length === 0 ? (
                <div className="text-center py-20 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800">
                    <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Plus className="text-zinc-400" size={24} />
                    </div>
                    <h3 className="text-lg font-medium text-zinc-900 dark:text-white mb-1">
                        {searchQuery ? "No links found matching your search" : "No links added yet"}
                    </h3>
                    <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-xs mx-auto">
                        {searchQuery
                            ? "Try adjusting your search terms or add a new link."
                            : "Keep all your important resources in one place for easy access."}
                    </p>
                    <Button onClick={handleAdd} variant="outline" className="border-indigo-200 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                        Add Your First Link
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredLinks.map((link) => (
                        <LinkCard
                            key={link.id}
                            link={link}
                            onDelete={deleteLink}
                            onEdit={handleEdit}
                        />
                    ))}

                    {/* Add shortcut card shown at the end of the grid like in the image */}
                    <button
                        onClick={handleAdd}
                        className="group flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-indigo-900/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all min-h-[180px]"
                    >
                        <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Plus className="text-zinc-400 group-hover:text-indigo-500" size={24} />
                        </div>
                        <span className="font-medium text-zinc-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            Add New Link
                        </span>
                    </button>
                </div>
            )}

            <AddLinkModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={addLink}
                onUpdate={updateLink}
                editLink={editingLink}
            />
        </div>
    );
}
