<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold text-slate-900">{{ title }}</h1>
      <p class="text-slate-500">{{ description }}</p>
    </div>

    <el-card shadow="never" class="rounded-xl border-slate-200">
      <div class="p-4 space-y-6">
        <div class="flex gap-3">
          <el-input
            v-model="reviewId"
            placeholder="请输入审查编号 (Review ID)"
            size="large"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" size="large" @click="handleSearch">
            查询详情
          </el-button>
        </div>

        <div class="pt-6 border-t border-slate-100">
          <h2 class="text-sm font-semibold text-slate-700 mb-4">使用说明</h2>
          <ul class="text-sm text-slate-500 space-y-2 list-disc pl-4">
            <li>输入在“新规审查”提交后获得的唯一标识码。</li>
            <li>系统将自动拉取最新的审查状态、风险等级及专家意见。</li>
            <li>如果审查还在处理中，进入详情页后将自动开启轮询。</li>
          </ul>
        </div>
      </div>
    </el-card>

    <!-- 演示用：最近查询 (Mock) -->
    <div class="space-y-3">
      <h2 class="text-sm font-semibold text-slate-700">最近查询提示</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <el-card 
          v-for="i in 2" 
          :key="i"
          shadow="hover" 
          class="cursor-pointer border-slate-100 hover:border-blue-200"
          @click="reviewId = `demo-id-00${i}`; handleSearch()"
        >
          <div class="flex justify-between items-center">
            <span class="text-xs text-slate-400 font-mono">demo-id-00{{i}}</span>
            <el-tag size="small" type="info">演示记录</el-tag>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";

const props = defineProps<{
  type?: 'audit' | 'record'
}>();

const router = useRouter();
const reviewId = ref("");

const title = computed(() => props.type === 'audit' ? "任务复核查询" : "历史记录详情");
const description = computed(() => 
  props.type === 'audit' 
    ? "输入需要人工复核的合同编号进行处理" 
    : "通过审查编号快速找回之前的审查报告"
);

function handleSearch() {
  if (!reviewId.value.trim()) {
    ElMessage.warning("请输入有效的审查编号");
    return;
  }
  
  const target = props.type === 'audit' ? `/audit/${reviewId.value}` : `/detail/${reviewId.value}`;
  router.push(target);
}
</script>
