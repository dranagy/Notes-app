"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin } from "lucide-react";
import EventDetailsModal from "./EventDetailsModal";

interface Event {
    uid: string;
    title: string;
    start: string;
    end: string;
    location?: string;
    htmlLink?: string;
    organizer?: { email: string };
    description?: string;
    attendees?: { email: string; status?: string }[];
    url?: string;
    status?: string;
    creator?: { email: string };
    created?: string;
    lastModified?: string;
    isAllDay?: boolean;
}

export default function EventsList({ events }: { events: Event[] }) {
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

    if (events.length === 0) {
        return (
            <div className="text-center py-8 text-zinc-500">
                <p>No upcoming events found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {events.map((event) => {
                let dateStr = "Invalid Date";
                let timeStr = "";
                try {
                    // Normalize Zoho date format: yyyyMMddTHHmmss+HHmm or Z
                    let isoStart = event.start;

                    // Regex for Basic ISO 8601
                    const zohoRegex = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})([+-]\d{4}|Z)$/;
                    const match = isoStart?.match(zohoRegex);

                    if (match) {
                        const [_, y, m, d, h, min, s, tz] = match;
                        // Determine timezone part
                        let isoTz = tz;
                        if (tz !== 'Z' && tz.length === 5) { // +0200 -> +02:00
                            isoTz = `${tz.slice(0, 3)}:${tz.slice(3)}`;
                        }
                        isoStart = `${y}-${m}-${d}T${h}:${min}:${s}${isoTz}`;
                    }

                    const date = new Date(isoStart);
                    if (isNaN(date.getTime())) throw new Error("Invalid Date");
                    dateStr = format(date, "EEE, MMM d");
                    timeStr = format(date, "h:mm a");
                } catch (e) {
                    // Debug: Show raw event if date fails
                    return (
                        <div key={event.uid} className="p-3 rounded-md bg-red-50 border border-red-100 text-xs text-red-800 break-all">
                            <p className="font-bold">Debug: Invalid Date</p>
                            <pre>{JSON.stringify(event, null, 2)}</pre>
                        </div>
                    );
                }

                return (
                    <div
                        key={event.uid}
                        onClick={() => setSelectedEvent(event)}
                        className="flex items-start gap-4 p-3 rounded-md bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                        <div className="flex-shrink-0 w-16 text-center">
                            <div className="text-xs font-bold text-zinc-500 uppercase">{dateStr.split(',')[0]}</div>
                            <div className="text-lg font-bold text-zinc-900 dark:text-zinc-200">{dateStr.split(',')[1]}</div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-zinc-900 dark:text-zinc-100 truncate">{event.title}</h4>
                            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
                                <Clock className="h-3 w-3" />
                                <span>{timeStr}</span>
                            </div>
                            {event.location && (
                                <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                                    <MapPin className="h-3 w-3" />
                                    <span className="truncate">{event.location}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}

            <EventDetailsModal
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
            />
        </div>
    );
}
