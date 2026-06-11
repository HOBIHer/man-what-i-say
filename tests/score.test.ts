import { describe, expect, it } from "vitest";

import {
  calculateAvailablePoints,
  calculateMaleSummary,
  calculateUsedPoints,
} from "../lib/score";

describe("score math", () => {
  it("reserves pending, accepted, and revoked points for female wallet", () => {
    const rows = [
      { points: 10, status: "pending" as const },
      { points: 20, status: "accepted" as const },
      { points: 5, status: "declined" as const },
      { points: 7, status: "revoked" as const },
    ];

    expect(calculateUsedPoints(rows)).toBe(37);
    expect(calculateAvailablePoints(rows)).toBe(63);
  });

  it("counts only accepted rows toward male score and keeps revoked count", () => {
    const summary = calculateMaleSummary([
      { giver_id: "giver-1", points: 10, status: "accepted" },
      { giver_id: "giver-2", points: 30, status: "accepted" },
      { giver_id: "giver-2", points: 20, status: "revoked" },
      { giver_id: "giver-3", points: 5, status: "pending" },
    ]);

    expect(summary).toEqual({
      totalScore: 40,
      supporterCount: 2,
      averagePoints: 20,
      revokedCount: 1,
    });
  });
});
