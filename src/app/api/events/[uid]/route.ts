import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getValidAccessToken } from "@/lib/zoho-auth";
import { getPrimaryCalendarUid } from "@/lib/zoho-calendar";

export async function GET(request: Request, context: { params: Promise<{ uid: string }> }) {
    // Await params as per Next.js App Router rules
    const { uid: eventUid } = await context.params;

    const accessToken = await getValidAccessToken();
    const cookieStore = await cookies();
    const apiDomain = cookieStore.get("zoho_api_domain")?.value || "";

    if (!accessToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const calendarInfo = await getPrimaryCalendarUid(accessToken, apiDomain);
        if (!calendarInfo) return NextResponse.json({ error: "Calendar not found" }, { status: 404 });

        const { uid: calendarUid, baseUrl } = calendarInfo;

        const eventRes = await fetch(
            `${baseUrl}/api/v1/calendars/${calendarUid}/events/${eventUid}`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (!eventRes.ok) {
            const text = await eventRes.text();
            console.error("Failed to fetch single event:", text);
            return NextResponse.json({ error: "Failed to fetch event details" }, { status: eventRes.status });
        }

        const data = await eventRes.json();
        const e = data.events?.[0] || data.event; // Zoho might return { events: [...] } or { event: ... } for single fetch, usually it's array

        if (!e) {
            return NextResponse.json({ error: "Event not found" }, { status: 404 });
        }

        // Map full details
        const mappedEvent = {
            uid: e.uid,
            title: e.title,
            start: e.dateandtime?.start || e.start,
            end: e.dateandtime?.end || e.end,
            location: e.location,
            htmlLink: e.htmlLink,
            organizer: e.organizer,
            description: e.description,
            attendees: e.attendees,
            url: e.url,
            status: e.status,
            creator: e.creator,
            created: e.created,
            lastModified: e.lastModified,
            isAllDay: e.isallday
        };

        return NextResponse.json({ event: mappedEvent });

    } catch (error) {
        console.error("Error fetching single event:", error);
        return NextResponse.json({ error: "Failed to fetch event" }, { status: 500 });
    }
}
