import { getValidAccessToken } from "@/lib/zoho-auth";

export async function getPrimaryCalendarUid(accessToken: string, apiDomain: string) {
    const domains = [
        apiDomain?.includes("zoho") ? apiDomain : "https://www.zohoapis.com", // Try token domain first
        "https://calendar.zoho.com",
        "https://calendar.zoho.eu",
        "https://calendar.zoho.in",
        "https://calendar.zoho.com.au",
        "https://calendar.zoho.jp",
        "https://calendar.zoho.com.cn"
    ];

    // Deduplicate domains and ensure they are base URLs
    const uniqueDomains = Array.from(new Set(domains)).map(d => {
        // Map API domain to Calendar domain if needed
        if (d.includes("zohoapis.com")) return "https://calendar.zoho.com";
        if (d.includes("zohoapis.eu")) return "https://calendar.zoho.eu";
        if (d.includes("zohoapis.in")) return "https://calendar.zoho.in";
        if (d.includes("zohoapis.com.au")) return "https://calendar.zoho.com.au";
        if (d.includes("zohoapis.jp")) return "https://calendar.zoho.jp";
        if (d.includes("zohoapis.com.cn")) return "https://calendar.zoho.com.cn";
        return d;
    }).filter(d => Boolean(d));

    for (const calendarBaseUrl of uniqueDomains) {
        try {
            console.log(`DEBUG: Trying calendar fetch at: ${calendarBaseUrl}`);
            const calendarsRes = await fetch(`${calendarBaseUrl}/api/v1/calendars`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });

            if (calendarsRes.ok) {
                const data = await calendarsRes.json();
                if (data.calendars && data.calendars.length > 0) {
                    const primary = data.calendars.find((c: any) => c.isdefault) || data.calendars[0];
                    return { uid: primary.uid, baseUrl: calendarBaseUrl };
                }
            } else {
                const text = await calendarsRes.text();
                console.error(`DEBUG: Failed fetch at ${calendarBaseUrl}: ${calendarsRes.status} ${text}`);
            }
        } catch (e) {
            console.error(`DEBUG: Error fetching at ${calendarBaseUrl}`, e);
        }
    }

    return null;
}
