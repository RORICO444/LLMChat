const { chatWithLLM } = require('../utils/llmClient');

// 总结聊天历史
async function summarizeChatHistory(config, persona, chatHistory) {
  // 构建总结提示
  const summaryPrompt = `请总结以下聊天内容，提取关键信息和主题，生成一个简洁的摘要：\n\n${chatHistory.map(msg => `${msg.role === 'user' ? '用户' : persona.name}: ${msg.content}`).join('\n')}`;
  
  // 构建消息数组
  const messages = [
    { role: 'system', content: `你是一个专业的内容总结助手，需要对聊天内容进行简洁明了的总结，提取关键信息和主题。` },
    { role: 'user', content: summaryPrompt }
  ];
  
  try {
    // 发送请求到LLM API
    const response = await chatWithLLM({
      ...config,
      maxTokens: 500 // 限制总结长度
    }, persona, messages);
    
    return response;
  } catch (error) {
    console.error('总结聊天历史失败:', error.message);
    // 如果总结失败，返回一个简单的总结
    return `聊天包含 ${chatHistory.length} 条消息，涉及多个话题。`;
  }
}

module.exports = {
  summarizeChatHistory
};