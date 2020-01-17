import { USER_INFO } from "../actions/userInfo";

const initialState = {};

const userData = (state = initialState, action) => {
  switch (action.type) {
    case USER_INFO:
      return { ...state, ...{ user: action.data } };
    default:
      return state;
  }
};
export default userData;
