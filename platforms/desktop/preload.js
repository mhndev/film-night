'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('filmNightDesktop',{send:message=>ipcRenderer.invoke('film-night',message)});
