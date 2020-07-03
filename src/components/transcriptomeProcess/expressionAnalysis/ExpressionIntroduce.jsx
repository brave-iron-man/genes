import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const ExpressionIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="表达量分析"
        secondTitle="表达量分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default ExpressionIntroduce;
