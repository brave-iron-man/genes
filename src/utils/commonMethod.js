const setLocalStorage = (key, value) => {
  if (!key) return;
  value = typeof value === "object" ? JSON.stringify(value) : value;
  window.localStorage.setItem(key, value);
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
  value = typeof value === "object" ? JSON.stringify(value) : value;
  window.sessionStorage.setItem(key, value);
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

const getUrlParam = key => {
  let url = decodeURI(window.location.href),
    arr = url.split("?");
  if (arr.length > 1) {
    let paramArr = arr[1].split("&");
    for (let i = 0; i < paramArr.length; i++) {
      let param = paramArr[i];
      if (param.split("=")[0] == key) {
        return param.split("=")[1];
      }
    }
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
  getUrlParam
};
