"use client";

import TodoList from "@/components/Todos/TodoList";

export default function TodosPage() {
    return (
        <div className="space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    To-Do List
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage your tasks and priorities.
                </p>
            </div>

            <TodoList />
        </div>
    );
}
