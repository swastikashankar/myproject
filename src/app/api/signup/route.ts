import { NextResponse } from "next/server";
import { addSignup } from "@/lib/db";
import { isValidEmail } from "@/lib/email";
import { getPostHogClient } from "@/lib/posthog-server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  if (!process.env.DATABASE_URL) {
    console.log(`[waitlist signup] ${email}`);
    return NextResponse.json({ status: "new", count: 1 });
  }

  const result = await addSignup(email);

  if (result.status === "new") {
    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: email,
      event: "waitlist_signup_created",
      properties: { waitlist_position: result.count },
    });
    posthog.identify({ distinctId: email, properties: { email } });
    await posthog.flush();
  }

  return NextResponse.json(result);
}
