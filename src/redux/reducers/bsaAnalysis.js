import { STOR_BSA } from "../actions/storageBsa";

const initialState = {};

const bsaAnalysis = (state = initialState, action) => {
  switch (action.type) {
    case STOR_BSA:
      return { ...state, ...{ bsaAnalysis_data: action.data } };
    default:
      return state;
  }
};
export default bsaAnalysis;
