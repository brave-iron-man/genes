import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const StructureIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="结构分析"
        secondTitle="结构分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default StructureIntroduce;
