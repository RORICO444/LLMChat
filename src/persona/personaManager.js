const fs = require('fs');
const path = require('path');

function loadPersona() {
  // 人设文件路径
  const personaPath = path.join(__dirname, '..', '..', 'persona.json');
  
  let persona;
  
  // 尝试读取人设文件
  if (fs.existsSync(personaPath)) {
    try {
      const personaContent = fs.readFileSync(personaPath, 'utf8');
      persona = JSON.parse(personaContent);
    } catch (error) {
      throw new Error(`人设文件解析失败: ${error.message}`);
    }
  } else {
    // 如果人设文件不存在，使用默认值
    persona = {
      name: '助手',
      description: '一个乐于助人的AI助手',
      personality: '友好、专业、耐心',
      instructions: '你是一个乐于助人的AI助手，需要以友好的语气回答用户的问题，提供专业且准确的信息。'
    };
    
    // 创建默认人设文件
    try {
      fs.writeFileSync(personaPath, JSON.stringify(persona, null, 2), 'utf8');
      console.log('已创建默认人设文件: persona.json');
    } catch (error) {
      console.warn('无法创建人设文件:', error.message);
    }
  }
  
  // 验证必要的人设信息
  if (!persona.name || !persona.description) {
    throw new Error('人设文件缺少必要信息，请确保包含name和description字段');
  }
  
  return persona;
}

module.exports = {
  loadPersona
};