"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import TodoItem from "./TodoItem";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { AlertCircle, Plus, Calendar } from "lucide-react";
import { DatePicker } from "@/components/ui/DatePicker";

export default function TodoList() {
    const todos = useStore((state) => state.todos);
    const addTodo = useStore((state) => state.addTodo);
    const [text, setText] = useState("");
    const [isCritical, setIsCritical] = useState(false);
    const [deadline, setDeadline] = useState<Date | undefined>(undefined);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        addTodo(text, isCritical, deadline?.toISOString());
        setText("");
        setIsCritical(false);
        setDeadline(undefined);
    };

    const sortedTodos = [...todos].sort((a, b) => {
        // Sort by completion status (incomplete first)
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        // Then by criticality (critical first)
        if (a.isCritical !== b.isCritical) return a.isCritical ? -1 : 1;
        // Then by creation date (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <form onSubmit={handleSubmit} className="flex gap-4 items-start">
                <div className="flex-1 space-y-2">
                    <Input
                        placeholder="Add a new task..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="bg-white dark:bg-zinc-900"
                    />
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="critical"
                            checked={isCritical}
                            onCheckedChange={(checked) => setIsCritical(checked as boolean)}
                            className="data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500 border-zinc-300"
                        />
                        <label
                            htmlFor="critical"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2 text-zinc-600 dark:text-zinc-400"
                        >
                            Mark as Critical
                            <AlertCircle className="h-3 w-3 text-red-500" />
                        </label>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-2">
                            Deadline
                            <Calendar className="h-3 w-3" />
                        </span>
                        <DatePicker
                            value={deadline}
                            onChange={setDeadline}
                            className="w-auto"
                        />
                    </div>
                </div>
                <Button type="submit" disabled={!text.trim()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                </Button>
            </form>

            <div className="space-y-2">
                {sortedTodos.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">
                        No tasks yet. Stay productive!
                    </div>
                ) : (
                    sortedTodos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
                )}
            </div>
        </div>
    );
}
