"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { DatePicker } from "@/components/ui/DatePicker";
import { X, Plus, UserPlus, MapPin, Calendar as CalendarIcon, Clock, AlignLeft, Check } from "lucide-react";
import { format, addHours, set } from "date-fns";

interface Contact {
    id: string;
    name: string;
    email: string;
}

interface CreateEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onEventCreated: () => void;
}

export default function CreateEventModal({ isOpen, onClose, onEventCreated }: CreateEventModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    // Separate Date and Time state for better UX
    const [startDate, setStartDate] = useState<Date>(new Date());
    const [startTime, setStartTime] = useState("09:00");
    const [endDate, setEndDate] = useState<Date>(new Date());
    const [endTime, setEndTime] = useState("10:00");

    const [location, setLocation] = useState("");
    const [isAllDay, setIsAllDay] = useState(false);

    // Attendees state
    const [attendees, setAttendees] = useState<Contact[]>([]);
    const [contactSearch, setContactSearch] = useState("");
    const [searchResults, setSearchResults] = useState<Contact[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Initial default times
    useEffect(() => {
        if (isOpen) {
            const now = new Date();
            // Round to next 30 min
            const minutes = Math.ceil(now.getMinutes() / 30) * 30;
            now.setMinutes(minutes);
            now.setSeconds(0);

            setStartDate(now);
            setStartTime(format(now, "HH:mm"));

            const later = addHours(now, 1);
            setEndDate(later);
            setEndTime(format(later, "HH:mm"));
        }
    }, [isOpen]);

    // Search contacts
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (contactSearch.length > 2) {
                try {
                    const res = await fetch(`/api/contacts?search=${encodeURIComponent(contactSearch)}`);
                    const data = await res.json();
                    setSearchResults(data.contacts || []);
                } catch (e) {
                    console.error("Error searching contacts", e);
                }
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [contactSearch]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validation
        if (!title.trim()) {
            setError("Event title is required");
            setLoading(false);
            return;
        }

        // Combine Date and Time
        const getFullDate = (date: Date, timeStr: string) => {
            const [hours, minutes] = timeStr.split(':').map(Number);
            return set(date, { hours, minutes, seconds: 0 });
        };

        const finalStart = getFullDate(startDate, startTime);
        const finalEnd = getFullDate(endDate, endTime);

        if (!isAllDay && finalStart >= finalEnd) {
            setError("End time must be after start time");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/events", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    description,
                    start: finalStart.toISOString(),
                    end: finalEnd.toISOString(),
                    location,
                    isAllDay,
                    attendees: attendees.map(a => a.email)
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error?.message || errData.message || JSON.stringify(errData) || "Failed to create event");
            }

            onEventCreated();
            onClose();
            // Reset form
            setTitle("");
            setDescription("");
            setLocation("");
            setAttendees([]);
            setIsAllDay(false);
            // Dates reset on next open via useEffect
        } catch (err: any) {
            setError(err.message || "Failed to create event. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const addAttendee = (contact: Contact) => {
        if (!attendees.some(a => a.email === contact.email)) {
            setAttendees([...attendees, contact]);
        }
        setContactSearch("");
        setSearchResults([]);
    };

    const removeAttendee = (email: string) => {
        setAttendees(attendees.filter(a => a.email !== email));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Create New Event</h2>
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1">
                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-md text-sm border border-red-100 dark:border-red-900/50">
                            {error}
                        </div>
                    )}

                    {/* Title */}
                    <div>
                        <Input
                            required
                            autoFocus
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="Add Title"
                            className="text-lg font-medium border-0 border-b border-zinc-200 dark:border-zinc-700 rounded-none px-0 focus-visible:ring-0 focus-visible:border-blue-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                        />
                    </div>

                    {/* Custom Date & Time Picker */}
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="mt-2"><Clock className="h-5 w-5 text-zinc-400" /></div>
                            <div className="flex-1 space-y-3">
                                {/* Start */}
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-semibold text-zinc-400 uppercase w-10">Start</span>
                                    <div className="flex-1">
                                        <DatePicker value={startDate} onChange={setStartDate} />
                                    </div>
                                    {!isAllDay && (
                                        <Input
                                            type="time"
                                            value={startTime}
                                            onChange={e => setStartTime(e.target.value)}
                                            className="w-28"
                                        />
                                    )}
                                </div>

                                {/* End */}
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-semibold text-zinc-400 uppercase w-10">End</span>
                                    <div className="flex-1">
                                        <DatePicker value={endDate} onChange={setEndDate} />
                                    </div>
                                    {!isAllDay && (
                                        <Input
                                            type="time"
                                            value={endTime}
                                            onChange={e => setEndTime(e.target.value)}
                                            className="w-28"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pl-11">
                            <label className="flex items-center gap-2 cursor-pointer select-none group">
                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isAllDay ? 'bg-blue-600 border-blue-600' : 'border-zinc-300 dark:border-zinc-600 group-hover:border-zinc-400'}`}>
                                    {isAllDay && <Check className="h-3 w-3 text-white" />}
                                </div>
                                <input
                                    type="checkbox"
                                    checked={isAllDay}
                                    onChange={e => setIsAllDay(e.target.checked)}
                                    className="hidden"
                                />
                                <span className="text-sm text-zinc-600 dark:text-zinc-300">All Day Event</span>
                            </label>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-zinc-400 mt-2" />
                        <div className="flex-1">
                            <Input
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                placeholder="Add Location"
                                className="bg-zinc-50 dark:bg-zinc-800/50"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="flex items-start gap-3">
                        <AlignLeft className="h-5 w-5 text-zinc-400 mt-2" />
                        <div className="flex-1">
                            <Textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Add Description..."
                                rows={3}
                                className="bg-zinc-50 dark:bg-zinc-800/50 resize-none"
                            />
                        </div>
                    </div>

                    {/* Attendees */}
                    <div className="flex items-start gap-3">
                        <div className="mt-2"><UserPlus className="h-5 w-5 text-zinc-400" /></div>
                        <div className="flex-1 space-y-2">
                            <label htmlFor="attendees-input" className="text-sm font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer block">
                                Attendees
                            </label>
                            <div className="relative">
                                <Input
                                    id="attendees-input"
                                    placeholder="Add Attendees (search or type email)..."
                                    value={contactSearch}
                                    onChange={e => setContactSearch(e.target.value)}
                                    className="bg-zinc-50 dark:bg-zinc-800/50"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault(); // Always prevent form submission here
                                            const val = contactSearch.trim();
                                            // Basic email regex
                                            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                            if (emailRegex.test(val)) {
                                                addAttendee({ id: `manual-${Date.now()}`, name: val, email: val });
                                                setContactSearch(""); // Ensure clear
                                            }
                                        }
                                    }}
                                />
                                {searchResults.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md shadow-lg max-h-40 overflow-y-auto">
                                        {searchResults.map(contact => (
                                            <div
                                                key={contact.id}
                                                onClick={() => addAttendee(contact)}
                                                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 cursor-pointer text-sm dark:text-zinc-200 flex flex-col"
                                            >
                                                <span className="font-medium">{contact.name}</span>
                                                <span className="text-xs text-zinc-500">{contact.email}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {attendees.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {attendees.map(a => (
                                        <div key={a.email} className="flex items-center gap-1 pl-2 pr-1 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                                            <span>{a.name || a.email}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeAttendee(a.email)}
                                                className="p-0.5 hover:bg-blue-100 dark:hover:bg-blue-800 rounded-full"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </form>

                <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex justify-end gap-3">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={loading} className="min-w-[100px]">
                        {loading ? "Saving..." : "Save"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
