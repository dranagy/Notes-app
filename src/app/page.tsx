"use client";

import { useStore } from "@/lib/store";
import MeetingWidget from "@/components/Dashboard/MeetingWidget";
import NoteCard from "@/components/Notes/NoteCard";
import TodoItem from "@/components/Todos/TodoItem";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { ArrowRight, Calendar as CalendarIcon, Clock } from "lucide-react";

export default function DashboardPage() {
  const notes = useStore((state) => state.notes);
  const todos = useStore((state) => state.todos);

  const recentNotes = notes.slice(0, 3);
  const criticalTodos = todos.filter((t) => t.isCritical && !t.isCompleted).slice(0, 5);
  const deadlineTodos = todos
    .filter((t) => t.deadline && !t.isCompleted)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Row: Events and Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <MeetingWidget />
        </section>

        <section className="flex flex-col h-full">
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col h-full max-h-[500px]">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50 flex-shrink-0">
              <h3 className="font-semibold flex items-center gap-2 text-zinc-900 dark:text-zinc-50">
                <Clock className="h-4 w-4" />
                Upcoming Deadlines
              </h3>
              <Link href="/todos">
                <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                  View all
                </Button>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {deadlineTodos.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-center space-y-2">
                  <Clock className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No upcoming deadlines.
                  </p>
                </div>
              ) : (
                deadlineTodos.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} />
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Critical Tasks */}
        <div className="md:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Critical Tasks
            </h2>
            <Link href="/todos">
              <Button variant="link" size="sm" className="px-0">
                View all
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {criticalTodos.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No critical tasks pending.
              </p>
            ) : (
              criticalTodos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
              ))
            )}
          </div>
        </div>

        {/* Right Column: Recent Notes */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Recent Notes
            </h2>
            <Link href="/notes">
              <Button variant="ghost" size="sm" className="gap-2">
                View all notes <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {recentNotes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center">
              <p className="text-zinc-500 dark:text-zinc-400 mb-4">
                You haven't created any notes yet.
              </p>
              <Link href="/notes">
                <Button>Create your first note</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentNotes.map((note) => (
                <NoteCard key={note.id} note={note} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
