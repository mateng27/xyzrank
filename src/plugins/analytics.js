// Google Analytics 插件
export default {
  install: (app, { router, id }) => {
    if (!id) {
      console.warn('Google Analytics ID 未提供，跟踪功能将不会启用');
      return;
    }

    // 确保 gtag 函数存在
    if (window.gtag) {
      // 初始化时发送一次页面浏览事件
      window.gtag('config', id, {
        page_path: router.currentRoute.value.fullPath
      });

      // 监听路由变化，发送页面浏览事件
      router.afterEach((to) => {
        window.gtag('config', id, {
          page_path: to.fullPath
        });
      });
    }
  }
};
