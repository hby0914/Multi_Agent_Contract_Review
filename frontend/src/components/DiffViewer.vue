<template>
  <div class="diff-viewer font-mono text-sm leading-relaxed">
    <template v-for="(part, index) in diffs" :key="index">
      <span
        v-if="part.added"
        class="bg-green-100 text-green-700 underline decoration-green-500 decoration-2 font-bold px-0.5 rounded-sm"
        title="新增内容"
      >
        {{ part.value }}
      </span>
      <del
        v-else-if="part.removed"
        class="bg-red-50 text-red-500 line-through decoration-red-400 decoration-2 px-0.5 rounded-sm opacity-70"
        title="删除内容"
      >
        {{ part.value }}
      </del>
      <span v-else class="text-slate-600">
        {{ part.value }}
      </span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { computeTextDiff } from "@/utils/diff-utils";

interface Props {
  oldText: string;
  newText: string;
}

const props = defineProps<Props>();

const diffs = computed(() => computeTextDiff(props.oldText, props.newText));
</script>

<style scoped>
.diff-viewer {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
