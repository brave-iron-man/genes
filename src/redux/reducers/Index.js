import {
  STOR_BSA,
  SHOW_TOOL,
  STOR_COUNT,
  MODIFY_MODAL,
  STOR_PARAM,
  STOR_TRANSCRIPTOME
} from "@/redux/actions/constants";

import { menuState, messageState, modifyState } from "@/redux/reducers/states";

const bsaAnalysis = (state = {}, action) => {
  switch (action.type) {
    case STOR_BSA:
      return { ...state, ...{ bsaAnalysis_data: action.data } };
    default:
      return state;
  }
};

const menuData = (state = menuState, action) => {
  switch (action.type) {
    case SHOW_TOOL:
      return { ...state, ...{ data: action.data } };
    default:
      return state;
  }
};

const messageCount = (state = messageState, action) => {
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

const modifyData = (state = modifyState, action) => {
  switch (action.type) {
    case MODIFY_MODAL:
      return { ...state, ...{ modify_data: action.data } };
    default:
      return state;
  }
};

const paramData = (state = {}, action) => {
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

const transcriptome = (state = {}, action) => {
  switch (action.type) {
    case STOR_TRANSCRIPTOME:
      return { ...state, ...{ transcriptome_data: action.data } };
    default:
      return state;
  }
};

export default {
  menuData,
  paramData,
  modifyData,
  transcriptome,
  messageCount,
  bsaAnalysis
};
