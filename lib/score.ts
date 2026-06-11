import type { Database } from "@/lib/database.types";

export type ScoreStatus =
  Database["public"]["Enums"]["score_request_status"];

const RESERVED_STATUSES = new Set<ScoreStatus>([
  "pending",
  "accepted",
  "revoked",
]);

export function calculateUsedPoints(
  rows: Array<{ points: number; status: ScoreStatus }>,
) {
  return rows.reduce((total, row) => {
    return RESERVED_STATUSES.has(row.status) ? total + row.points : total;
  }, 0);
}

export function calculateAvailablePoints(
  rows: Array<{ points: number; status: ScoreStatus }>,
  totalPoints = 100,
) {
  return totalPoints - calculateUsedPoints(rows);
}

export function calculateMaleSummary(
  rows: Array<{ giver_id: string; points: number; status: ScoreStatus }>,
) {
  const acceptedRows = rows.filter((row) => row.status === "accepted");
  const totalScore = acceptedRows.reduce((total, row) => total + row.points, 0);
  const supporterCount = new Set(acceptedRows.map((row) => row.giver_id)).size;
  const revokedCount = rows.filter((row) => row.status === "revoked").length;

  return {
    totalScore,
    supporterCount,
    averagePoints:
      supporterCount === 0
        ? 0
        : Number((totalScore / supporterCount).toFixed(2)),
    revokedCount,
  };
}
