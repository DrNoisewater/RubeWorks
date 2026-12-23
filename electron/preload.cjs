// The only things the game can ask the app for.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('rubeApp', {
  update: () => ipcRenderer.invoke('update:get'), check: () => ipcRenderer.invoke('update:check'), install: () => ipcRenderer.invoke('update:install'),
  onUpdate: f => { ipcRenderer.on('update:state', (e, s) => f(s)); },
});
