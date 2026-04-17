<template>
  <div class="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 px-4 py-10">
    <div class="mx-auto w-full max-w-4xl">
      <el-card shadow="never" class="rounded-lg border border-slate-200">
        <template #header>
          <div class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-slate-900">合同智能审查提交</h1>
            <p class="text-sm text-slate-500">支持文本粘贴或上传 pdf/docx/doc/txt，系统将自动生成结构化风险报告。</p>
          </div>
        </template>

        <el-tabs v-model="activeTab" type="border-card" class="submission-tabs">
          <el-tab-pane label="文本审查" name="text">
            <el-form label-position="top" class="space-y-3">
              <el-form-item label="合同文本">
                <el-input
                  v-model="textForm.text"
                  type="textarea"
                  :rows="14"
                  resize="vertical"
                  placeholder="请输入或粘贴完整合同文本"
                />
              </el-form-item>

              <el-form-item>
                <el-checkbox v-model="textForm.withHumanReview">需要人工复核</el-checkbox>
              </el-form-item>

              <div class="flex items-center justify-between">
                <p class="text-xs text-slate-500">字符数：{{ textForm.text.trim().length }}</p>
                <el-button type="primary" size="large" :loading="store.submittingText" @click="submitTextReview">
                  立即审查
                </el-button>
              </div>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="文件上传" name="file">
            <el-form label-position="top" class="space-y-3">
              <el-form-item label="上传合同文件（支持 .pdf/.docx/.doc/.txt）">
                <el-upload
                  drag
                  :auto-upload="false"
                  :limit="1"
                  :accept="ALLOWED_EXTENSIONS"
                  :on-change="handleFileChange"
                  :on-remove="handleFileRemove"
                  :before-upload="beforeFileUpload"
                  class="w-full"
                >
                  <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                  <div class="el-upload__text">拖拽文件到此处，或 <em>点击上传</em></div>
                  <template #tip>
                    <div class="el-upload__tip">单文件限制，推荐不超过 20MB</div>
                  </template>
                </el-upload>
              </el-form-item>

              <el-form-item>
                <el-checkbox v-model="fileForm.withHumanReview">需要人工复核</el-checkbox>
              </el-form-item>

              <div class="flex items-center justify-between">
                <p class="text-xs text-slate-500">{{ fileForm.fileName || "尚未选择文件" }}</p>
                <el-button type="primary" size="large" :loading="store.submittingFile" @click="submitFileReview">
                  上传并审查
                </el-button>
              </div>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { UploadFilled } from "@element-plus/icons-vue";
import { ElLoading, ElMessage } from "element-plus";
import type { UploadProps, UploadRawFile, UploadFile } from "element-plus";
import { useReviewStore } from "@/stores/review";
import { getApiErrorMessage } from "@/services/api";

const ALLOWED_EXTENSIONS = ".docx,.doc,.pdf,.txt";
const MAX_FILE_BYTES = 20 * 1024 * 1024;

const router = useRouter();
const store = useReviewStore();

const activeTab = ref<"text" | "file">("text");
type FullscreenLoader = ReturnType<typeof ElLoading.service>;
const fullscreenLoading = ref<FullscreenLoader | null>(null);

const textForm = reactive({
  text: "",
  withHumanReview: true
});

const fileForm = reactive<{
  file: File | null;
  fileName: string;
  withHumanReview: boolean;
}>({
  file: null,
  fileName: "",
  withHumanReview: true
});

watch(
  () => store.isBusy,
  (busy) => {
    if (busy && !fullscreenLoading.value) {
      fullscreenLoading.value = ElLoading.service({
        lock: true,
        text: "合同审查处理中，请稍候...",
        background: "rgba(15, 23, 42, 0.35)"
      });
      return;
    }

    if (!busy && fullscreenLoading.value) {
      fullscreenLoading.value.close();
      fullscreenLoading.value = null;
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  if (fullscreenLoading.value) {
    fullscreenLoading.value.close();
    fullscreenLoading.value = null;
  }
});

const beforeFileUpload: UploadProps["beforeUpload"] = (rawFile: UploadRawFile) => {
  const lowerName = rawFile.name.toLowerCase();
  const validType = 
    lowerName.endsWith(".pdf") || 
    lowerName.endsWith(".docx") || 
    lowerName.endsWith(".doc") || 
    lowerName.endsWith(".txt");
  if (!validType) {
    ElMessage.error("仅支持上传 .pdf, .docx, .doc, .txt 文件");
    return false;
  }

  if (rawFile.size > MAX_FILE_BYTES) {
    ElMessage.error("文件大小不能超过 20MB");
    return false;
  }

  return false;
};

const handleFileChange: UploadProps["onChange"] = (uploadFile: UploadFile) => {
  const raw = uploadFile.raw as File | undefined;
  if (!raw) {
    return;
  }

  const lowerName = raw.name.toLowerCase();
  const validType = 
    lowerName.endsWith(".pdf") || 
    lowerName.endsWith(".docx") || 
    lowerName.endsWith(".doc") || 
    lowerName.endsWith(".txt");
  if (!validType) {
    ElMessage.error("仅支持上传 .pdf, .docx, .doc, .txt 文件");
    return;
  }

  fileForm.file = raw;
  fileForm.fileName = raw.name;
};

const handleFileRemove: UploadProps["onRemove"] = () => {
  fileForm.file = null;
  fileForm.fileName = "";
};

async function submitTextReview() {
  if (!textForm.text.trim()) {
    ElMessage.warning("请先输入合同文本");
    return;
  }

  try {
    const summary = await store.submitText(textForm.text, textForm.withHumanReview);
    ElMessage.success("提交成功，正在进入详情页");
    await router.push(`/detail/${summary.review_id}`);
  } catch (error) {
    ElMessage.error(getApiErrorMessage(error));
  }
}

async function submitFileReview() {
  if (!fileForm.file) {
    ElMessage.warning("请先上传合同文件");
    return;
  }

  try {
    const summary = await store.submitFile(fileForm.file, fileForm.withHumanReview);
    ElMessage.success("上传成功，正在进入详情页");
    await router.push(`/detail/${summary.review_id}`);
  } catch (error) {
    ElMessage.error(getApiErrorMessage(error));
  }
}
</script>

<style scoped>
.submission-tabs :deep(.el-tabs__content) {
  padding: 20px;
}
</style>



