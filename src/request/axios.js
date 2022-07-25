import axios from "axios";
import settle from "axios/lib/core/settle";
import { storageFn, storageDel } from "../utils/utils";
import { history } from "../App";

const querystring = require("querystring");
const REQUEST_TIMEOUT = 15000;
const REQUEST_HEADERS = {};
let baseURL = "";
let loginRedirect = "";
let bindRedirect = "";
if (process.env.NODE_ENV === "development") {
  // baseURL = "https://www.genescloud.cn:8888/api/v1/";
  baseURL = "https://develop.genescloud.cn/api/v1/";
  // baseURL = "https://www.genescloud.cn:9090/api/v1/";
  // baseURL = "http://47.103.176.40:9999/api/v1/";
  // loginRedirect = "http%3A%2F%2F192.168.2.59%3A3000%2Fdummy%2Fweb%2FwxLogin";
  // bindRedirect = "http%3A%2F%2F192.168.2.59%3A3000%2Fdummy%2Fweb%2Fwxbind";
  loginRedirect =
    "https%3A%2F%2Fwww.genescloud.cn%3A9090%2Fdummy%2Fweb%2FwxLogin";
  bindRedirect =
    "https%3A%2F%2Fwww.genescloud.cn%3A9090%2Fdummy%2Fweb%2Fwxbind";
} else if (process.env.NODE_ENV === "production") {
  baseURL = "/api/v1/";
  loginRedirect = "https%3A%2F%2Fwww.genescloud.cn%2Fdummy%2Fweb%2FwxLogin";
  bindRedirect = "https%3A%2F%2Fwww.genescloud.cn%2Fdummy%2Fweb%2Fwxbind";
}

const instance = axios.create({
  baseURL,
  // timeout: REQUEST_TIMEOUT,
  headers: REQUEST_HEADERS
});
const cacheMap = new Map();
const wrapperAdapter = adapter => config => {
  const cache = config.cache || false;
  if (cache && cacheMap.has(config.url)) {
    return new Promise((resolve, reject) => {
      settle(resolve, reject, cacheMap.get(config.url));
    });
  }
  return adapter(config);
};

// 请求拦截
instance.interceptors.request.use(
  config => {
    config.params = { ...config.params };
    config.headers["Authorization"] = storageFn("token")
      ? "Bearer " + storageFn("token")
      : "";
    if (
      config.headers["Content-Type"] === "application/x-www-form-urlencoded"
    ) {
      config.data = querystring.stringify(config.data);
    }
    config.adapter = wrapperAdapter(config.adapter); // 包装请求处理方法在请求之前查看缓存
    return config;
  },
  error => {
    Promise.reject(error);
  }
);

// 响应拦截
instance.interceptors.response.use(
  response => {
    if (response.config.cache) {
      const cacheKey = response.config.url; // 使用缓存 根据请求地址 忽略参数
      cacheMap.set(cacheKey, response);
    }
    if (
      response.config.url.indexOf("user/login/") !== -1 ||
      response.config.url.indexOf("user/mcode_login/") !== -1
    ) {
      storageFn("token", response.data.token);
      setTimeout(function () {
        history.push("/home");
      }, 500);
    }
    return response;
  },
  error => {
    // token失效
    if (error.response) {
      if (
        error.response.status === 401 &&
        error.response.config.url.indexOf("membership/achievement/") === -1
      ) {
        // 无效时清楚token
        storageDel("token");
        storageDel("tab");
        storageDel("plot");

        history.push({
          pathname: "/login"
        });
      } else if (error.response.status === 500) {
        // history.push({
        //   pathname: "/login"
        // });
      } else if (error.response.status === 404) {
        history.push({
          pathname: "/sportContainer"
        });
      }
      // 返回 response 里的错误信息
      return error.response;
    } else {
      // storageDel("token");
      // history.push({
      //   pathname: "/sportContainer"
      // });
    }
  }
);

export default {
  post(...options) {
    return instance.post(...options);
  },
  get(...options) {
    return instance.get(...options);
  },
  put(...options) {
    return instance.put(...options);
  },
  patch(...options) {
    return instance.patch(...options);
  },
  delete(...options) {
    return instance.delete(...options);
  },
  loginRedirect,
  bindRedirect
};
