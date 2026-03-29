const express = require('express');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./config/configManager');
const { loadPersona } = require('./persona/personaManager');
const { chatWithLLM } = require('./utils/llmClient');
const { saveMemory, loadRecentMemories, cleanOldMemories } = require('./memory/memoryManager');
const { summarizeChatHistory } = require('./memory/summaryManager');

// 创建Express应用
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/mobile', express.static(path.join(__dirname, '..', 'mobile')));

// 加载配置和人设
let config;
let persona;
let recentMemories;
let memoryThreshold; // 触发记忆总结的消息数量阈值

// 初始化
async function init() {
  try {
    // 加载配置
    config = loadConfig();
    console.log('配置加载成功');
    
    // 加载人设
    persona = loadPersona();
    console.log('人设加载成功');
    console.log('人设信息:', persona.name);
    
    // 加载最近的记忆
    recentMemories = loadRecentMemories(3);
    console.log(`已加载 ${recentMemories.length} 条最近记忆`);
    
    // 设置记忆阈值
    memoryThreshold = config.memoryThreshold || 10;
    console.log(`记忆总结阈值: ${memoryThreshold} 条消息`);
    
  } catch (error) {
    console.error('初始化失败:', error.message);
    process.exit(1);
  }
}

// API路由

// 获取人设信息
app.get('/api/persona', (req, res) => {
  res.json(persona);
});

// 获取最近记忆
app.get('/api/memories', (req, res) => {
  const memories = loadRecentMemories(3);
  res.json(memories);
});

// 聊天接口
app.post('/api/chat', async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: '消息不能为空' });
    }
    
    // 构建聊天历史
    const history = chatHistory || [];
    
    // 检查是否是强制总结指令
    if (message.trim() === '!总结' || message.trim() === '/总结') {
      // 强制总结上下文
      console.log('收到强制总结指令，正在总结...');
      const summary = await summarizeChatHistory(config, persona, history);
      saveMemory(summary, history);
      // 重新加载最近的记忆
      recentMemories = loadRecentMemories(3);
      // 清理旧记忆
      cleanOldMemories(10);
      console.log('记忆已更新');
      
      const response = `已总结上下文并保存为记忆。\n\n摘要：${summary}`;
      res.json({ response, memoryUpdated: true });
      return;
    }
    
    // 添加用户消息到聊天历史
    history.push({ role: 'user', content: message });
    
    // 调用LLM
    const response = await chatWithLLM(config, persona, history, recentMemories);
    
    // 添加回复到聊天历史
    history.push({ role: 'assistant', content: response });
    
    // 检查是否需要总结记忆
    let memoryUpdated = false;
    if (history.length >= memoryThreshold) {
      console.log('聊天内容已达到阈值，正在总结...');
      const summary = await summarizeChatHistory(config, persona, history);
      saveMemory(summary, history);
      // 重新加载最近的记忆
      recentMemories = loadRecentMemories(3);
      // 清理旧记忆
      cleanOldMemories(10);
      console.log('记忆已更新');
      memoryUpdated = true;
    }
    
    res.json({ response, memoryUpdated });
    
  } catch (error) {
    console.error('聊天失败:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 根路径重定向到index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// 启动服务器
async function startServer() {
  await init();
  
  app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
}

// 启动服务器
startServer();