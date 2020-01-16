import { MODIFY_MODAL } from "../actions/modifyModal";

const initialState = {
  modify_data: false
};

const modifyData = (state = initialState, action) => {
  switch (action.type) {
    case MODIFY_MODAL:
      return { ...state, ...{ modify_data: action.data } };
    default:
      return state;
  }
};
export default modifyData;
