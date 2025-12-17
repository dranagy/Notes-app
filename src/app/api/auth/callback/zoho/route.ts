import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error) {
        return NextResponse.json({ error }, { status: 400 });
    }

    if (!code) {
        return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    const clientId = process.env.ZOHO_CLIENT_ID;
    const clientSecret = process.env.ZOHO_CLIENT_SECRET;
    const redirectUri = process.env.ZOHO_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
        return NextResponse.json(
            { error: "Zoho credentials not configured" },
            { status: 500 }
        );
    }

    try {
        const tokenResponse = await fetch("https://accounts.zoho.com/oauth/v2/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                code,
                client_id: clientId,
                client_secret: clientSecret,
                redirect_uri: redirectUri,
                grant_type: "authorization_code",
            }),
        });

        const data = await tokenResponse.json();

        if (data.error) {
            return NextResponse.json({ error: data.error }, { status: 400 });
        }

        const { access_token, refresh_token, expires_in, api_domain } = data;

        // Store tokens in HTTP-only cookies
        const cookieStore = await cookies();

        cookieStore.set("zoho_access_token", access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: expires_in,
            path: "/",
        });

        if (api_domain) {
            cookieStore.set("zoho_api_domain", api_domain, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: "/",
            });
        }

        if (refresh_token) {
            cookieStore.set("zoho_refresh_token", refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: "/",
            });
        }

        // Redirect to dashboard
        return NextResponse.redirect(new URL("/", request.url));
    } catch (err) {
        console.error("Token exchange failed", err);
        return NextResponse.json(
            { error: "Failed to exchange token" },
            { status: 500 }
        );
    }
}
