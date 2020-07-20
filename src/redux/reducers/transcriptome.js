import { STOR_TRANSCRIPTOME } from "../actions/storageTranscriptome";

const initialState = {};

const transcriptome = (state = initialState, action) => {
  switch (action.type) {
    case STOR_TRANSCRIPTOME:
      return { ...state, ...{ transcriptome_data: action.data } };
    default:
      return state;
  }
};
export default transcriptome;
