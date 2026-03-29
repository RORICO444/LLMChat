const { app, BrowserWindow } = require('electron');
const path = require('path');
const http = require('http');
const expressApp = require('../src/index');

let mainWindow;
let server;

function createWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // 启动本地服务器
  const PORT = process.env.PORT || 3000;
  server = http.createServer(expressApp);
  server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    // 加载本地服务器地址
    mainWindow.loadURL(`http://localhost:${PORT}`);
  });

  // 打开开发者工具
  // mainWindow.webContents.openDevTools();

  // 窗口关闭时的处理
  mainWindow.on('closed', () => {
    // 关闭服务器
    if (server) {
      server.close();
    }
    mainWindow = null;
  });
}

// 应用准备就绪时创建窗口
app.on('ready', createWindow);

// 所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (server) {
    server.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 激活应用时创建窗口
app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});