<template>
  <div class="common-layout h-screen overflow-hidden bg-sky-50/50">
    <el-container class="h-full">
      <!-- 侧边栏 -->
      <el-aside 
        :width="isCollapse ? '64px' : '200px'" 
        class="flex flex-col border-r border-sky-100 bg-white transition-all duration-300 ease-in-out shadow-sm"
      >
        <div class="flex items-center h-16 px-4 border-b border-sky-50 overflow-hidden shrink-0">
          <div class="flex items-center gap-3">
            <div class="flex h-8 w-8 min-w-[32px] items-center justify-center rounded-lg bg-sky-600 font-bold text-white shadow-md">C</div>
            <h1 v-show="!isCollapse" class="text-base font-bold text-sky-900 tracking-tight whitespace-nowrap">合同审查系统</h1>
          </div>
        </div>

        <el-scrollbar class="flex-1">
          <el-menu
            router
            :collapse="isCollapse"
            :default-active="activeMenu"
            class="border-none bg-transparent py-4"
            text-color="#64748b"
            active-text-color="#0284c7"
          >
            <el-menu-item index="/upload">
              <el-icon><Upload /></el-icon>
              <template #title>新规审查</template>
            </el-menu-item>

            <el-menu-item index="/records">
              <el-icon><Document /></el-icon>
              <template #title>历史记录</template>
            </el-menu-item>

            <el-menu-item index="/human-audit">
              <el-icon><User /></el-icon>
              <template #title>人工复核</template>
            </el-menu-item>
          </el-menu>
        </el-scrollbar>

        <!-- 收起切换按钮 -->
        <div class="p-3 border-t border-sky-50 flex justify-center">
          <el-button 
            type="primary" 
            link 
            class="w-full !text-sky-400 hover:!text-sky-600" 
            @click="isCollapse = !isCollapse"
          >
            <el-icon :size="20">
              <Expand v-if="isCollapse" />
              <Fold v-else />
            </el-icon>
          </el-button>
        </div>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="p-0 relative bg-transparent">
        <el-scrollbar>
          <div class="p-6 max-w-6xl mx-auto">
            <router-view v-slot="{ Component }">
              <transition name="fade" mode="out-in">
                <keep-alive>
                  <component :is="Component" />
                </keep-alive>
              </transition>
            </router-view>
          </div>
        </el-scrollbar>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { Upload, Document, User, Expand, Fold } from "@element-plus/icons-vue";

const isCollapse = ref(false);
const route = useRoute();

const activeMenu = computed(() => {
  if (route.path.startsWith('/detail')) return '/records';
  if (route.path.startsWith('/audit')) return '/human-audit';
  return route.path;
});
</script>

<style>
/* 全局平滑过渡 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

/* 侧边栏菜单样式覆盖 */
.el-menu--collapse {
  width: 64px !important;
}

.el-menu-item {
  margin: 4px 8px !important;
  border-radius: 8px !important;
  height: 48px !important;
  line-height: 48px !important;
}

.el-menu-item.is-active {
  background-color: #f0f9ff !important; /* sky-50 */
  font-weight: 600;
}

.el-menu-item:hover {
  background-color: #f8fafc !important;
}

/* 隐藏侧边栏滚动条背景 */
.el-aside .el-scrollbar__wrap {
  overflow-x: hidden;
}

/* 修复折叠时文字闪烁 */
.el-menu--collapse .el-sub-menu__title span {
  display: none;
}
</style>
