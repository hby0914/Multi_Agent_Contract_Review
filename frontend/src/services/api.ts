import axios, { AxiosError } from "axios";
import type {
  FeedbackRequest,
  FeedbackResponse,
  ReviewDetail,
  ReviewResult,
  TextReviewRequest
} from "@/types/review";

const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: apiBase,
  timeout: 120000
});

export async function createTextReview(payload: TextReviewRequest): Promise<ReviewResult> {
  const { data } = await apiClient.post<ReviewResult>("/api/v1/review", payload);
  return data;
}

export async function createFileReview(file: File, withHumanReview: boolean): Promise<ReviewResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("with_human_review", String(withHumanReview));

  const { data } = await apiClient.post<ReviewResult>("/api/v1/review/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return data;
}

export async function fetchReviewDetail(reviewId: string): Promise<ReviewDetail> {
  const { data } = await apiClient.get<ReviewDetail>(`/api/v1/review/${encodeURIComponent(reviewId)}`);
  return data;
}

export async function submitHumanFeedback(
  reviewId: string,
  payload: FeedbackRequest
): Promise<FeedbackResponse> {
  const { data } = await apiClient.post<FeedbackResponse>(
    `/api/v1/review/${encodeURIComponent(reviewId)}/feedback`,
    payload
  );
  return data;
}

export function getApiErrorMessage(error: unknown): string {
  const fallback = "请求失败，请稍后重试";

  if (!error) {
    return fallback;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail?: string; message?: string }>;
    return (
      axiosError.response?.data?.detail ||
      axiosError.response?.data?.message ||
      axiosError.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
