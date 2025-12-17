"use client";

import { useEffect, useState } from "react";
// Custom modal implementation used below
import { X, Calendar as CalendarIcon, Clock, MapPin, User, AlignLeft, Loader2 } from "lucide-react";
import { format } from "date-fns";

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

interface EventDetailsModalProps {
    event: Event | null;
    onClose: () => void;
}

export default function EventDetailsModal({ event: initialEvent, onClose }: EventDetailsModalProps) {
    const [event, setEvent] = useState<Event | null>(initialEvent);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setEvent(initialEvent);
    }, [initialEvent]);

    useEffect(() => {
        if (!initialEvent?.uid) return;

        const fetchDetails = async () => {
            setLoading(true);
            try {
                // Fetch full details from our new endpoint
                const res = await fetch(`/api/events/${initialEvent.uid}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.event) {
                        setEvent(prev => ({ ...prev, ...data.event }));
                    }
                }
            } catch (err) {
                console.error("Failed to fetch event details", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [initialEvent?.uid]);

    if (!event) return null;

    // Helper to format date
    const formatDate = (dateStr: string) => {
        try {
            // Normalize Zoho date format: yyyyMMddTHHmmss+HHmm or Z
            let isoStart = dateStr;
            const zohoRegex = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})([+-]\d{4}|Z)$/;
            const match = isoStart?.match(zohoRegex);
            if (match) {
                const [_, y, m, d, h, min, s, tz] = match;
                let isoTz = tz;
                if (tz !== 'Z' && tz.length === 5) {
                    isoTz = `${tz.slice(0, 3)}:${tz.slice(3)}`;
                }
                isoStart = `${y}-${m}-${d}T${h}:${min}:${s}${isoTz}`;
            }
            const date = new Date(isoStart);
            if (isNaN(date.getTime())) return dateStr;
            return format(date, "EEEE, MMMM d, yyyy 'at' h:mm a");
        } catch (e) {
            return dateStr;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800 relative max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 z-10"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="p-6 space-y-5">
                    <div>
                        <div className="flex items-start justify-between pr-8">
                            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 leading-tight">{event.title}</h2>
                            {loading && <Loader2 className="h-4 w-4 animate-spin text-zinc-400 mt-1" />}
                        </div>
                        {event.status && (
                            <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded-full capitalize ${event.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-zinc-600'}`}>
                                {event.status}
                            </span>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400">
                            <Clock className="h-5 w-5 flex-shrink-0 mt-1 text-zinc-400" />
                            <div className="text-sm">
                                <div className="font-medium text-zinc-900 dark:text-zinc-200">{formatDate(event.start)}</div>
                                <div className="text-xs opacity-75">to {formatDate(event.end)}</div>
                                {event.isAllDay && <div className="text-xs text-blue-600 mt-0.5 font-medium">All Day Event</div>}
                            </div>
                        </div>

                        {(event.location || event.url) && (
                            <div className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400">
                                <MapPin className="h-5 w-5 flex-shrink-0 mt-1 text-zinc-400" />
                                <div className="text-sm break-words w-full">
                                    {event.location && (
                                        <div className="mb-1">
                                            {event.location.startsWith('http') ? (
                                                <a href={event.location} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                                    {event.location}
                                                </a>
                                            ) : (
                                                <span>{event.location}</span>
                                            )}
                                        </div>
                                    )}
                                    {event.url && event.url !== event.location && (
                                        <div>
                                            <a href={event.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                                                <span>Meeting Link</span>
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {event.description && (
                            <div className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                                <AlignLeft className="h-5 w-5 flex-shrink-0 mt-1 text-zinc-400" />
                                <div className="text-sm whitespace-pre-wrap leading-relaxed">{event.description}</div>
                            </div>
                        )}

                        <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 space-y-3">
                            {/* Organizer */}
                            {event.organizer && (
                                <div className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400">
                                    <div className="h-5 w-5 flex-shrink-0 flex items-center justify-center mt-0.5 text-zinc-400">
                                        <span className="text-xs font-bold">Org</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="block font-medium text-zinc-900 dark:text-zinc-200">Organizer</span>
                                        <span className="text-zinc-500">{event.organizer.email}</span>
                                    </div>
                                </div>
                            )}

                            {/* Attendees */}
                            {event.attendees && event.attendees.length > 0 && (
                                <div className="flex items-start gap-3 text-zinc-600 dark:text-zinc-400">
                                    <User className="h-5 w-5 flex-shrink-0 mt-1 text-zinc-400" />
                                    <div className="text-sm w-full">
                                        <span className="block font-medium text-zinc-900 dark:text-zinc-200 mb-1">Attendees ({event.attendees.length})</span>
                                        <ul className="space-y-1.5">
                                            {event.attendees.map((attendee, idx) => (
                                                <li key={idx} className="flex items-center justify-between text-xs bg-zinc-50 dark:bg-zinc-800/50 p-2 rounded border border-zinc-100 dark:border-zinc-800">
                                                    <span className="truncate pr-2" title={attendee.email}>{attendee.email}</span>
                                                    {attendee.status && (
                                                        <span className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider 
                                                            ${attendee.status === 'accepted' ? 'bg-green-100 text-green-700' :
                                                                attendee.status === 'declined' ? 'bg-red-100 text-red-700' :
                                                                    'bg-zinc-200 text-zinc-600'}`}>
                                                            {attendee.status}
                                                        </span>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>

                        {event.htmlLink && (
                            <div className="pt-2 text-center">
                                <a
                                    href={event.htmlLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors w-full"
                                >
                                    Open in Zoho Calendar
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
