import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const RawDataIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="原始数据处理与质控"
        secondTitle="原始数据处理与质控分析介绍"
      />
      <div className="analysis-content"></div>
    </div>
  );
};
export default RawDataIntroduce;
