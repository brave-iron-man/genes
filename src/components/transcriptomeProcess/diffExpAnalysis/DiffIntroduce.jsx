import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const DiffIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="表达差异分析"
        secondTitle="表达差异分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default DiffIntroduce;
