<template>
  <div class="min-h-screen bg-slate-50 px-4 py-8">
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div class="space-y-2">
            <p class="text-xs uppercase tracking-wide text-slate-500">审查编号</p>
            <h1 class="text-xl font-semibold text-slate-900">{{ detail?.review_id || reviewId }}</h1>
            <el-tag size="large" effect="plain" class="rounded-lg">
              {{ detail?.contract_type || "未知合同类型" }}
            </el-tag>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <el-tag
              size="large"
              class="rounded-lg px-4 py-2 text-sm font-semibold"
              :type="riskMeta.tagType"
            >
              风险等级：{{ riskMeta.label }}
            </el-tag>
            <el-tag
              size="large"
              class="rounded-lg px-4 py-2 text-sm font-semibold"
              :type="complianceMeta.tagType"
            >
              合规状态：{{ complianceMeta.label }}
            </el-tag>
          </div>
        </div>
      </el-card>

      <section class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <el-card shadow="hover" class="rounded-lg border border-slate-200">
          <p class="text-sm text-slate-500">条款总数</p>
          <p class="mt-2 text-2xl font-semibold text-slate-900">{{ detail?.clauses.length ?? 0 }}</p>
        </el-card>

        <el-card shadow="hover" class="rounded-lg border border-slate-200">
          <p class="text-sm text-slate-500">修改建议数</p>
          <p class="mt-2 text-2xl font-semibold text-slate-900">{{ detail?.suggestions.length ?? 0 }}</p>
        </el-card>

        <el-card shadow="hover" class="rounded-lg border border-slate-200">
          <p class="text-sm text-slate-500">审查状态</p>
          <p class="mt-2 text-base font-semibold text-slate-900">{{ statusLabel }}</p>
        </el-card>

        <el-card shadow="hover" class="rounded-lg border border-slate-200">
          <p class="text-sm text-slate-500">创建时间</p>
          <p class="mt-2 text-base font-semibold text-slate-900">{{ createdAtText }}</p>
        </el-card>
      </section>

      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <template #header>
          <h2 class="text-base font-semibold text-slate-900">风险总结</h2>
        </template>

        <el-alert
          :title="detail?.risk_summary || '暂无风险总结'"
          :type="riskMeta.tagType"
          show-icon
          :closable="false"
        />
      </el-card>

      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <template #header>
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-semibold text-slate-900">关键审查内容</h2>
            <el-button type="primary" plain @click="refreshDetail" :loading="store.loadingDetail">
              刷新
            </el-button>
          </div>
        </template>

        <el-empty v-if="!detail && !store.loadingDetail" description="暂无数据" />

        <div v-else class="space-y-5">
          <div>
            <h3 class="mb-2 text-sm font-semibold text-slate-700">风险发现（{{ detail?.risk_findings.length ?? 0 }}）</h3>
            <el-table :data="detail?.risk_findings ?? []" size="small" border stripe>
              <el-table-column label="风险类型" min-width="140">
                <template #default="scope">
                  {{ getRiskTypeLabel(scope.row.risk_type) }}
                </template>
              </el-table-column>
              <el-table-column label="等级" width="90">
                <template #default="scope">
                  <el-tag :type="getRiskMeta(scope.row.risk_level).tagType" size="small">
                    {{ getRiskMeta(scope.row.risk_level).label }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="240" show-overflow-tooltip />
            </el-table>
          </div>

          <div>
            <h3 class="mb-2 text-sm font-semibold text-slate-700">合规发现（{{ detail?.compliance_findings.length ?? 0 }}）</h3>
            <el-table :data="detail?.compliance_findings ?? []" size="small" border stripe>
              <el-table-column prop="regulation" label="法规" min-width="160" show-overflow-tooltip />
              <el-table-column label="状态" width="110">
                <template #default="scope">
                  <el-tag :type="getComplianceMeta(scope.row.status).tagType" size="small" effect="plain">
                    {{ getComplianceMeta(scope.row.status).label }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="issue" label="问题" min-width="220" show-overflow-tooltip />
            </el-table>
          </div>

          <div class="space-y-4">
            <h3 class="text-sm font-semibold text-slate-700">
              修改建议（{{ detail?.suggestions.length ?? 0 }}）
            </h3>
            
            <div v-if="detail?.suggestions.length" class="space-y-4">
              <el-card 
                v-for="(suggestion, idx) in detail.suggestions" 
                :key="suggestion.clause_id + idx"
                shadow="hover" 
                class="suggestion-card rounded-lg border border-slate-200 overflow-hidden"
                body-style="padding: 0"
              >
                <div class="grid grid-cols-1 lg:grid-cols-10 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                  <!-- 左侧：原文 -->
                  <div class="lg:col-span-3 p-4 bg-slate-50/50">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">原文片段</span>
                      <el-tag size="small" type="info" effect="plain" class="scale-90">ID: {{ suggestion.clause_id }}</el-tag>
                    </div>
                    <p class="text-xs text-slate-500 leading-relaxed italic line-clamp-6" :title="suggestion.original_text">
                      {{ suggestion.original_text || '（空）' }}
                    </p>
                  </div>

                  <!-- 中间：红线标注 -->
                  <div class="lg:col-span-4 p-4 bg-white">
                    <div class="flex items-center gap-2 mb-2">
                       <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">红线对照 (Track Changes)</span>
                    </div>
                    <DiffViewer 
                      :old-text="suggestion.original_text" 
                      :new-text="suggestion.suggested_text" 
                    />
                  </div>

                  <!-- 右侧：理由与操作 -->
                  <div class="lg:col-span-3 p-4 bg-slate-50/30">
                    <div class="flex flex-col h-full justify-between">
                      <div>
                        <div class="flex items-center justify-between mb-3">
                          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">改进理由</span>
                          <el-tag :type="getRiskMeta(suggestion.priority).tagType" size="small">
                            {{ getRiskMeta(suggestion.priority).label }}
                          </el-tag>
                        </div>
                        <p class="text-xs text-slate-700 leading-relaxed">
                          {{ suggestion.reason }}
                        </p>
                      </div>
                      
                      <div class="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                        <el-button type="primary" size="small" plain @click="goToAudit">
                          查看并处理
                        </el-button>
                      </div>
                    </div>
                  </div>
                </div>
              </el-card>
            </div>
            <el-empty v-else :image-size="60" description="暂无修改建议" />
          </div>
        </div>

        <el-card v-if="detail?.needs_human_review" shadow="never" class="mt-4 border-amber-100 bg-amber-50/30">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 text-amber-700">
              <el-icon><Warning /></el-icon>
              <span class="text-sm font-medium">该合同包含高风险项，建议进行人工复核</span>
            </div>
            <el-button type="warning" @click="goToAudit">前往复核</el-button>
          </div>
        </el-card>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useReviewStore } from "@/stores/review";
import { getApiErrorMessage } from "@/services/api";
import { 
  formatDateTime, 
  getComplianceMeta, 
  getRiskMeta, 
  getStatusLabel, 
  getRiskTypeLabel 
} from "@/utils/review-formatters";
import { Warning } from "@element-plus/icons-vue";
import DiffViewer from "@/components/DiffViewer.vue";

const route = useRoute();
const router = useRouter();
const store = useReviewStore();

const reviewId = computed(() => String(route.params.id || ""));
const detail = computed(() => store.currentDetail);

const matchedSummary = computed(() => {
  if (!store.latestSummary || store.latestSummary.review_id !== reviewId.value) {
    return null;
  }
  return store.latestSummary;
});

const riskMeta = computed(() => getRiskMeta(detail.value?.overall_risk_level || "none"));
const complianceMeta = computed(() =>
  getComplianceMeta(detail.value?.overall_compliance || "needs_review")
);
const statusLabel = computed(() => getStatusLabel(detail.value?.status || "pending"));
const createdAtText = computed(() => {
  if (!matchedSummary.value?.created_at) {
    return "-";
  }
  return formatDateTime(matchedSummary.value.created_at);
});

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

async function refreshDetail() {
  await loadDetailData();
}

function goToAudit() {
  router.push(`/audit/${reviewId.value}`);
}

watch(
  () => reviewId.value,
  () => {
    loadDetailData();
  },
  { immediate: true }
);
</script>

