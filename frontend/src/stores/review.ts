import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { FeedbackRequest, FeedbackResponse, ReviewDetail, ReviewResult } from "@/types/review";
import {
  createFileReview,
  createTextReview,
  fetchReviewDetail,
  submitHumanFeedback
} from "@/services/api";

export const useReviewStore = defineStore("review", () => {
  const latestSummary = ref<ReviewResult | null>(null);
  const currentDetail = ref<ReviewDetail | null>(null);
  const latestFeedback = ref<FeedbackResponse | null>(null);

  const submittingText = ref(false);
  const submittingFile = ref(false);
  const loadingDetail = ref(false);
  const submittingAudit = ref(false);

  const isBusy = computed(
    () =>
      submittingText.value ||
      submittingFile.value ||
      loadingDetail.value ||
      submittingAudit.value
  );

  async function submitText(text: string, withHumanReview: boolean): Promise<ReviewResult> {
    submittingText.value = true;
    try {
      const summary = await createTextReview({
        text,
        with_human_review: withHumanReview
      });
      latestSummary.value = summary;
      return summary;
    } finally {
      submittingText.value = false;
    }
  }

  async function submitFile(file: File, withHumanReview: boolean): Promise<ReviewResult> {
    submittingFile.value = true;
    try {
      const summary = await createFileReview(file, withHumanReview);
      latestSummary.value = summary;
      return summary;
    } finally {
      submittingFile.value = false;
    }
  }

  async function loadDetail(reviewId: string): Promise<ReviewDetail> {
    loadingDetail.value = true;
    try {
      const detail = await fetchReviewDetail(reviewId);
      currentDetail.value = detail;
      return detail;
    } finally {
      loadingDetail.value = false;
    }
  }

  async function submitAudit(reviewId: string, payload: FeedbackRequest): Promise<FeedbackResponse> {
    submittingAudit.value = true;
    try {
      const response = await submitHumanFeedback(reviewId, payload);
      latestFeedback.value = response;
      return response;
    } finally {
      submittingAudit.value = false;
    }
  }

  return {
    latestSummary,
    currentDetail,
    latestFeedback,
    submittingText,
    submittingFile,
    loadingDetail,
    submittingAudit,
    isBusy,
    submitText,
    submitFile,
    loadDetail,
    submitAudit
  };
});
