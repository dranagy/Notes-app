"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Calendar } from "lucide-react";

export default function SettingsPage() {
    const handleConnect = () => {
        window.location.href = "/api/auth/login";
    };

    return (
        <div className="space-y-8 max-w-2xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Settings
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400">
                    Manage your application preferences and integrations.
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
        </div>
    );
}
