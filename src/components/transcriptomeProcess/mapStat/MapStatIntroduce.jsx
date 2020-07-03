import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const MapStatIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="比对分析"
        secondTitle="比对分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default MapStatIntroduce;
