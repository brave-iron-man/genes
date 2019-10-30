import { SHOW_TOOL } from "../actions/ShowPlotTool";

const initialState = {
  data: []
};

function menuData(state = initialState, action) {
  switch (action.type) {
    case SHOW_TOOL:
      return { ...state, ...{ data: action.data } };
    default:
      return state;
  }
}
export default menuData;
