// Safe bridge between the app windows and the desktop shell. No Node access in the pages.
const { contextBridge, ipcRenderer } = require("electron");

const on = (channel, cb) => {
  const fn = (_e, data) => cb(data);
  ipcRenderer.on(channel, fn);
  return () => ipcRenderer.removeListener(channel, fn);
};

contextBridge.exposeInMainWorld("desk", {
  isDesktop: true,
  platform: process.platform,
  // main window
  startFocus: () => ipcRenderer.send("focus:start"),
  endFocus: () => ipcRenderer.send("focus:end"),
  showMain: () => ipcRenderer.send("main:show"),
  showOverlay: () => ipcRenderer.send("overlay:show"),
  pushState: s => ipcRenderer.send("state", s),
  onOverlayAction: cb => on("overlay-action", cb),
  onActivity: cb => on("activity", cb),
  onAW: cb => on("aw", cb),
  setAW: on_ => ipcRenderer.send("aw:set", on_),
  setPetOutside: on_ => ipcRenderer.send("pet:outside", on_),
  setMonitor: on_ => ipcRenderer.send("monitor:set", on_),
  planAI: req => ipcRenderer.invoke("plan:ai", req),
  keyStatus: () => ipcRenderer.invoke("key:status"),
  setKey: k => ipcRenderer.invoke("key:set", k),
  clearKey: () => ipcRenderer.invoke("key:clear"),
  // overlay window
  onState: cb => on("state", cb),
  onMode: cb => on("overlay-mode", cb),
  onCameraOff: cb => on("camera-off", cb),
  action: (act, v) => ipcRenderer.send("overlay:action", { act, v }),
  setOverlayMode: m => ipcRenderer.send("overlay:mode", m),
  fitHeight: h => ipcRenderer.send("overlay:fit", h),
  resizeOverlay: w => ipcRenderer.send("overlay:width", w),
  calibrateMode: on => ipcRenderer.send("overlay:calibrate", !!on)
});
