import { STOR_COUNT } from "../actions/storageCount";

const initialState = {
  messageCount: 0
};

const messageCount = (state = initialState, action) => {
  switch (action.type) {
    case STOR_COUNT:
      return {
        ...state,
        ...{
          messageCount: action.data.messageCount || 0
        }
      };
    default:
      return state;
  }
};
export default messageCount;
