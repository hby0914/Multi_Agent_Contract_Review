<template>
  <div class="min-h-screen bg-slate-50 px-4 py-8">
    <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 lg:grid-cols-2">
      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <template #header>
          <div class="space-y-1">
            <h1 class="text-base font-semibold text-slate-900">原始审查结果</h1>
            <p class="text-xs text-slate-500">Review ID: {{ reviewId }}</p>
          </div>
        </template>

        <div v-if="detail" class="space-y-4 text-sm">
          <div class="flex flex-wrap gap-2">
            <el-tag :type="riskMeta.tagType" effect="plain" class="rounded-lg">
              风险：{{ riskMeta.label }}
            </el-tag>
            <el-tag :type="complianceMeta.tagType" effect="plain" class="rounded-lg">
              合规：{{ complianceMeta.label }}
            </el-tag>
          </div>

          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="合同类型">{{ detail.contract_type || "未知" }}</el-descriptions-item>
            <el-descriptions-item label="审查状态">{{ statusLabel }}</el-descriptions-item>
            <el-descriptions-item label="条款数量">{{ detail.clauses.length }}</el-descriptions-item>
            <el-descriptions-item label="建议数量">{{ detail.suggestions.length }}</el-descriptions-item>
          </el-descriptions>

          <el-alert :title="detail.risk_summary || '暂无风险总结'" :type="riskMeta.tagType" :closable="false" show-icon />

          <div>
            <h2 class="mb-2 text-sm font-semibold text-slate-700">建议清单</h2>
            <el-scrollbar max-height="280px">
              <div class="space-y-2">
                <div
                  v-for="(item, index) in detail.suggestions"
                  :key="`${item.clause_id}-${index}`"
                  class="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <p class="text-xs text-slate-500">条款 {{ item.clause_id }} · 优先级 {{ item.priority }}</p>
                  <p class="mt-1 text-sm text-slate-800">{{ item.reason }}</p>
                </div>
                <el-empty v-if="detail.suggestions.length === 0" description="暂无建议" />
              </div>
            </el-scrollbar>
          </div>
        </div>

        <el-skeleton v-else :rows="8" animated />
      </el-card>

      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <template #header>
          <h2 class="text-base font-semibold text-slate-900">人工审核表单</h2>
        </template>

        <el-form ref="formRef" :model="auditForm" :rules="rules" label-position="top" status-icon>
          <el-form-item label="审核人" prop="reviewer">
            <el-input v-model="auditForm.reviewer" placeholder="请输入审核人姓名" />
          </el-form-item>

          <el-form-item label="最终结论" prop="decision">
            <el-select v-model="auditForm.decision" placeholder="请选择结论" class="w-full">
              <el-option label="合格" value="approve" />
              <el-option label="不合格" value="reject" />
              <el-option label="需修改" value="modify" />
            </el-select>
          </el-form-item>

          <el-form-item label="人工批注" prop="comments">
            <el-input
              v-model="auditForm.comments"
              type="textarea"
              :rows="7"
              resize="vertical"
              placeholder="可填写复核理由、修改依据和补充意见"
            />
          </el-form-item>

          <el-form-item prop="confirmSuggestions">
            <el-checkbox v-model="auditForm.confirmSuggestions">
              我已确认并核对系统给出的修改建议
            </el-checkbox>
          </el-form-item>

          <div class="flex justify-end gap-3">
            <el-button @click="backToDetail">取消</el-button>
            <el-button type="primary" :loading="store.submittingAudit" @click="submitAuditForm">
              提交人工审核
            </el-button>
          </div>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import type { FeedbackRequest } from "@/types/review";
import { useReviewStore } from "@/stores/review";
import { getApiErrorMessage } from "@/services/api";
import { getComplianceMeta, getRiskMeta, getStatusLabel } from "@/utils/review-formatters";

const route = useRoute();
const router = useRouter();
const store = useReviewStore();

const formRef = ref<FormInstance>();
const reviewId = computed(() => String(route.params.id || ""));
const detail = computed(() => store.currentDetail);
const riskMeta = computed(() => getRiskMeta(detail.value?.overall_risk_level || "none"));
const complianceMeta = computed(() =>
  getComplianceMeta(detail.value?.overall_compliance || "needs_review")
);
const statusLabel = computed(() => getStatusLabel(detail.value?.status || "pending"));

const auditForm = reactive({
  reviewer: "",
  decision: "approve" as FeedbackRequest["decision"],
  comments: "",
  confirmSuggestions: true
});

const rules: FormRules<typeof auditForm> = {
  reviewer: [{ required: true, message: "请输入审核人", trigger: "blur" }],
  decision: [{ required: true, message: "请选择最终结论", trigger: "change" }],
  confirmSuggestions: [
    {
      validator: (_rule, value: boolean, callback) => {
        if (value) {
          callback();
          return;
        }
        callback(new Error("请确认已核对修改建议"));
      },
      trigger: "change"
    }
  ]
};

async function loadDetailData() {
  if (!reviewId.value) {
    return;
  }

  try {
    await store.loadDetail(reviewId.value);
  } catch (error) {
    ElMessage.error(getApiErrorMessage(error));
  }
}

async function submitAuditForm() {
  if (!formRef.value) {
    return;
  }

  await formRef.value.validate();

  try {
    await store.submitAudit(reviewId.value, {
      reviewer: auditForm.reviewer,
      decision: auditForm.decision,
      comments: auditForm.comments
    });
    ElMessage.success("人工审核已提交");
    await router.push(`/detail/${reviewId.value}`);
  } catch (error) {
    ElMessage.error(getApiErrorMessage(error));
  }
}

function backToDetail() {
  router.push(`/detail/${reviewId.value}`);
}

watch(
  () => reviewId.value,
  () => {
    loadDetailData();
  },
  { immediate: true }
);
</script>
