import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export interface Note {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface Todo {
    id: string;
    text: string;
    isCompleted: boolean;
    isCritical: boolean;
    deadline?: string;
    createdAt: string;
}

export interface LinkItem {
    id: string;
    title: string;
    description: string;
    url: string;
    createdAt: string;
}

interface AppState {
    notes: Note[];
    todos: Todo[];
    links: LinkItem[];
    addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;
    addTodo: (text: string, isCritical?: boolean, deadline?: string) => void;
    toggleTodo: (id: string) => void;
    deleteTodo: (id: string) => void;
    addLink: (link: Omit<LinkItem, 'id' | 'createdAt'>) => void;
    deleteLink: (id: string) => void;
    updateLink: (id: string, updates: Partial<LinkItem>) => void;
}

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            notes: [],
            todos: [],
            links: [],
            addNote: (note) =>
                set((state) => ({
                    notes: [
                        {
                            id: uuidv4(),
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            ...note,
                        },
                        ...state.notes,
                    ],
                })),
            updateNote: (id, updates) =>
                set((state) => ({
                    notes: state.notes.map((n) =>
                        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
                    ),
                })),
            deleteNote: (id) =>
                set((state) => ({
                    notes: state.notes.filter((n) => n.id !== id),
                })),
            addTodo: (text, isCritical = false, deadline) =>
                set((state) => ({
                    todos: [
                        {
                            id: uuidv4(),
                            text,
                            isCompleted: false,
                            isCritical,
                            deadline,
                            createdAt: new Date().toISOString(),
                        },
                        ...state.todos,
                    ],
                })),
            toggleTodo: (id) =>
                set((state) => ({
                    todos: state.todos.map((t) =>
                        t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
                    ),
                })),
            deleteTodo: (id) =>
                set((state) => ({
                    todos: state.todos.filter((t) => t.id !== id),
                })),
            addLink: (link) =>
                set((state) => ({
                    links: [
                        {
                            id: uuidv4(),
                            createdAt: new Date().toISOString(),
                            ...link,
                        },
                        ...state.links,
                    ],
                })),
            deleteLink: (id) =>
                set((state) => ({
                    links: state.links.filter((l) => l.id !== id),
                })),
            updateLink: (id, updates) =>
                set((state) => ({
                    links: state.links.map((l) =>
                        l.id === id ? { ...l, ...updates } : l
                    ),
                })),
        }),
        {
            name: 'app-storage',
        }
    )
);
