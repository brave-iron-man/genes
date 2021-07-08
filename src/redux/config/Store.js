import { createStore, combineReducers, applyMiddleware } from "redux";
import reducer from "../reducers/Index";
import thunk from "redux-thunk";
import { createLogger } from "redux-logger";

const logger = createLogger({
  // ...options
});
let preloadedState = {};
if (sessionStorage.getItem("template_store")) {
  preloadedState = JSON.parse(sessionStorage.getItem("template_store"));
}
let store;

// 创建一个 Redux store 来以存放应用中所有的 state，应用中应有且仅有一个 store。
if (process.env.NODE_ENV === "development") {
  store = createStore(
    combineReducers(reducer),
    preloadedState,
    // applyMiddleware(logger, thunk)
    applyMiddleware(thunk)
  );
} else {
  store = createStore(
    combineReducers(reducer),
    preloadedState,
    applyMiddleware(thunk)
  );
}

export default store;
