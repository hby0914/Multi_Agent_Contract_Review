export type RiskLevel = "high" | "medium" | "low" | "none";

export type ComplianceStatus = "compliant" | "non_compliant" | "needs_review";

export type ReviewStatus =
  | "pending"
  | "in_progress"
  | "awaiting_human"
  | "approved"
  | "rejected"
  | "completed";

export type ClauseCategory =
  | "payment"
  | "liability"
  | "confidentiality"
  | "termination"
  | "intellectual_property"
  | "dispute_resolution"
  | "force_majeure"
  | "warranty"
  | "indemnification"
  | "governing_law"
  | "other";

export interface ContractEntity {
  entity_type: string;
  value: string;
  location: string;
}

export interface Clause {
  id: string;
  title: string;
  content: string;
  category: ClauseCategory;
  section_number: string;
  entities: ContractEntity[];
}

export interface RiskFinding {
  clause_id: string;
  risk_level: RiskLevel;
  risk_type: string;
  description: string;
  buyer_impact: string;
  seller_impact: string;
  rationale: string;
}

export interface ComplianceFinding {
  clause_id: string;
  status: ComplianceStatus;
  regulation: string;
  issue: string;
  recommendation: string;
}

export interface Suggestion {
  clause_id: string;
  original_text: string;
  suggested_text: string;
  reason: string;
  priority: RiskLevel;
}

export interface HumanFeedback {
  reviewer: string;
  decision: "approve" | "reject" | "modify";
  comments: string;
  modified_suggestions?: Suggestion[];
  timestamp?: string;
}

export interface ReviewResult {
  review_id: string;
  status: ReviewStatus;
  contract_type: string;
  clauses_count: number;
  risk_summary: string;
  overall_risk_level: RiskLevel;
  overall_compliance: ComplianceStatus;
  suggestions_count: number;
  needs_human_review: boolean;
  created_at: string;
}

export interface ReviewDetail {
  review_id: string;
  status: ReviewStatus;
  contract_type: string;
  clauses: Clause[];
  risk_findings: RiskFinding[];
  risk_summary: string;
  overall_risk_level: RiskLevel;
  compliance_findings: ComplianceFinding[];
  missing_clauses: string[];
  overall_compliance: ComplianceStatus;
  suggestions: Suggestion[];
  version_diff: string;
  needs_human_review: boolean;
  errors: string[];
}

export interface TextReviewRequest {
  text: string;
  with_human_review: boolean;
}

export interface FeedbackRequest {
  reviewer: string;
  decision: "approve" | "reject" | "modify";
  comments: string;
}

export interface FeedbackResponse {
  message: string;
  status: ReviewStatus;
}
