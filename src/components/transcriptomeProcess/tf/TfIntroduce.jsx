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
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>转录因子家族分布</span>
          </div>
          <div className="introduce-content">
            <div>
              真核生物转录起始过程十分复杂，往往需要多种蛋白因子的协助，转录因子（Transcription
              Factor，TF）是一类能与基因5‘端上游特定序列专一性结合，并与RNA聚合酶Ⅱ形成转录起始复合体，共同参与转录起始的过程的蛋白质分子。转录因子的预测是分别将植物和动物与PlantTFDB（Plant
              Transcription FactorDatabase）和AnimalTFDB（Animal
              TranscriptionFactor
              DataBase）数据库比较，从而预测得到转录因子以及转录因子所属的家族信息。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>差异表达转录因子分布</span>
          </div>
          <div className="introduce-content">
            <div>
              对预测为转录因子的差异表达基因进行统计，根据转录因子所属家族信息，对比较组中各转录因子家族包含的差异表达转录因子数目进行柱状图展示。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TfIntroduce;
