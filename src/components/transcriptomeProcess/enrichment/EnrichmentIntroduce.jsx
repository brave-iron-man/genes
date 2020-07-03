import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const EnrichmentIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="富集分析"
        secondTitle="富集分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default EnrichmentIntroduce;
