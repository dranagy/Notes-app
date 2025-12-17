import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getValidAccessToken } from "@/lib/zoho-auth";

export async function GET(request: Request) {
    const accessToken = await getValidAccessToken();
    const cookieStore = await cookies();
    const apiDomain = cookieStore.get("zoho_api_domain")?.value || "https://www.zohoapis.com";

    if (!accessToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";

        // Using generic search or listing contacts
        // The API endpoint might differ slightly based on user's exact Zoho setup (Contacts vs CRM), 
        // but https://contacts.zoho.com/api/v1/contacts is the standard specific one.

        // Determine Contacts API Base URL based on apiDomain TLD
        let contactsBaseUrl = "https://contacts.zoho.com";
        if (apiDomain) {
            if (apiDomain.includes(".eu")) contactsBaseUrl = "https://contacts.zoho.eu";
            if (apiDomain.includes(".in")) contactsBaseUrl = "https://contacts.zoho.in";
            if (apiDomain.includes(".com.au")) contactsBaseUrl = "https://contacts.zoho.com.au";
            if (apiDomain.includes(".jp")) contactsBaseUrl = "https://contacts.zoho.jp";
            if (apiDomain.includes(".com.cn")) contactsBaseUrl = "https://contacts.zoho.com.cn";
        }

        const contactsRes = await fetch(`${contactsBaseUrl}/api/v1/contacts?search=${encodeURIComponent(search)}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!contactsRes.ok) {
            const errorText = await contactsRes.text();
            console.error("Zoho Contacts API Error:", contactsRes.status, errorText);
            return NextResponse.json({ error: "Zoho Contacts API Failed", details: errorText, status: contactsRes.status });
        }

        const data = await contactsRes.json();
        console.log("Zoho Contacts Data:", JSON.stringify(data).slice(0, 200));

        if (search === "debug") {
            return NextResponse.json({ debug: data });
        }

        // Normalize data structure
        const contacts = data.contacts?.map((c: any) => ({
            id: c.contact_id,
            name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email_id,
            email: c.email_id
        })) || [];

        return NextResponse.json({ contacts });

    } catch (error) {
        console.error("Error fetching contacts:", error);
        return NextResponse.json(
            { error: "Failed to fetch contacts" },
            { status: 500 }
        );
    }
}
