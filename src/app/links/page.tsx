"use client";

import LinksList from "@/components/Links/LinksList";

export default function LinksPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div className="text-center md:text-left space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Important Links
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Document and access your most important resources in one place.
                </p>
            </div>

            <LinksList />
        </div>
    );
}
