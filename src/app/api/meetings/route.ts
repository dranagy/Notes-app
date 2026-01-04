import { NextResponse } from "next/server";
import { cookies } from "next/headers";

async function refreshAccessToken(refreshToken: string) {
    const clientId = process.env.ZOHO_CLIENT_ID;
    const clientSecret = process.env.ZOHO_CLIENT_SECRET;

    if (!clientId || !clientSecret) return null;

    try {
        const response = await fetch("https://accounts.zoho.com/oauth/v2/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                refresh_token: refreshToken,
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: "refresh_token",
            }),
        });

        const data = await response.json();
        return data.access_token;
    } catch (error) {
        console.error("Error refreshing token:", error);
        return null;
    }
}

export async function GET(request: Request) {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get("zoho_access_token")?.value;
    const refreshToken = cookieStore.get("zoho_refresh_token")?.value;

    if (!accessToken && refreshToken) {
        // Try to refresh
        const newAccessToken = await refreshAccessToken(refreshToken);
        if (newAccessToken) {
            accessToken = newAccessToken;
            // Update cookie
            cookieStore.set("zoho_access_token", newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 3600, // Usually 1 hour
                path: "/",
            });
        }
    }

    if (!accessToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const startParam = searchParams.get("start");
        const endParam = searchParams.get("end");

        // Get user's calendars first to find the primary one
        const calendarsRes = await fetch("https://calendar.zoho.com/api/v1/calendars", {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        const calendarsData = await calendarsRes.json();

        if (!calendarsData.calendars || calendarsData.calendars.length === 0) {
            return NextResponse.json({ events: [] });
        }

        const primaryCalendar = calendarsData.calendars[0];
        const calendarUid = primaryCalendar.uid;

        // Calculate range
        let startRaw: string;
        let endRaw: string;

        const formatDate = (date: Date) => {
            return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        };

        if (startParam && endParam) {
            startRaw = formatDate(new Date(startParam));
            endRaw = formatDate(new Date(endParam));
        } else {
            const now = new Date();
            const startOfDay = new Date(now.setHours(0, 0, 0, 0));
            const endOfDay = new Date(now.setHours(23, 59, 59, 999));
            startRaw = formatDate(startOfDay);
            endRaw = formatDate(endOfDay);
        }

        const range = JSON.stringify({
            start: startRaw,
            end: endRaw
        });

        const eventsRes = await fetch(
            `https://calendar.zoho.com/api/v1/calendars/${calendarUid}/events?range=${encodeURIComponent(range)}`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        const eventsData = await eventsRes.json();

        return NextResponse.json({ events: eventsData.events || [] });

    } catch (error) {
        console.error("Error fetching meetings:", error);
        return NextResponse.json(
            { error: "Failed to fetch meetings" },
            { status: 500 }
        );
    }
}
