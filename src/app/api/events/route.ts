import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getValidAccessToken } from "@/lib/zoho-auth";
import { getPrimaryCalendarUid } from "@/lib/zoho-calendar";

export async function GET(request: Request) {
    const accessToken = await getValidAccessToken();
    const cookieStore = await cookies();
    // Allow empty domain, helper will try defaults
    const apiDomain = cookieStore.get("zoho_api_domain")?.value || "";

    if (!accessToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const calendarInfo = await getPrimaryCalendarUid(accessToken, apiDomain);
        if (!calendarInfo) return NextResponse.json({ events: [] });

        const { uid: calendarUid, baseUrl } = calendarInfo;

        const now = new Date();
        const start = new Date(now); // Start from now
        const end = new Date(now);
        end.setDate(end.getDate() + 30); // Next 30 days

        const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

        const range = JSON.stringify({
            start: formatDate(start),
            end: formatDate(end)
        });

        const eventsRes = await fetch(
            `${baseUrl}/api/v1/calendars/${calendarUid}/events?range=${encodeURIComponent(range)}`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const data = await eventsRes.json();

        // Map Zoho event structure (dateandtime object) to flattened structure expected by frontend
        const mappedEvents = (data.events || []).map((e: any) => ({
            uid: e.uid,
            title: e.title,
            // Check if start is direct or nested in dateandtime
            start: e.dateandtime?.start || e.start,
            end: e.dateandtime?.end || e.end,
            location: e.location,
            htmlLink: e.htmlLink,
            organizer: e.organizer,
            description: e.description,
            attendees: e.attendees,
            // Extended fields
            url: e.url, // Meeting link often here or in location
            status: e.status,
            creator: e.creator,
            created: e.created,
            lastModified: e.lastModified,
            isAllDay: e.isallday
        }));

        // Sort events by start date ascending
        mappedEvents.sort((a: any, b: any) => {
            const dateA = a.start || "";
            const dateB = b.start || "";
            return dateA.localeCompare(dateB);
        });

        return NextResponse.json({ events: mappedEvents });

    } catch (error) {
        console.error("Error fetching events:", error);
        return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const accessToken = await getValidAccessToken();
    const cookieStore = await cookies();
    const apiDomain = cookieStore.get("zoho_api_domain")?.value || "";

    if (!accessToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await request.json();
        const { title, description, start, end, attendees, location, isAllDay } = body;

        const calendarInfo = await getPrimaryCalendarUid(accessToken, apiDomain);
        if (!calendarInfo) return NextResponse.json({ error: "No calendar found" }, { status: 404 });

        const { uid: calendarUid, baseUrl } = calendarInfo;

        // Format dates as required by Zoho
        const formatDate = (dateStr: string, isAllDayEvent: boolean) => {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) throw new Error("Invalid date format");

            if (isAllDayEvent) {
                // yyyyMMdd
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}${m}${d}`;
            }

            // yyyyMMddTHHmmssZ
            return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        };

        const eventData: any = {
            title,
            description,
            location,
            isallday: isAllDay,
            dateandtime: {
                start: formatDate(start, isAllDay),
                end: formatDate(end, isAllDay),
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            }
        };

        if (attendees && attendees.length > 0) {
            eventData.attendees = attendees.map((email: string) => ({ email }));
        }

        const eventDataString = JSON.stringify(eventData);
        console.log("DEBUG: Posting eventDataString:", eventDataString);

        // Send as FormData (multipart/form-data)
        const formData = new FormData();
        formData.append("eventdata", eventDataString);

        const createRes = await fetch(`${baseUrl}/api/v1/calendars/${calendarUid}/events`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                // Content-Type header should NOT be set manually for FormData; fetch sets it with boundary
            },
            body: formData
        });

        const responseData = await createRes.json();

        if (!createRes.ok) {
            console.error("Zoho CREATE Error:", responseData);
            return NextResponse.json(responseData, { status: createRes.status });
        }

        return NextResponse.json(responseData);

    } catch (error) {
        console.error("Error creating event:", error);
        return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
    }
}
