import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  displayNameFrom,
  greetingFor,
  kitchenAttention,
  monthGridDays,
  pickForDay,
} from "./home-dashboard.ts";

const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

describe("monthGridDays", () => {
  it("covers whole Monday-first weeks around the month", () => {
    const days = monthGridDays(new Date(2026, 11, 15)); // December 2026: Tue 1st … Thu 31st
    assert.equal(days.length % 7, 0);
    assert.equal(key(days[0]), "2026-11-30"); // Monday before the 1st
    assert.equal(key(days[days.length - 1]), "2027-01-03"); // Sunday after the 31st
    assert.equal(days[0].getDay(), 1);
  });

  it("supports Sunday-first weeks and months that start on the week start", () => {
    const days = monthGridDays(new Date(2026, 1, 10), 0); // February 2026 starts on a Sunday
    assert.equal(key(days[0]), "2026-02-01");
    assert.equal(days.length, 28);
  });
});

describe("pickForDay", () => {
  const items = ["a", "b", "c"];
  it("is stable within a day and changes the next day", () => {
    const morning = new Date(2026, 11, 3, 8);
    const night = new Date(2026, 11, 3, 23);
    assert.equal(pickForDay(items, morning), pickForDay(items, night));
    assert.notEqual(pickForDay(items, morning), pickForDay(items, new Date(2026, 11, 4, 8)));
  });

  it("handles empty lists", () => {
    assert.equal(pickForDay([], new Date()), undefined);
  });
});

describe("greetingFor", () => {
  it("follows the time of day", () => {
    assert.equal(greetingFor(new Date(2026, 0, 1, 9)), "Good morning");
    assert.equal(greetingFor(new Date(2026, 0, 1, 14)), "Good afternoon");
    assert.equal(greetingFor(new Date(2026, 0, 1, 20)), "Good evening");
  });
});

describe("displayNameFrom", () => {
  it("prefers the profile name, else a tidy email name", () => {
    assert.equal(displayNameFrom("Ayu", "x@y.com"), "Ayu");
    assert.equal(displayNameFrom("  ", "maria.lopez@y.com"), "Maria lopez");
    assert.equal(displayNameFrom(null, null), null);
  });
});

describe("kitchenAttention", () => {
  it("orders running low, out of stock, unknown and skips available items", () => {
    const result = kitchenAttention([
      { ingredient_name: "Rice", status: "available" },
      { ingredient_name: "Salt", status: "unknown" },
      { ingredient_name: "Milk", status: "out_of_stock" },
      { ingredient_name: "Eggs", status: "running_low" },
      { ingredient_name: "Butter", status: "running_low" },
    ]);
    assert.deepEqual(
      result.items.map((i) => i.ingredient_name),
      ["Butter", "Eggs", "Milk", "Salt"],
    );
    assert.equal(result.total, 4);
  });

  it("limits the list but reports the full count", () => {
    const many = Array.from({ length: 9 }, (_, i) => ({
      ingredient_name: `i${i}`,
      status: "unknown",
    }));
    const result = kitchenAttention(many, 6);
    assert.equal(result.items.length, 6);
    assert.equal(result.total, 9);
  });
});
