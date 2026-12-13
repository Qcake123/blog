import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { getTimelineEvents } from "@/lib/timeline";

export const metadata: Metadata = {
  title: "时间线",
  description: "记录学习和博客的重要节点。",
};

export default function TimelinePage() {
  const events = getTimelineEvents();

  return (
    <>
      <section className="page-heading">
        <h1>
          <CalendarDays size={24} aria-hidden="true" />
          时间线
        </h1>
        <p>按时间记录学习、工具和项目的重要节点，共 {events.length} 条。</p>
      </section>
      <section className="section">
        {events.length > 0 ? (
          <div className="timeline-list">
            {events.map((event) => (
              <article className="timeline-item" key={`${event.date}-${event.title}`}>
                <time dateTime={event.date}>{event.date}</time>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">还没有时间线记录。</div>
        )}
      </section>
    </>
  );
}
