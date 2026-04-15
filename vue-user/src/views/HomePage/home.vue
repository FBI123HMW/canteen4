<template>
  <div class="home-page">
    <!-- 轮播图 -->
    <div class="recommend-section">
      <el-carousel height="500px" indicator-position="outside">
        <el-carousel-item v-for="banner in bannerList" :key="banner.bannerId">
          <div class="carousel-item">
            <img :src="baseUrl + banner.image" alt="" />
            <div class="carousel-info">
              <h3>{{ banner.name }}</h3>
              <p>{{ banner.description }}</p>
              <div class="price">¥{{ banner.price }}</div>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 菜品分类 -->
    <div class="categoryList-section">
      <el-row :gutter="20">
        <el-col :span="4" v-for="category in categoryList" :key="category.categoryId">
          <div class="category-card" @click="goToCategory(category.categoryId)">
            <img :src="baseUrl + category.image" alt="" />
            <p>{{ category.name }}</p>
          </div>
        </el-col>
      </el-row>
    </div>




  </div>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount, onMounted } from "vue";
import { listBanner } from "@/api/canteen/banner.js";
import { listCategory } from "@/api/canteen/category.js";
import { useRouter } from "vue-router";
import { addCart } from "@/api/canteen/cart.js";
import { ElMessage } from "element-plus";


// 路由实例
const router = useRouter();

// 原有基础变量
const baseUrl = import.meta.env.VITE_APP_BASE_API;
const bannerList = ref([]);
const categoryList = ref([]);



// 跳转到指定分类查询
const goToCategory = (categoryId) => {
  router.push(`/index/menu?categoryId=${categoryId}`);
};



// 页面挂载时加载数据
onMounted(() => {
  listBanner().then((res) => {
    bannerList.value = res.rows;
  });

  listCategory().then((res) => {
    categoryList.value = res.rows;
  });
});
</script>

<style scoped>
/* 原有样式保留 */
.home-page {
  max-width: 1300px;
  margin: 0 auto;
  padding: 20px;
}

.recommend-section {
  margin-bottom: 30px;
}

.carousel-item {
  position: relative;
  height: 500px;
  border-radius: 10px;
  overflow: hidden;
}

.carousel-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 20px;
}

.carousel-info h3 {
  font-size: 24px;
  margin-bottom: 10px;
}

.carousel-info p {
  font-size: 16px;
  margin-bottom: 10px;
}

.price {
  font-size: 20px;
  font-weight: bold;
  color: #ffd700;
}

.categoryList-section {
  margin-bottom: 30px;
}

.category-card {
  background: white;
  border-radius: 10px;
  padding: 15px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.category-card img {
  width: 100%;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 10px;
}

.category-card p {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.business-hours h3 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.announcements h3 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.business-hours ul {
  list-style: none;
  padding: 0;
}

.announcements ul {
  list-style: none;
  padding: 0;
}

.business-hours ul li {
  padding: 8px 0;
  display: flex;
  justify-content: space-between;
}

.announcements ul li {
  padding: 8px 0;
  display: flex;
  justify-content: space-between;
  cursor: pointer;
}

.announcements ul li:hover {
  background-color: #f5f7fa;
}

/* 调整客服按钮样式 - 更大更醒目 */
.customer-service-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background-color: #ff9800;
  color: white;
  border: none;
  /* 增大按钮尺寸 */
  padding: 18px 32px;
  font-size: 18px;
  border-radius: 10px;
  cursor: pointer;
  z-index: 9998;
  /* 增加阴影和hover效果 */
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
  transition: all 0.3s ease;
}

.customer-service-button:hover {
  background-color: #fb8c00;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(255, 152, 0, 0.4);
}

/* 调整AI对话窗口样式 - 横向大窗口、居中显示 */
.ai-chat-wrapper {
  position: fixed;
  /* 居中定位 */
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 9999;
  /* 横向大尺寸：宽度占屏幕90%（最大1200px），高度80vh */
  width: 90%;
  max-width: 1200px;
  height: 80vh;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
  sans-serif;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.chat-history {
  flex: 1;
  overflow-y: auto;
  padding: 30px;
  border-radius: 16px 16px 0 0;
  background-color: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  margin-bottom: 0;
  scroll-behavior: smooth;
  /* 适配横向窗口的高度 */
  max-height: calc(100% - 140px);
}

.welcome-message {
  text-align: center;
  padding: 60px 20px;
  color: #495057;
}

.welcome-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.welcome-message h3 {
  margin: 0 0 16px;
  font-size: 26px;
  font-weight: 600;
}

.welcome-message p {
  margin: 0 0 30px;
  font-size: 18px;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
}

.message {
  display: flex;
  margin-bottom: 24px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  margin: 0 16px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-avatar {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.ai-avatar {
  background: linear-gradient(135deg, #9b59b6, #8e44ad);
  color: white;
}

/* 横向窗口下消息宽度调整（从70%提升到80%） */
.message-content-wrapper {
  max-width: 80%;
}

.message-content {
  padding: 16px 22px;
  border-radius: 20px;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-size: 16px;
}

.message.user .message-content {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  border-bottom-right-radius: 6px;
}

.message.ai .message-content {
  background: #f8f9fa;
  color: #495057;
  border-bottom-left-radius: 6px;
  border: 1px solid #eef0f5;
}

.message-text {
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.message-time {
  font-size: 14px;
  color: #adb5bd;
  margin-top: 8px;
  padding: 0 6px;
}

.typing-indicator {
  display: flex;
  align-items: center;
  margin-top: 8px;
}

.typing-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #adb5bd;
  margin: 0 3px;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-dot:nth-child(1) {
  animation-delay: -0.32s;
}

.typing-dot:nth-child(2) {
  animation-delay: -0.16s;
}

.chat-input-container {
  background: white;
  border-radius: 0 0 16px 16px;
  padding: 24px 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.input-wrapper {
  position: relative;
  max-width: 100%;
}

.custom-input :deep(.el-textarea__inner) {
  border-radius: 14px;
  border: 1px solid #eef0f5;
  padding: 18px 20px;
  font-size: 16px;
  resize: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  /* 横向窗口下输入框宽度自适应 */
  width: 100%;
}

.custom-input :deep(.el-textarea__inner:focus) {
  border-color: #3498db;
  box-shadow: 0 2px 12px rgba(52, 152, 219, 0.2);
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
}

.char-count {
  font-size: 14px;
  color: #adb5bd;
}

.send-button {
  border-radius: 14px;
  padding: 12px 32px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
  border: none;
}

.send-button:hover:not(.is-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
}

.send-button.loading {
  background-color: #bdc3c7;
  pointer-events: none;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes typing {
  0%,
  100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>