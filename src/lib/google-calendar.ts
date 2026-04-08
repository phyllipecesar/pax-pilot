import { google, calendar_v3 } from "googleapis";

export function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.NEXTAUTH_URL}/api/auth/callback/google`
  );
}

export function getCalendarClient(accessToken: string): calendar_v3.Calendar {
  const auth = getOAuth2Client();
  auth.setCredentials({ access_token: accessToken });
  return google.calendar({ version: "v3", auth });
}

export interface GoogleCalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  description: string;
  htmlLink: string;
}

function extractDateAndTime(dateTime?: string | null, date?: string | null) {
  if (dateTime) {
    const dt = new Date(dateTime);
    return {
      date: dt.toISOString().slice(0, 10),
      time: dt.toTimeString().slice(0, 5),
    };
  }
  if (date) {
    return { date, time: "00:00" };
  }
  return { date: new Date().toISOString().slice(0, 10), time: "00:00" };
}

export async function fetchGoogleCalendarEvents(
  accessToken: string,
  timeMin: string,
  timeMax: string
): Promise<GoogleCalendarEvent[]> {
  const calendar = getCalendarClient(accessToken);

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 250,
  });

  const items = response.data.items ?? [];

  return items.map((item) => {
    const start = extractDateAndTime(item.start?.dateTime, item.start?.date);
    const end = extractDateAndTime(item.end?.dateTime, item.end?.date);

    return {
      id: item.id ?? "",
      title: item.summary ?? "(No title)",
      date: start.date,
      startTime: start.time,
      endTime: end.time,
      attendees: (item.attendees ?? [])
        .map((a) => a.displayName || a.email || "")
        .filter(Boolean),
      description: item.description ?? "",
      htmlLink: item.htmlLink ?? "",
    };
  });
}

export async function createGoogleCalendarEvent(
  accessToken: string,
  event: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    attendees?: string[];
    description?: string;
  }
): Promise<string> {
  const calendar = getCalendarClient(accessToken);

  const startDateTime = `${event.date}T${event.startTime}:00`;
  const endDateTime = `${event.date}T${event.endTime}:00`;

  const response = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: event.title,
      description: event.description,
      start: {
        dateTime: startDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: endDateTime,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      attendees: event.attendees?.map((email) => ({ email })),
    },
  });

  return response.data.id ?? "";
}

export async function deleteGoogleCalendarEvent(
  accessToken: string,
  eventId: string
): Promise<void> {
  const calendar = getCalendarClient(accessToken);
  await calendar.events.delete({
    calendarId: "primary",
    eventId,
  });
}
