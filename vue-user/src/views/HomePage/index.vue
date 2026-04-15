<template>
  <div>
    <!--头部-->
    <div class="header-container">
      <div class="header">
        <div class="header-left">
          <img src="@/assets/logo/logo.png" alt="">
          <div class="titles" @click="router.push('/index/home')">食堂点餐管理系统</div>
        </div>
        <div class="header-center">
          <div class="front-header-nav">
            <el-menu :default-active="route.path" mode="horizontal" :router="true">
              <el-menu-item index="/index/home">
                <el-icon>
                  <HomeFilled/>
                </el-icon>
                首页
              </el-menu-item>
              <el-menu-item index="/index/menu">
                <el-icon>
                  <dish-dot/>
                </el-icon>
                菜单
              </el-menu-item>
              <el-menu-item index="/index/collect">
                <el-icon>
                  <StarFilled/>
                </el-icon>
                我的收藏
              </el-menu-item>
              <el-menu-item index="/index/cart">
                <el-icon>
                  <ShoppingCartFull/>
                </el-icon>
                购物车
              </el-menu-item>
              <el-menu-item index="/index/orders">
                <el-icon>
                  <Document/>
                </el-icon>
                我的订单
              </el-menu-item>
              <el-menu-item index="/index/recharge">
                <el-icon>
                  <Collection/>
                </el-icon>
                饭卡充值
              </el-menu-item>
              <el-menu-item index="/index/nutrition">
                <el-icon>
                  <Apple/>
                </el-icon>
                营养建议
              </el-menu-item>
              <el-menu-item index="/index/feedback">
                <el-icon>
                  <Lightning/>
                </el-icon>
                意见反馈
              </el-menu-item>
              <el-menu-item index="/index/profile">
                <el-icon>
                  <UserFilled/>
                </el-icon>
                个人中心
              </el-menu-item>
            </el-menu>
          </div>
        </div>
        <div class="header-right">
          <div v-if="!nickName" class="auth-buttons">
            <el-button @click="router.push('/login')">登录</el-button>
            <el-button @click="router.push('/register')">注册</el-button>
          </div>
          <div v-else class="user-info">
            <el-dropdown>
              <div class="header-dropdown">
                <img :src="avatar" alt="">
                <div class="user-name">
                  <span>{{ nickName }}</span><i class="el-icon-arrow-down"
                                                style="margin-left: 5px"></i>
                </div>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button type="text" style="text-decoration: none" @click.native="logout">
                      退出
                    </el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <div>
      <router-view/>
    </div>

    <!-- 全局客服按钮 -->
    <button class="customer-service-button" @click="toggleChatWindow">
      <el-icon :size="28">  <ChatDotRound />  </el-icon>
    </button>

    <!-- 全局AI对话窗口 -->
    <div v-if="showChatWindow" class="ai-chat-wrapper">
      <div class="chat-container">
        <div class="chat-history" ref="chatHistory">
          <!-- 欢迎消息 -->
          <div v-if="messages.length === 0" class="welcome-message">
            <div class="welcome-icon">👋</div>
            <h3>您好！我是智能客服，很高兴为您服务</h3>
          </div>
          <!-- 聊天消息 -->
          <div
              v-for="(message, index) in messages"
              :key="index"
              :class="['message', message.type]"
          >
            <div class="message-avatar">
<!--              &lt;!&ndash; 用户头像 &ndash;&gt;-->
<!--              <div v-if="message.type === 'user'" class="avatar user-avatar">👤</div>-->

                <!-- 用户头像 -->
                <img
                    v-if="message.type === 'user'"
                    :src="avatar"
                    alt="用户头像"
                    class="avatar user-avatar"
                />
              <!-- 客服头像 -->
              <div v-else class="avatar ai-avatar">🤖</div>
            </div>
            <div class="message-content-wrapper">
              <div class="message-content">
                <div class="message-text">{{ message.content }}</div>
                <!-- 当消息类型为AI且正在加载时，显示打字动画 -->
                <div
                    v-if="message.type === 'ai' && isLoading && index === messages.length - 1"
                    class="typing-indicator"
                >
                  <div class="typing-dot"></div>
                  <div class="typing-dot"></div>
                  <div class="typing-dot"></div>
                </div>
              </div>
              <div class="message-time">{{ message.time }}</div>
            </div>
          </div>
        </div>

        <div class="chat-input-container">
          <div class="input-wrapper">
            <el-input
                v-model="inputMessage"
                type="textarea"
                :rows="2"
                :maxrows="4"
                placeholder="请输入您的问题..."
                :disabled="isLoading"
                @keydown.enter.exact.prevent="sendMessage"
                class="custom-input"
            ></el-input>
            <div class="input-actions">
              <div class="char-count">{{ inputMessage.length }}/500</div>
              <el-button
                  type="primary"
                  @click="sendMessage"
                  :disabled="isLoading || !inputMessage.trim()"
                  class="send-button"
                  :class="{ loading: isLoading }"
              >
                <span v-if="!isLoading">发送</span>
                <div v-else class="loading-spinner"></div>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {ref, computed, onMounted, onBeforeUnmount, nextTick} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {getUser} from "@/api/system/user"
import useUserStore from "@/store/modules/user.js";
import {ElMessageBox, ElMessage} from "element-plus";
import {
  Apple, ChatDotRound,
  Collection,
  Dish,
  DishDot, Document,
  HomeFilled, Lightning,
  ShoppingCart,
  ShoppingCartFull,
  Star,
  StarFilled,
  UserFilled
} from "@element-plus/icons-vue";
import Menu from "@/views/HomePage/menu.vue";
// 导入客服相关API
import {streamDialogue} from "@/api/canteen/streamChat";

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

