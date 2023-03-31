const setLocalStorage = (key, value) => {
  if (!key) return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

const getLocalStorage = (key, isParse = false) => {
  if (!key) return;
  let value = window.localStorage.getItem(key);
  return isParse ? JSON.parse(value) : value;
};

const removeLocalStorage = key => {
  window.localStorage.removeItem(key);
};

const clearLocalStorage = () => {
  window.localStorage.clear();
};

const setSessionStorage = (key, value) => {
  if (!key) return;
  window.sessionStorage.setItem(key, JSON.stringify(value));
};

const getSessionStorage = (key, isParse = false) => {
  if (!key) return;
  let value = window.sessionStorage.getItem(key);
  return isParse ? JSON.parse(value) : value;
};

const removeSessionStorage = key => {
  window.sessionStorage.removeItem(key);
};

const clearSessionStorage = () => {
  window.sessionStorage.clear();
};

// 小工具图标路径
const getToolIconUrl = (name, suffix = "png") => {
  if (name && name.indexOf("http") != -1) {
    return name;
  } else {
    return `https://genescloud.oss-cn-shanghai.aliyuncs.com/web/images/icons/${name}.${suffix}`;
  }
};

export {
  setLocalStorage,
  getLocalStorage,
  removeLocalStorage,
  clearLocalStorage,
  setSessionStorage,
  getSessionStorage,
  removeSessionStorage,
  clearSessionStorage,
  getToolIconUrl
};
