/** The rules behind the interactive pieces: demos, clocks, colours and goals. */
import { describe, expect, it } from "vitest";
import { getServices } from "@/lib/content/repository";
import { contrastRatio, ratioText } from "@/lib/contrast";
import { BOOKING_LIMIT, countdown, countState, DESK_ROWS, limitText, markPaid, seatNames, TAKEN_SEATS } from "@/lib/demos";
import { contactLinkFor, matchingServices } from "@/lib/services";
import { clockGap, clockText, dayStatus, dialPoint, isNight, timeIn } from "@/lib/time";

describe("case study demos", () => {
  it("counts down in hours, minutes and seconds", () => {
    expect(countdown(48 * 3600)).toBe("48:00:00");
    expect(countdown(3661)).toBe("01:01:01");
    expect(countdown(-5)).toBe("00:00:00");
  });

  it("draws twelve seats, three of them taken", () => {
    expect(seatNames()).toHaveLength(12);
    for (const seat of TAKEN_SEATS) expect(seatNames()).toContain(seat);
  });

  it("pauses booking after three", () => {
    expect(limitText(0)).toBe("No active bookings yet.");
    expect(limitText(1)).toBe("1 active booking. 2 left.");
    expect(limitText(BOOKING_LIMIT)).toContain("three months");
  });

  it("marks only held seats as paid", () => {
    const rows = markPaid(DESK_ROWS, "a");
    expect(countState(rows, "paid")).toBe(2);
    expect(countState(rows, "held")).toBe(1);
    expect(markPaid(DESK_ROWS, "d")).toEqual(DESK_ROWS);
  });
});

describe("contrast", () => {
  it("measures like the accessibility guidelines", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBe(1);
    expect(contrastRatio("#a7a9ba", "#11131b")).toBeGreaterThan(7);
    expect(contrastRatio("#5c5f6e", "#11131b")).toBeLessThan(4.5);
  });

  it("never rounds a near miss up", () => {
    expect(ratioText(4.4999)).toBe("4.4");
  });
});

describe("clocks", () => {
  it("reads Morocco's time from any machine", () => {
    // 15 June 2026: Morocco keeps UTC+1.
    const time = timeIn("Africa/Casablanca", new Date("2026-06-15T11:05:00Z"));
    expect(clockText(time)).toBe("12:05");
  });

  it("puts noon at the top of the dial and midnight at the bottom", () => {
    expect(dialPoint(12, 0)).toEqual({ x: 100, y: 16 });
    expect(dialPoint(0, 0)).toEqual({ x: 100, y: 184 });
    expect(dialPoint(18, 0)).toEqual({ x: 184, y: 100 });
  });

  it("says what part of the day it is", () => {
    expect(isNight(5)).toBe(true);
    expect(isNight(12)).toBe(false);
    expect(dayStatus(2)).toContain("asleep");
    expect(dayStatus(9)).toContain("morning");
    expect(dayStatus(14)).toContain("afternoon");
    expect(dayStatus(20)).toContain("evening");
  });

  it("compares two clocks in words", () => {
    expect(clockGap(60, 60)).toBe("We share the same clock right now.");
    expect(clockGap(120, 60)).toBe("I'm 1 hour ahead of you right now.");
    expect(clockGap(0, 330)).toBe("I'm 5 hours 30 minutes behind you right now.");
  });
});

describe("goals", () => {
  it("lights up the services that help and carries the choice to the letter", async () => {
    const { services } = await getServices();
    expect(matchingServices(services, [])).toEqual([]);
    expect(matchingServices(services, ["dashboard"])).toEqual(["back"]);
    expect(matchingServices(services, ["mobile-app"])).toEqual(["design", "mobile"]);
    expect(contactLinkFor("/contact/", ["seo", "booking"])).toBe("/contact/?needs=seo,booking");
    expect(contactLinkFor("/contact/", [])).toBe("/contact/");
  });
});
