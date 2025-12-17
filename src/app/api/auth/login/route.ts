import { NextResponse } from "next/server";

export async function GET() {
    const clientId = process.env.ZOHO_CLIENT_ID;
    const redirectUri = process.env.ZOHO_REDIRECT_URI;
    const scope = "ZohoCalendar.calendar.ALL,ZohoCalendar.event.ALL,zohocontacts.contactapi.READ";
    const accessType = "offline"; // To get refresh token
    const responseType = "code";
    const prompt = "consent";

    if (!clientId || !redirectUri) {
        return NextResponse.json(
            { error: "Zoho credentials not configured" },
            { status: 500 }
        );
    }

    const zohoAuthUrl = `https://accounts.zoho.com/oauth/v2/auth?scope=${scope}&client_id=${clientId}&response_type=${responseType}&access_type=${accessType}&redirect_uri=${redirectUri}&prompt=${prompt}`;

    return NextResponse.redirect(zohoAuthUrl);
}
