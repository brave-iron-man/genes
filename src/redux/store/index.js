import { createStore, combineReducers, applyMiddleware } from "redux";
// import { createLogger } from "redux-logger";
import thunk from "redux-thunk";
import reducer from "@/redux/reducers";
import { getSessionStorage } from "@util/commonMethod";

// const logger = createLogger({});
let preloadedState = getSessionStorage("template_store", true) || {};

// 创建一个 Redux store 来以存放应用中所有的 state，应用中应有且仅有一个 store。
// let middleware =
//   process.env.NODE_ENV === "development"
//     ? applyMiddleware(logger, thunk)
//     : applyMiddleware(thunk);
const store = createStore(
  combineReducers(reducer),
  preloadedState,
  // middleware
  applyMiddleware(thunk)
);
export default store;
