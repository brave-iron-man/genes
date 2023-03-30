import {
  STOR_BSA,
  SHOW_TOOL,
  STOR_COUNT,
  MODIFY_MODAL,
  STOR_PARAM,
  STOR_TRANSCRIPTOME
} from "@/redux/actions/constants";

const modifyModal = data => {
  return {
    type: MODIFY_MODAL,
    data
  };
};

const showPlotTool = data => {
  return {
    type: SHOW_TOOL,
    data
  };
};

const storageBsa = data => {
  return {
    type: STOR_BSA,
    data
  };
};

const storageCount = data => {
  return {
    type: STOR_COUNT,
    data
  };
};

const storageParam = data => {
  return {
    type: STOR_PARAM,
    data
  };
};

const storageTranscriptome = data => {
  return {
    type: STOR_TRANSCRIPTOME,
    data
  };
};

export {
  modifyModal,
  showPlotTool,
  storageBsa,
  storageCount,
  storageParam,
  storageTranscriptome
};
