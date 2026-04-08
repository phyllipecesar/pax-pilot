import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { fetchGoogleCalendarEvents } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Not authenticated. Connect your Google account first." },
      { status: 401 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const timeMin =
    searchParams.get("timeMin") ?? new Date().toISOString();
  const timeMax =
    searchParams.get("timeMax") ??
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  try {
    const events = await fetchGoogleCalendarEvents(
      session.accessToken,
      timeMin,
      timeMax
    );

    return NextResponse.json({
      events,
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Google Calendar sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync with Google Calendar. Please try reconnecting." },
      { status: 500 }
    );
  }
}
