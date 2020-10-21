import { STOR_PARAM } from "../actions/storageParams";

const initialState = {};

const paramData = (state = initialState, action) => {
  switch (action.type) {
    case STOR_PARAM:
      return {
        ...state,
        ...{
          param_data: action.data.param_data,
          param_record: action.data.param_record
        }
      };
    default:
      return state;
  }
};
export default paramData;
