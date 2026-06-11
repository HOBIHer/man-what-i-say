import type { Database } from "@/lib/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ScoreRequest =
  Database["public"]["Tables"]["score_requests"]["Row"];
export type Gender = Database["public"]["Enums"]["app_gender"];
export type RelationshipType =
  Database["public"]["Enums"]["relationship_type"];
export type ScoreRequestStatus =
  Database["public"]["Enums"]["score_request_status"];

export type Wallet = {
  total_points: number;
  used_points: number;
  available_points: number;
};

export type MaleSummary = {
  male_id: string;
  display_name: string;
  total_score: number;
  supporter_count: number;
  average_points: number;
  revoked_count: number;
};

export const genderCopy: Record<Gender, string> = {
  female: "女生",
  male: "男生",
};

export const relationshipOptions: Array<{
  value: RelationshipType;
  label: string;
}> = [
  { value: "ambiguous", label: "暧昧期" },
  { value: "dating", label: "恋爱" },
  { value: "long_term", label: "长期关系" },
  { value: "cohabitation", label: "同居" },
  { value: "marriage", label: "婚姻" },
  { value: "other", label: "其他" },
];

export const relationshipCopy = Object.fromEntries(
  relationshipOptions.map((option) => [option.value, option.label]),
) as Record<RelationshipType, string>;

export const statusCopy: Record<ScoreRequestStatus, string> = {
  pending: "等待确认",
  accepted: "已接受",
  declined: "已拒绝",
  revoked: "已撤回",
};

export function formatDate(value: string | null) {
  if (!value) {
    return "暂无";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function friendlyError(message?: string) {
  if (!message) {
    return "操作失败，请稍后重试。";
  }

  if (message.includes("NOT_ENOUGH_POINTS")) {
    return "可用分数不足，请减少本次给分。";
  }

  if (message.includes("WRONG_ROLE")) {
    return "当前角色不能执行这个操作。";
  }

  if (message.includes("REQUEST_ALREADY_NOT_PENDING")) {
    return "这条请求已经处理过了。";
  }

  if (message.includes("MISSING_PROFILE")) {
    return "请先完成资料设置。";
  }

  if (message.includes("RECEIVER_MUST_BE_MALE")) {
    return "只能给男生发送背书请求。";
  }

  if (message.includes("REQUEST_MUST_BE_ACCEPTED")) {
    return "只有已接受的背书可以撤回。";
  }

  if (message.includes("PASSWORD")) {
    return "密码至少需要 6 位。";
  }

  return message;
}
