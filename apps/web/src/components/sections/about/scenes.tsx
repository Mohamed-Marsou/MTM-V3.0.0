"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

function Checks({ items }: { items: string[] }) {
  return (
    <div className="checks">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

interface SegmentProps<T extends string> {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}

function Segment<T extends string>({ label, options, value, onChange }: SegmentProps<T>) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SeoScene() {
  return (
    <div className="scene tEmber">
      <div className="sceneTop">
        <p className="disp sceneTitle">Built to be found</p>
        <small>Illustration</small>
      </div>
      <div className="searchBar" aria-hidden="true">
        <Icon name="search" strokeWidth={2} />
        <span className="typed">your service in your city</span>
      </div>
      <div className="serp" role="img" aria-label="A search result for your business moving to the top of the list">
        {["r1", "r2", "r3"].map((row) => (
          <div key={row} className={`res ${row}`}>
            <i />
            <u />
          </div>
        ))}
        <div className="res you">
          <i />
          <u>
            <b>your-business.com</b>
            <span>A clear title and a description people want to open</span>
          </u>
        </div>
      </div>
      <Checks items={["Titles and meta", "Sitemap", "Structured data", "Fast pages"]} />
    </div>
  );
}

type Device = "desktop" | "tablet" | "phone";

export function MobileScene() {
  const [device, setDevice] = useState<Device>("desktop");
  return (
    <div className="scene tPeri">
      <div className="sceneTop">
        <p className="disp sceneTitle">Fits every screen</p>
        <Segment
          label="Screen size"
          value={device}
          onChange={setDevice}
          options={[
            { id: "desktop", label: "Desktop" },
            { id: "tablet", label: "Tablet" },
            { id: "phone", label: "Phone" },
          ]}
        />
      </div>
      <div className="rig">
        <div className={`device ${device}`} aria-hidden="true">
          <div className="mNav">
            <span>yourbrand</span>
            <span>
              <span className="links2">Menu&nbsp;&nbsp;&nbsp;Prices&nbsp;&nbsp;&nbsp;Contact</span>
              <span className="burger" />
            </span>
          </div>
          <div className="mHero">
            <div className="mCopy">
              <strong>Open on any screen.</strong>
              <i />
              <b>Book now</b>
            </div>
            <div className="mPic" />
          </div>
          <div className="mCards">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
      <Checks items={["Phone-first layouts", "Easy tap targets", "Readable text", "Light images"]} />
    </div>
  );
}

type Range = "week" | "month";

// Sample values that only shape the picture.
const BARS: Record<Range, number[]> = {
  week: [38, 54, 46, 70, 58, 82, 64, 50, 76, 62, 88, 72],
  month: [60, 42, 72, 52, 86, 66, 94, 74, 56, 80, 68, 98],
};

const METRICS = [
  { label: "Orders", d: "M0 24L18 18L34 21L52 10L70 15L86 6L100 9" },
  { label: "Bookings", d: "M0 20L16 25L36 12L50 17L68 8L84 12L100 3" },
  { label: "Messages", d: "M0 16L20 9L38 18L56 14L72 22L88 11L100 13" },
];

export function DashboardScene() {
  const [range, setRange] = useState<Range>("week");
  const [published, setPublished] = useState(true);
  return (
    <div className="scene tMint">
      <div className="sceneTop">
        <p className="disp sceneTitle">You stay in control</p>
        <Segment
          label="Chart range"
          value={range}
          onChange={setRange}
          options={[
            { id: "week", label: "Week" },
            { id: "month", label: "Month" },
          ]}
        />
      </div>
      <div className="dsh">
        <div className="dRail" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="dMain">
          <div className="kpis">
            {METRICS.map((metric) => (
              <div key={metric.label} className="kpi">
                {metric.label}
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
                  <path pathLength={1} d={metric.d} />
                </svg>
              </div>
            ))}
          </div>
          <div className="chart" role="img" aria-label="Bar chart with sample data">
            {BARS[range].map((height, index) => (
              <i key={index} style={{ height: `${height}%`, animationDelay: `${index * 50}ms` }} />
            ))}
          </div>
          <div className="toggleRow">
            <span>{published ? "Page is live on the website" : "Page is hidden"}</span>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={published}
              aria-label="Show page on the website"
              onClick={() => setPublished((value) => !value)}
            />
          </div>
        </div>
      </div>
      <Checks items={["Content editing", "Live orders", "Bookings", "Team roles"]} />
    </div>
  );
}

const ATTACKS = [
  "Blocked: code hidden in a search field",
  "Blocked: too many password attempts",
  "Blocked: script inside a form message",
  "Blocked: private file without sign-in",
];

export function SecureScene() {
  const [attacks, setAttacks] = useState(0);
  const log = Array.from({ length: Math.min(attacks, 3) }, (_, index) => ({
    id: attacks - index,
    text: ATTACKS[(attacks - 1 - index) % ATTACKS.length],
  }));
  const hit = attacks === 0 ? "" : attacks % 2 ? "hitA" : "hitB";

  return (
    <div className="scene tRose">
      <div className="sceneTop">
        <p className="disp sceneTitle">Locked from day one</p>
        <small>Illustration</small>
      </div>
      <div className="vault" aria-hidden="true">
        <svg className={`hex ${hit}`} viewBox="0 0 100 100">
          <polygon className="h1x" points="50,2 92,26 92,74 50,98 8,74 8,26" />
          <polygon className="h2x" points="50,13 82,31.5 82,68.5 50,87 18,68.5 18,31.5" />
          <polygon className="core" points="50,26 71,38 71,62 50,74 29,62 29,38" />
          <path className="lock" d="M42 49h16v13H42zM45 49v-4a5 5 0 0 1 10 0v4" />
        </svg>
        <span className="req q1">Page visit</span>
        <span className="req bad q2">Injection</span>
        <span className="req q3">Signed-in owner</span>
        <span className="req bad q4">Password guessing</span>
      </div>
      <div className="logRow">
        <ul className="log" aria-live="polite">
          {log.length === 0 ? <li>Watching every request.</li> : log.map((line) => <li key={line.id}>{line.text}</li>)}
        </ul>
        <button type="button" className="btn ghost compact" onClick={() => setAttacks((value) => value + 1)}>
          Try to break in
        </button>
      </div>
      <Checks items={["Sign-in and roles", "Two-step codes", "Checked input", "Spam guard", "Private files"]} />
    </div>
  );
}

type Tab = "today" | "book" | "me";

const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "book", label: "Book" },
  { id: "me", label: "Me" },
];

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00"];

