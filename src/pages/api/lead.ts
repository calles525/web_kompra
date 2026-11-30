import type { APIRoute } from "astro";
import { sendContactConfirmation, sendContactNotification } from "@/lib/email";

// This route is server-rendered (Vercel Serverless Function)
export const prerender = false;

interface GHLContactPayload {
  locationId: string;
  firstName: string;
  lastName: string;
  email: string;
  tags: string[];
}

export const POST: APIRoute = async ({ request }) => {
  const GHL_API_KEY = import.meta.env.GHL_API_KEY;
  const GHL_LOCATION_ID = import.meta.env.GHL_LOCATION_ID;

  const ghlConfigured = Boolean(GHL_API_KEY && GHL_LOCATION_ID);
  if (!ghlConfigured) {
    console.warn("Missing GHL_API_KEY or GHL_LOCATION_ID; skipping GHL sync");
  }

  // Parse incoming form data
  let name = "";
  let email = "";
  let phone = "";
  let interest = "";

  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    name = body.name ?? "";
    email = body.email ?? "";
    phone = body.phone ?? "";
    interest = body.interest ?? "";
  } else {
    const formData = await request.formData();
    name = (formData.get("name") as string) ?? "";
    email = (formData.get("email") as string) ?? "";
    phone = (formData.get("phone") as string) ?? "";
    interest = (formData.get("interest") as string) ?? "";
  }

  // Basic validation
  if (!name || !email) {
    return new Response(
      JSON.stringify({ success: false, error: "Name and email are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? "";
  const lastName = nameParts.slice(1).join(" ");

  const payload: GHLContactPayload = {
    locationId: GHL_LOCATION_ID,
    firstName,
    lastName,
    email: email.trim(),
    tags: ["website-lead-generation"],
  };

  try {
    if (ghlConfigured) {
      const ghlRes = await fetch(
        "https://services.leadconnectorhq.com/contacts/upsert",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${GHL_API_KEY}`,
            "Content-Type": "application/json",
            Version: "2021-07-28",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!ghlRes.ok) {
        const errText = await ghlRes.text();
        console.error(`GHL API error ${ghlRes.status}:`, errText);
      } else {
        const result = await ghlRes.json();
        console.log("GHL lead created:", result?.contact?.id);
      }
    }

    try {
      await Promise.allSettled([
        sendContactConfirmation(email.trim(), firstName),
        sendContactNotification({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          interest: interest.trim(),
          source: "Formulario landing / lead",
        }),
      ]);
    } catch (mailErr) {
      console.error("Failed to send lead emails:", mailErr);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Lead generation error:", err);
    return new Response(
      JSON.stringify({
        success: false,
        error: "An unexpected error occurred.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
