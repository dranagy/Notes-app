"use client";

import { useState, useEffect, useRef } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface DatePickerProps {
    value?: Date;
    onChange: (date: Date) => void;
    className?: string;
}

export function DatePicker({ value, onChange, className = "" }: DatePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (value) setCurrentMonth(value);
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const onDateClick = (day: Date) => {
        onChange(day);
        setIsOpen(false);
    };

    const renderHeader = () => {
        return (
            <div className="flex items-center justify-between mb-4 p-1">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {format(currentMonth, "MMMM yyyy")}
                </span>
                <div className="flex gap-1">
                    <button onClick={(e) => { e.stopPropagation(); prevMonth(); }} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <ChevronLeft className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); nextMonth(); }} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <ChevronRight className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                    </button>
                </div>
            </div>
        );
    };

    const renderDays = () => {
        const dateFormat = "EEEE";
        const days = [];
        const startDate = startOfWeek(currentMonth);

        for (let i = 0; i < 7; i++) {
            days.push(
                <div key={i} className="text-center text-[10px] font-medium text-zinc-400 uppercase tracking-wider py-1">
                    {format(eachDayOfInterval({ start: startDate, end: endOfWeek(startDate) })[i], "EEEEE")}
                </div>
            );
        }
        return <div className="grid grid-cols-7 mb-2">{days}</div>;
    };

    const renderCells = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                formattedDate = format(day, "d");
                const cloneDay = day;
                const isSelected = value ? isSameDay(day, value) : false;
                const isCurrentMonth = isSameMonth(day, monthStart);

                days.push(
                    <div
                        key={day.toString()}
                        className={`
                            relative aspect-square p-0.5
                        `}
                    >
                        <button
                            type="button" // Prevent form submission
                            onClick={(e) => { e.stopPropagation(); onDateClick(cloneDay); }}
                            className={`
                                w-full h-full flex items-center justify-center text-xs rounded-full transition-all duration-200
                                ${!isCurrentMonth ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}
                                ${isSelected ? "bg-blue-600 !text-white hover:!bg-blue-700 font-semibold shadow-md shadow-blue-500/20" : ""}
                                ${isToday(day) && !isSelected ? "text-blue-600 font-semibold bg-blue-50 dark:bg-blue-900/20" : ""}
                            `}
                        >
                            {formattedDate}
                        </button>
                    </div>
                );
                day = eachDayOfInterval({ start: day, end: day })[0]; // Logic consistency
                day.setDate(day.getDate() + 1); // Increment
            }
            rows.push(
                <div className="grid grid-cols-7" key={day.toString()}>
                    {days}
                </div>
            );
            days = [];
        }
        return <div className="space-y-1">{rows}</div>;
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
                {value ? (
                    <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md shadow-sm hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors">
                        <CalendarIcon className="h-4 w-4 text-zinc-500" />
                        <span className="text-sm text-zinc-900 dark:text-zinc-100 font-medium">
                            {format(value, "PP")}
                        </span>
                    </div>
                ) : (
                    <Button type="button" variant="outline" className="w-full justify-start text-left font-normal text-zinc-500">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span>Pick a date</span>
                    </Button>
                )}
            </div>

            {isOpen && (
                <div className="absolute top-full mt-2 left-0 z-50 p-4 w-[280px] bg-white dark:bg-zinc-900 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 animate-in fade-in zoom-in-95 duration-200">
                    {renderHeader()}
                    {renderDays()}
                    {renderCells()}
                </div>
            )}
        </div>
    );
}
