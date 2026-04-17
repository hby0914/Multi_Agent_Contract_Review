import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/upload"
    },
    {
      path: "/upload",
      name: "upload",
      component: () => import("@/pages/SubmissionPage.vue")
    },
    {
      path: "/records",
      name: "records",
      component: () => import("@/pages/RecordsPage.vue")
    },
    {
      path: "/human-audit",
      name: "human-audit",
      component: () => import("@/pages/RecordsPage.vue"), // 暂时复用记录查询页
      props: { type: 'audit' }
    },
    {
      path: "/detail/:id",
      name: "detail",
      component: () => import("@/pages/DetailPage.vue"),
      props: true
    },
    {
      path: "/audit/:id",
      name: "audit",
      component: () => import("@/pages/AuditPage.vue"),
      props: true
    }
  ]
});

export default router;
