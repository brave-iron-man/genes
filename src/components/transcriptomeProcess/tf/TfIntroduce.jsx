import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const TfIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="转录因子分析"
        secondTitle="转录因子分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default TfIntroduce;
