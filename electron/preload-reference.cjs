const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('referenceView', {
  state: () => ipcRenderer.invoke('reference:state'),
  search: (provider, query) => ipcRenderer.invoke('reference:query', provider, query),
  back: () => ipcRenderer.invoke('reference:back'),
  selection: () => ipcRenderer.invoke('reference:selection'),
  take: values => ipcRenderer.invoke('reference:take', values),
  onState: callback => { const handler = (_event, value) => callback(value); ipcRenderer.on('reference:state', handler); return () => ipcRenderer.removeListener('reference:state', handler); }
});
