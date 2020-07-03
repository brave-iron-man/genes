import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const VariantionsIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="变异检测"
        secondTitle="变异检测分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default VariantionsIntroduce;
