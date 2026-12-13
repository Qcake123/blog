import fs from "node:fs";
import path from "node:path";

const timelineFile = path.join(process.cwd(), "content", "timeline.json");

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
}

export function getTimelineEvents(): TimelineEvent[] {
  try {
    const raw = fs.readFileSync(timelineFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .flatMap((item) => {
        if (
          typeof item === "object" &&
          item !== null &&
          "date" in item &&
          "title" in item &&
          "description" in item &&
          typeof item.date === "string" &&
          typeof item.title === "string" &&
          typeof item.description === "string"
        ) {
          return [item as TimelineEvent];
        }
        return [];
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch {
    return [];
  }
}
