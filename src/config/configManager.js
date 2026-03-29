const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

function loadConfig() {
  // 配置文件路径
  const configPath = path.join(__dirname, '..', '..', 'config.json');
  
  let config;
  
  // 尝试读取配置文件
  if (fs.existsSync(configPath)) {
    try {
      const configContent = fs.readFileSync(configPath, 'utf8');
      config = JSON.parse(configContent);
    } catch (error) {
      throw new Error(`配置文件解析失败: ${error.message}`);
    }
  } else {
    // 如果配置文件不存在，使用环境变量或默认值
    config = {
      apiKey: process.env.API_KEY || '',
      apiUrl: process.env.API_URL || 'https://api.openai.com/v1/chat/completions',
      model: process.env.MODEL || 'gpt-3.5-turbo',
      temperature: parseFloat(process.env.TEMPERATURE) || 0.7,
      maxTokens: parseInt(process.env.MAX_TOKENS) || 1000,
      memoryThreshold: parseInt(process.env.MEMORY_THRESHOLD) || 10
    };
    
    // 创建默认配置文件
    try {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
      console.log('已创建默认配置文件: config.json');
    } catch (error) {
      console.warn('无法创建配置文件:', error.message);
    }
  }
  
  // 验证必要的配置
  if (!config.apiKey) {
    throw new Error('API Key 未配置，请在 config.json 中设置或设置环境变量 API_KEY');
  }
  
  return config;
}

module.exports = {
  loadConfig
};