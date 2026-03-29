// 聊天消息容器
const chatMessages = document.getElementById('chat-messages');
// 消息输入框
const messageInput = document.getElementById('message-input');
// 发送按钮
const sendButton = document.getElementById('send-button');
// 人设信息
const personaInfo = document.getElementById('persona-info');
// 记忆列表
const memoriesList = document.getElementById('memories-list');
// 连接状态提示
let connectionStatusElement = null;

// 聊天历史
let chatHistory = [];

// 加载人设信息
async function loadPersona() {
    try {
        const response = await fetch('/api/persona');
        const data = await response.json();
        personaInfo.textContent = `${data.name} - ${data.description}`;
    } catch (error) {
        console.error('加载人设失败:', error);
    }
}

// 加载最近记忆
async function loadMemories() {
    try {
        const response = await fetch('/api/memories');
        const memories = await response.json();
        
        memoriesList.innerHTML = '';
        memories.forEach(memory => {
            const memoryItem = document.createElement('div');
            memoryItem.className = 'memory-item';
            
            const memoryTime = document.createElement('div');
            memoryTime.className = 'memory-time';
            memoryTime.textContent = new Date(memory.timestamp).toLocaleString();
            
            const memorySummary = document.createElement('div');
            memorySummary.className = 'memory-summary';
            memorySummary.textContent = memory.summary;
            
            memoryItem.appendChild(memoryTime);
            memoryItem.appendChild(memorySummary);
            memoriesList.appendChild(memoryItem);
        });
    } catch (error) {
        console.error('加载记忆失败:', error);
    }
}

// 发送消息
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    // 检查连接状态
    const isConnected = await checkConnection();
    if (!isConnected) {
        // 显示连接错误消息
        const errorMessage = {
            role: 'assistant',
            content: '无法连接到服务器，请检查网络连接或服务器状态。',
            timestamp: new Date().toISOString()
        };
        displayMessage(errorMessage, 'assistant-message');
        return;
    }
    
    // 清空输入框
    messageInput.value = '';
    
    // 添加用户消息到聊天历史
    const userMessage = {
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
    };
    chatHistory.push(userMessage);
    
    // 显示用户消息
    displayMessage(userMessage, 'user-message');
    
    // 显示加载动画
    const loadingElement = displayLoading();
    
    try {
        // 发送消息到后端
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message, chatHistory })
        });
        
        if (!response.ok) {
            throw new Error('请求失败');
        }
        
        const data = await response.json();
        
        // 移除加载动画
        if (loadingElement) {
            loadingElement.remove();
        }
        
        // 添加助手消息到聊天历史
        const assistantMessage = {
            role: 'assistant',
            content: data.response,
            timestamp: new Date().toISOString()
        };
        chatHistory.push(assistantMessage);
        
        // 显示助手消息
        displayMessage(assistantMessage, 'assistant-message');
        
        // 检查是否需要重新加载记忆
        if (data.memoryUpdated) {
            await loadMemories();
        }
        
    } catch (error) {
        console.error('发送消息失败:', error);
        
        // 移除加载动画
        if (loadingElement) {
            loadingElement.remove();
        }
        
        // 显示错误消息
        const errorMessage = {
            role: 'assistant',
            content: '抱歉，发生了错误，请稍后再试。',
            timestamp: new Date().toISOString()
        };
        displayMessage(errorMessage, 'assistant-message');
        
        // 显示连接状态
        displayConnectionStatus('disconnected', '无法连接到服务器');
    }
}

// 显示消息
function displayMessage(message, className) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${className}`;
    
    const contentElement = document.createElement('div');
    contentElement.className = 'message-content';
    contentElement.textContent = message.content;
    
    const timeElement = document.createElement('div');
    timeElement.className = 'message-time';
    timeElement.textContent = new Date(message.timestamp).toLocaleTimeString();
    
    messageElement.appendChild(contentElement);
    messageElement.appendChild(timeElement);
    chatMessages.appendChild(messageElement);
    
    // 滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 显示连接状态提示
function displayConnectionStatus(status, message) {
    // 移除旧的状态提示
    if (connectionStatusElement) {
        connectionStatusElement.remove();
    }
    
    // 创建新的状态提示
    connectionStatusElement = document.createElement('div');
    connectionStatusElement.className = `connection-status ${status}`;
    connectionStatusElement.textContent = message;
    
    // 添加到聊天消息容器顶部
    chatMessages.insertBefore(connectionStatusElement, chatMessages.firstChild);
    
    // 滚动到底部
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 检查连接状态
async function checkConnection() {
    try {
        const response = await fetch('/api/persona');
        if (response.ok) {
            displayConnectionStatus('connected', '已连接到服务器');
            return true;
        } else {
            displayConnectionStatus('disconnected', '无法连接到服务器');
            return false;
        }
    } catch (error) {
        displayConnectionStatus('disconnected', '无法连接到服务器');
        return false;
    }
}

// 显示加载动画
function displayLoading() {
    const loadingElement = document.createElement('div');
    loadingElement.className = 'message assistant-message loading';
    
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'loading-dot';
        loadingElement.appendChild(dot);
    }
    
    chatMessages.appendChild(loadingElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return loadingElement;
}

// 发送按钮点击事件
sendButton.addEventListener('click', sendMessage);

// 输入框回车事件
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// 初始化
async function init() {
    // 检查连接状态
    const isConnected = await checkConnection();
    
    if (isConnected) {
        try {
            await loadPersona();
            await loadMemories();
            
            // 显示欢迎消息
            const welcomeMessage = {
                role: 'assistant',
                content: `你好！我是${personaInfo.textContent.split(' - ')[0]}，很高兴为你服务。`,
                timestamp: new Date().toISOString()
            };
            displayMessage(welcomeMessage, 'assistant-message');
        } catch (error) {
            console.error('初始化失败:', error);
            displayConnectionStatus('disconnected', '初始化失败，请检查服务器状态');
        }
    } else {
        // 显示连接错误消息
        const errorMessage = {
            role: 'assistant',
            content: '无法连接到服务器，请检查网络连接或服务器状态。',
            timestamp: new Date().toISOString()
        };
        displayMessage(errorMessage, 'assistant-message');
    }
}

// 启动初始化
init();