export function AppsScene() {
  const [tab, setTab] = useState<Tab>("today");
  const shift = TABS.findIndex((item) => item.id === tab) * -33.3333;
  return (
    <div className="scene tGold">
      <div className="sceneTop">
        <p className="disp sceneTitle">Made for thumbs</p>
        <small>Tap the tabs</small>
      </div>
      <div className="apps">
        {["sp1", "sp2"].map((side) => (
          <div key={side} className={`hand sidePhone ${side}`} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        ))}
        <div className="hand">
          <div className="toast" aria-hidden="true">
            Your booking is confirmed ✓
          </div>
          <div className="screens" style={{ translate: `${shift}% 0` }}>
            <div className="pg" inert={tab !== "today"}>
              <strong>Today</strong>
              <div className="tileA" />
              <div className="line2">Morning visit</div>
              <div className="line2">Call back</div>
            </div>
            <div className="pg" inert={tab !== "book"}>
              <strong>Pick a time</strong>
              <div className="slots">
                {SLOTS.map((slot) => (
                  <span key={slot}>{slot}</span>
                ))}
              </div>
              <div className="line2">Confirm booking</div>
            </div>
            <div className="pg" inert={tab !== "me"}>
              <strong>My space</strong>
              <div className="line2">History</div>
              <div className="line2">Reminders</div>
              <div className="line2">Settings</div>
            </div>
          </div>
          <div className="tabbar" role="group" aria-label="App tabs">
            {TABS.map((item) => (
              <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Checks items={["Product design", "Thumb-first flows", "Notifications", "Onboarding"]} />
    </div>
  );
}
