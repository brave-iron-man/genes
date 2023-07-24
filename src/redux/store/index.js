import { createStore, combineReducers, applyMiddleware } from "redux";
import thunk from "redux-thunk";
import reducer from "@/redux/reducers";
import { getSessionStorage } from "@util/commonMethod";

let preloadedState = getSessionStorage("template_store", true) || {};

const store = createStore(
  combineReducers(reducer),
  preloadedState,
  // middleware
  applyMiddleware(thunk)
);
export default store;
