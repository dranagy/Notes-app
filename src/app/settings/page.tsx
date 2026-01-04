"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Calendar, Download, Upload, FileJson, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { exportToExcel, parseExcelImport } from "@/lib/excel-utils";

export default function SettingsPage() {
    const { notes, todos, links, addTodo, addLink } = useStore();
    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);

    const handleConnect = () => {
        window.location.href = "/api/auth/login";
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            // Fetch calendar events for export (e.g., last 30 days until now)
            const end = new Date();
            const start = new Date();
            start.setDate(end.getDate() - 30);

            const res = await fetch(`/api/meetings?start=${start.toISOString()}&end=${end.toISOString()}`);
            const data = await res.json();
            const calendarEvents = data.events || [];

            exportToExcel(notes, todos, links, calendarEvents);
        } catch (error) {
            console.error("Export failed:", error);
            alert("Failed to export data. Please ensure you are connected to Zoho if you want calendar data.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        try {
            const importData = await parseExcelImport(file);

            // Append todos
            importData.todos.forEach(todo => {
                if (todo.text) {
                    addTodo(todo.text, todo.isCritical, todo.deadline);
                }
            });

            // Append links
            importData.links.forEach(link => {
                if (link.url) {
                    addLink({
                        title: link.title || "Imported Link",
                        url: link.url,
                        description: link.description || ""
                    });
                }
            });

            alert(`Import successful! Added ${importData.todos.length} to-dos and ${importData.links.length} links.`);
        } catch (error) {
            console.error("Import failed:", error);
            alert("Failed to import data. Please check the file format.");
        } finally {
            setIsImporting(false);
            e.target.value = ""; // Reset input
        }
    };

    return (
        <div className="space-y-8 max-w-2xl mx-auto pb-12">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Settings
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage your application preferences and data.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Zoho Calendar Integration
                    </CardTitle>
                    <CardDescription>
                        Connect your Zoho Calendar to see your upcoming meetings on the dashboard.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium">Connection Status</p>
                            <p className="text-sm text-zinc-500">
                                Check if your calendar is currently synced.
                            </p>
                        </div>
                        <Button onClick={handleConnect}>
                            Reconnect Zoho
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="h-5 w-5" />
                        Data Export
                    </CardTitle>
                    <CardDescription>
                        Export all your notes, to-dos, links, and calendar events to an Excel file.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium">Excel Export</p>
                            <p className="text-sm text-zinc-500">
                                Includes all data up until the current date.
                            </p>
                        </div>
                        <Button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="flex items-center gap-2"
                        >
                            {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                            Export to Excel
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Upload className="h-5 w-5" />
                        Data Import
                    </CardTitle>
                    <CardDescription>
                        Import to-dos and links from an Excel file. New items will be appended to your current lists.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="text-sm font-medium">Excel Import</p>
                                <p className="text-sm text-zinc-500">
                                    Upload the Excel file to append data.
                                </p>
                            </div>
                            <div className="relative">
                                <input
                                    type="file"
                                    accept=".xlsx, .xls"
                                    onChange={handleImport}
                                    disabled={isImporting}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                    id="excel-import"
                                />
                                <Button
                                    disabled={isImporting}
                                    className="flex items-center gap-2 pointer-events-none"
                                >
                                    {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                    Upload File
                                </Button>
                            </div>
                        </div>
                        <div className="text-xs text-zinc-400 bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-md border border-zinc-100 dark:border-zinc-800">
                            <p className="font-semibold mb-1 flex items-center gap-1">
                                <FileJson className="h-3 w-3" />
                                Expected format:
                            </p>
                            <ul className="list-disc list-inside space-y-0.5">
                                <li><strong>To-Dos sheet:</strong> Column "Task" (required), "Status", "Critical", "Deadline"</li>
                                <li><strong>Links sheet:</strong> Column "URL" (required), "Title", "Description"</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
