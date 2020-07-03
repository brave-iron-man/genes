import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const MapIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="比对结果质控"
        secondTitle="比对结果质控分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default MapIntroduce;
