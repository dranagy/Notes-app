"use client";

import { useStore, type Todo } from "@/lib/store";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { Trash2, AlertCircle, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface TodoItemProps {
    todo: Todo;
}

export default function TodoItem({ todo }: TodoItemProps) {
    const toggleTodo = useStore((state) => state.toggleTodo);
    const deleteTodo = useStore((state) => state.deleteTodo);

    return (
        <div
            className={cn(
                "flex items-center justify-between p-3 rounded-lg border transition-all",
                todo.isCompleted
                    ? "bg-zinc-50 border-zinc-100 dark:bg-zinc-900/50 dark:border-zinc-900"
                    : "bg-white border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800",
                todo.isCritical && !todo.isCompleted && "border-red-200 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10"
            )}
        >
            <div className="flex items-center gap-3 flex-1">
                <Checkbox
                    checked={todo.isCompleted}
                    onCheckedChange={() => toggleTodo(todo.id)}
                    className={cn(
                        todo.isCritical && !todo.isCompleted && "border-red-400 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500"
                    )}
                />
                <span
                    className={cn(
                        "text-sm font-medium transition-colors",
                        todo.isCompleted && "text-zinc-400 line-through",
                        todo.isCritical && !todo.isCompleted && "text-red-700 dark:text-red-400"
                    )}
                >
                    {todo.text}
                </span>
                {todo.isCritical && !todo.isCompleted && (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                )}
                {todo.deadline && (
                    <div className={cn(
                        "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium",
                        todo.isCompleted
                            ? "bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                            : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    )}>
                        <Calendar className="h-3 w-3" />
                        {format(new Date(todo.deadline), "MMM d, yyyy")}
                    </div>
                )}
            </div>
            <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteTodo(todo.id)}
                className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-transparent"
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div >
    );
}
