"use client";

import { useState } from "react";
import Questions from "@/components/ui/Questions";

interface Group {
  id: string;
  title: string;
  questions: { question: string; answer: string }[];
}

/** Every question by subject, with a button to show one subject only. */
export default function FaqBrowser({ groups }: { groups: Group[] }) {
  const [only, setOnly] = useState<string | null>(null);

  return (
    <div className="fq">
      <div className="fqTopics" role="group" aria-label="Subjects">
        <button type="button" aria-pressed={only === null} onClick={() => setOnly(null)}>
          Everything
        </button>
        {groups.map((group) => (
          <button key={group.id} type="button" aria-pressed={only === group.id} onClick={() => setOnly(group.id)}>
            {group.title}
          </button>
        ))}
      </div>
      <div className="fqGroups">
        {groups.map((group) => (
          // Kept in the page when filtered out, so searches still find every answer.
          <section key={group.id} className="fqGroup" hidden={only !== null && only !== group.id} aria-labelledby={`fq-${group.id}`}>
            <h2 className="disp" id={`fq-${group.id}`}>
              {group.title}
            </h2>
            <Questions items={group.questions} />
          </section>
        ))}
      </div>
    </div>
  );
}
