import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import {
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
} from "@/lib/google-calendar";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const eventId = await createGoogleCalendarEvent(session.accessToken, {
      title: body.title,
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime,
      attendees: body.attendees,
      description: body.description,
    });

    return NextResponse.json({ id: eventId });
  } catch (error) {
    console.error("Create Google Calendar event error:", error);
    return NextResponse.json(
      { error: "Failed to create event in Google Calendar" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const { eventId } = await request.json();
    await deleteGoogleCalendarEvent(session.accessToken, eventId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete Google Calendar event error:", error);
    return NextResponse.json(
      { error: "Failed to delete event from Google Calendar" },
      { status: 500 }
    );
  }
}
