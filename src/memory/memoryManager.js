const fs = require('fs');
const path = require('path');

// 记忆文件存储目录
const memoryDir = path.join(__dirname, '..', '..', 'memories');

// 确保记忆目录存在
function ensureMemoryDir() {
  if (!fs.existsSync(memoryDir)) {
    fs.mkdirSync(memoryDir, { recursive: true });
  }
}

// 保存记忆到文件
function saveMemory(summary, chatHistory) {
  ensureMemoryDir();
  
  // 生成唯一文件名，使用时间戳
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `memory-${timestamp}.json`;
  const filePath = path.join(memoryDir, filename);
  
  // 构建记忆对象
  const memory = {
    timestamp: new Date().toISOString(),
    summary: summary,
    chatHistory: chatHistory
  };
  
  // 写入文件
  try {
    fs.writeFileSync(filePath, JSON.stringify(memory, null, 2), 'utf8');
    console.log(`记忆已保存: ${filename}`);
    return filename;
  } catch (error) {
    console.error('保存记忆失败:', error.message);
    return null;
  }
}

// 读取最近的记忆文件
function loadRecentMemories(count = 3) {
  ensureMemoryDir();
  
  // 读取目录中的所有记忆文件
  let files;
  try {
    files = fs.readdirSync(memoryDir).filter(file => file.endsWith('.json'));
  } catch (error) {
    console.error('读取记忆目录失败:', error.message);
    return [];
  }
  
  // 按时间戳排序，最新的在前
  files.sort((a, b) => {
    const timestampA = a.match(/memory-(.*)\.json/)[1];
    const timestampB = b.match(/memory-(.*)\.json/)[1];
    return timestampB.localeCompare(timestampA);
  });
  
  // 读取最近的几个记忆文件
  const recentFiles = files.slice(0, count);
  const memories = [];
  
  for (const file of recentFiles) {
    try {
      const filePath = path.join(memoryDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const memory = JSON.parse(content);
      memories.push(memory);
    } catch (error) {
      console.error(`读取记忆文件 ${file} 失败:`, error.message);
    }
  }
  
  return memories;
}

// 清理旧记忆文件（可选）
function cleanOldMemories(keepCount = 10) {
  ensureMemoryDir();
  
  // 读取目录中的所有记忆文件
  let files;
  try {
    files = fs.readdirSync(memoryDir).filter(file => file.endsWith('.json'));
  } catch (error) {
    console.error('读取记忆目录失败:', error.message);
    return;
  }
  
  // 按时间戳排序，最新的在前
  files.sort((a, b) => {
    const timestampA = a.match(/memory-(.*)\.json/)[1];
    const timestampB = b.match(/memory-(.*)\.json/)[1];
    return timestampB.localeCompare(timestampA);
  });
  
  // 删除超过保留数量的旧文件
  if (files.length > keepCount) {
    const filesToDelete = files.slice(keepCount);
    for (const file of filesToDelete) {
      try {
        const filePath = path.join(memoryDir, file);
        fs.unlinkSync(filePath);
        console.log(`已删除旧记忆: ${file}`);
      } catch (error) {
        console.error(`删除记忆文件 ${file} 失败:`, error.message);
      }
    }
  }
}

module.exports = {
  saveMemory,
  loadRecentMemories,
  cleanOldMemories
};