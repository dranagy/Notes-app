"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Calendar, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import CreateEventModal from "@/components/Calendar/CreateEventModal";
import EventsList from "@/components/Calendar/EventsList";

interface Event {
    uid: string;
    title: string;
    start: string; // ISO string or similar
    end: string;
    location?: string;
    htmlLink?: string; // If available
}

export default function MeetingWidget() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const knownEventIdsRef = useRef<Set<string>>(new Set());

    const fetchMeetings = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/events"); // Updated endpoint
            if (res.status === 401) {
                setIsConnected(false);
                setEvents([]);
            } else if (res.ok) {
                const data = await res.json();
                setIsConnected(true);
                const currentEvents = data.events || [];
                setEvents(currentEvents);

                // Notification Logic
                if (currentEvents.length > 0) {
                    const newEventIds = new Set<string>(currentEvents.map((e: Event) => e.uid));

                    // Identify new events that weren't in the known set
                    currentEvents.forEach((e: Event) => {
                        if (!knownEventIdsRef.current.has(e.uid)) {
                            // It's a new event! Check if we should notify
                            // (Only notify if we already had some known events, to avoid blasting on first load)
                            if (knownEventIdsRef.current.size > 0 && Notification.permission === "granted") {
                                new Notification(`New Event: ${e.title}`, {
                                    body: `Scheduled for ${new Date(e.start).toLocaleString()}`,
                                    icon: '/favicon.ico' // Optional
                                });
                            }
                        }
                    });

                    // Update known set
                    knownEventIdsRef.current = newEventIds;
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Request Notification Permission on mount
        if ("Notification" in window && Notification.permission !== "granted") {
            Notification.requestPermission();
        }

        fetchMeetings();

        // Polling: Refresh every 2 minutes (120000ms)
        const intervalId = setInterval(() => {
            fetchMeetings();
        }, 120000);

        return () => clearInterval(intervalId);
    }, []);

    const handleConnect = () => {
        window.location.href = "/api/auth/login";
    };

    if (loading && events.length === 0) {
        return (
            <div className="h-48 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900 dark:border-zinc-50"></div>
            </div>
        );
    }

    if (!isConnected) {
        return (
            <div className="h-48 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 flex flex-col items-center justify-center text-center space-y-4">
                <Calendar className="h-10 w-10 text-zinc-400" />
                <div>
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                        Connect Calendar
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Sync your Zoho meetings to see them here.
                    </p>
                </div>
                <Button onClick={handleConnect} size="sm">
                    Connect Zoho
                </Button>
            </div>
        );
    }

    return (
        <>
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col h-full max-h-[500px]">
                <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50 flex-shrink-0">
                    <h3 className="font-semibold flex items-center gap-2 text-zinc-900 dark:text-zinc-50">
                        <Calendar className="h-4 w-4" />
                        Upcoming Events
                    </h3>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <EventsList events={events} />
                </div>
            </div>

            <CreateEventModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onEventCreated={fetchMeetings}
            />
        </>
    );
}

