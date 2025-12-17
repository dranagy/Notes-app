import { cookies } from "next/headers";

export async function refreshAccessToken(refreshToken: string) {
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

export async function getValidAccessToken() {
    const cookieStore = await cookies();
    let accessToken = cookieStore.get("zoho_access_token")?.value;
    const refreshToken = cookieStore.get("zoho_refresh_token")?.value;

    if (!accessToken && refreshToken) {
        const newAccessToken = await refreshAccessToken(refreshToken);
        if (newAccessToken) {
            accessToken = newAccessToken;
            cookieStore.set("zoho_access_token", newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 3600,
                path: "/",
            });
        }
    }

    return accessToken;
}
