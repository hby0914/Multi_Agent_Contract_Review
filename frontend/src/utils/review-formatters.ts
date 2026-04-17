import type { ComplianceStatus, ReviewStatus, RiskLevel } from "@/types/review";

export interface BadgeMeta {
  label: string;
  tagType: "success" | "warning" | "danger" | "info";
  textClass: string;
  bgClass: string;
}

const riskMap: Record<RiskLevel, BadgeMeta> = {
  high: {
    label: "高风险",
    tagType: "danger",
    textClass: "text-red-600",
    bgClass: "bg-red-50"
  },
  medium: {
    label: "中风险",
    tagType: "warning",
    textClass: "text-amber-600",
    bgClass: "bg-amber-50"
  },
  low: {
    label: "低风险",
    tagType: "info",
    textClass: "text-blue-600",
    bgClass: "bg-blue-50"
  },
  none: {
    label: "无风险",
    tagType: "success",
    textClass: "text-green-600",
    bgClass: "bg-green-50"
  }
};

const complianceMap: Record<ComplianceStatus, BadgeMeta> = {
  compliant: {
    label: "通过",
    tagType: "success",
    textClass: "text-green-600",
    bgClass: "bg-green-50"
  },
  non_compliant: {
    label: "未通过",
    tagType: "danger",
    textClass: "text-red-600",
    bgClass: "bg-red-50"
  },
  needs_review: {
    label: "待复核",
    tagType: "warning",
    textClass: "text-amber-600",
    bgClass: "bg-amber-50"
  }
};

const statusMap: Record<ReviewStatus, string> = {
  pending: "待处理",
  in_progress: "处理中",
  awaiting_human: "待人工复核",
  approved: "人工审核通过",
  rejected: "人工审核驳回",
  completed: "已完成"
};

export function getRiskMeta(level: RiskLevel): BadgeMeta {
  return riskMap[level] ?? riskMap.none;
}

export function getComplianceMeta(status: ComplianceStatus): BadgeMeta {
  return complianceMap[status] ?? complianceMap.needs_review;
}

export function getStatusLabel(status: ReviewStatus): string {
  return statusMap[status] ?? status;
}

export function formatDateTime(value: string): string {
  if (!value) {
    return "-";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

export function getDecisionLabel(value: "approve" | "reject" | "modify"): string {
  if (value === "approve") {
    return "合格";
  }

  if (value === "reject") {
    return "不合格";
  }

  return "需修改";
}

const riskTypeMap: Record<string, string> = {
  unlimited_liability: "无限责任",
  unilateral_termination: "单方解除权",
  unfair_penalty: "不合理违约金",
  vague_terms: "模糊条款",
  missing_protection: "缺少保护条款",
  ip_risk: "知识产权风险",
  payment_risk: "付款风险",
  confidentiality_risk: "保密风险",
  jurisdiction_risk: "管辖权风险",
  auto_renewal_risk: "自动续约风险"
};

export function getRiskTypeLabel(type: string): string {
  return riskTypeMap[type] || type;
}
