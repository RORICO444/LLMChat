const axios = require('axios');

async function chatWithLLM(config, persona, chatHistory, memories = []) {
  // 构建系统提示
  const systemPrompt = `你是${persona.name}，${persona.description}。${persona.instructions || ''}`;
  
  // 构建消息数组
  const messages = [
    { role: 'system', content: systemPrompt }
  ];
  
  // 添加最近的记忆作为上下文
  if (memories.length > 0) {
    const memoryPrompt = `以下是最近的聊天记忆，作为参考：\n\n${memories.map(memory => `记忆 ${memory.timestamp}: ${memory.summary}`).join('\n\n')}`;
    messages.push({ role: 'system', content: memoryPrompt });
  }
  
  // 添加当前聊天历史
  messages.push(...chatHistory);
  
  try {
    // 发送请求到LLM API
    const response = await axios.post(
      config.apiUrl,
      {
        model: config.model,
        messages: messages,
        temperature: config.temperature,
        max_tokens: config.maxTokens
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        }
      }
    );
    
    // 提取回复内容
    const reply = response.data.choices[0].message.content;
    return reply;
  } catch (error) {
    if (error.response) {
      // API返回错误
      const errorMessage = error.response.data?.error?.message || '未知错误';
      throw new Error(`API错误: ${error.response.status} - ${errorMessage}`);
    } else if (error.request) {
      // 请求发送失败
      throw new Error('无法连接到API，请检查网络连接');
    } else {
      // 其他错误
      throw new Error(`请求失败: ${error.message}`);
    }
  }
}

module.exports = {
  chatWithLLM
};