const nickName = ref(null)
const top = ref('')
const title = ref(route.query.title)

const avatar = computed(() => userStore.avatar)

onMounted(() => {
  getList()
})

const getList = () => {
  getUser(userStore.id).then(res => {
    nickName.value = res.data.nickName
  })
}

const logout = () => {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logOut().then(() => {
      location.href = '/index'
    })
  }).catch(() => {
  })
}

// ======================== AI客服相关逻辑 ========================
// AI对话相关变量
const showChatWindow = ref(false); // 控制对话窗口显示/隐藏
const chatHistory = ref(null);
const inputMessage = ref("");
const messages = ref([]);
const isLoading = ref(false);
const streamingText = ref("");
const isInitialGreetingShown = ref(false); // 标记是否显示过欢迎语
/** @type {import('vue').Ref<EventSource | null>} */
const eventSource = ref(null);
const memoryId = Date.now() % 1000000; // 生成一个简单的memoryId
// 切换聊天窗口显示/隐藏
const toggleChatWindow = () => {
  const wasClosed = !showChatWindow.value;
  showChatWindow.value = !showChatWindow.value;

  // 首次打开窗口时显示欢迎语
  if (wasClosed && showChatWindow.value && !isInitialGreetingShown.value) {
    messages.value.push({
      type: "ai",
      content: "你好，我是智能客服，很高兴为你服务。",
      time: new Date().toLocaleTimeString(),
    });
    isInitialGreetingShown.value = true;
  }

  // 核心修改：每次打开窗口，强制滚动到最新消息（底部）
  if (showChatWindow.value) {
    setTimeout(() => {
      forceScrollToBottom();
    }, 100);
  }
};

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return;

  // 添加用户消息到聊天记录
  const userMessage = {
    type: "user",
    content: inputMessage.value,
    time: new Date().toLocaleTimeString(),
  };
  messages.value.push(userMessage);

  // 清空输入框
  const messageToSend = inputMessage.value;
  inputMessage.value = "";

  // 滚动到底部
  setTimeout(() => {
    scrollToBottom();
  }, 0);

  try {
    isLoading.value = true;
    streamingText.value = "";

    // 添加一个空的AI消息占位
    const aiMessage = {
      type: "ai",
      content: "",
      time: new Date().toLocaleTimeString(),
    };
    messages.value.push(aiMessage);

    // 调用流式对话接口
    //const memoryId = Date.now() % 1000000; // 生成一个简单的memoryId

    // 使用封装好的API创建EventSource
    streamDialogue(memoryId, messageToSend).then((es) => {
      eventSource.value = es;

      // 处理流式响应
      eventSource.value.onmessage = (event) => {
        const chunk = event.data;
        streamingText.value += chunk;

        // 更新最后一条AI消息的内容
        const lastMessage = messages.value[messages.value.length - 1];
        if (lastMessage && lastMessage.type === "ai") {
          lastMessage.content = streamingText.value;
        }

        // 滚动到底部
        setTimeout(() => {
          scrollToBottom();
        }, 0);
      };

      eventSource.value.onerror = (error) => {
        console.error("SSE连接出错:", error);
        if (eventSource.value) {
          eventSource.value.close();
        }
        isLoading.value = false;

        // 完成后更新消息
        const lastMessage = messages.value[messages.value.length - 1];
        if (lastMessage && lastMessage.type === "ai") {
          lastMessage.content =
              streamingText.value || "抱歉，回复似乎出现了问题，请稍后重试。";
        }

        // 确保滚动到底部
        forceScrollToBottom();
        streamingText.value = "";
      };
    });
  } catch (error) {
    console.error("对话出错:", error);
    const errorMessage = {
      type: "ai",
      content: "抱歉，我在处理您的问题时遇到了错误，请稍后再试。",
      time: new Date().toLocaleTimeString(),
    };
    messages.value.push(errorMessage);
    isLoading.value = false;
    streamingText.value = "";
  }
};

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatHistory.value) {
      chatHistory.value.scrollTop = chatHistory.value.scrollHeight;
    }
  });
};

// 强制滚动到底部
const forceScrollToBottom = () => {
  if (chatHistory.value) {
    chatHistory.value.scrollTop = chatHistory.value.scrollHeight;
  }
};

// 组件卸载前关闭SSE连接
onBeforeUnmount(() => {
  if (eventSource.value) {
    eventSource.value.close();
  }
});
// ======================== AI客服相关逻辑结束 ========================
</script>

<style scoped>
.front-header-nav .el-menu-item {
  font-size: 16px;
  font-weight: 500;
}

.front-header-nav .el-menu--horizontal .el-menu-item:not(.is-disabled):hover {
  color: #409EFF;
  background-color: #ecf5ff;
}

.front-header-nav .el-menu--horizontal > .el-menu-item.is-active {
  color: #409EFF;
  border-bottom: 2px solid #409EFF;
}

.front-header-nav .el-menu-item .el-icon {
  margin-right: 5px;
  width: 1em;
  height: 1em;
  vertical-align: middle;
}

/* ======================== AI客服相关样式 ======================== */
/* 调整客服按钮样式 - 更大更醒目 */
.customer-service-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  /* 圆形按钮设计 */
  width: 64px;
  height: 64px;
  border-radius: 50%;
  cursor: pointer;
  z-index: 9998;
  /* 增加阴影和hover效果 */
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  /* 居中图标 */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.customer-service-button:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.6);
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.customer-service-button:active {
  transform: translateY(-2px) scale(1.02);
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
/* ======================== AI客服相关样式结束 ======================== */
</style>