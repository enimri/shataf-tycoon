// Shataf Tycoon — desktop wrapper (Electron).
// Runs the same game files as the website in its own window.
//   cd desktop && npm install && npm start      → play
//   npm run dist                                → build an installer in desktop/dist
const {app, BrowserWindow, Menu, shell} = require('electron');
const path = require('path');

function createWindow(){
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#0d1a33', title: 'Shataf Tycoon', autoHideMenuBar: true,
    icon: path.join(__dirname, 'game', 'icons', 'icon-512.png'),
    webPreferences: {contextIsolation: true, sandbox: true},
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
  // F11 fullscreen, F12 dev tools only in development
  win.webContents.on('before-input-event', (e, input) => {
    if(input.type !== 'keyDown') return;
    if(input.key === 'F11'){ win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if(input.key === 'F12' && !app.isPackaged) win.webContents.toggleDevTools();
  });
  // links to the outside world open in the normal browser
  win.webContents.setWindowOpenHandler(({url}) => { if(/^https?:/.test(url)) shell.openExternal(url); return {action: 'deny'}; });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
