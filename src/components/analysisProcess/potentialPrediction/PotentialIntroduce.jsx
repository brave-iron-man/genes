import React from "react";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import { IconFont } from "../../common/IconFontComponent";

const PotentialIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent firstTitle="功能潜能预测" secondTitle="分析介绍" />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>代谢通路统计</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本</div>
            <div>
              分析步骤：使用归一化的pathway/group丰度表，依据选择的样本，计算第二层次通路/分类的平均丰度或全部数量。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>代谢通路差异分析</span>
          </div>
          <div className="introduce-content">
            <div> 分析软件：R脚本，metagenomeSeq包</div>
            <div>
              分析步骤：使用归一化的pathway/group丰度表，依据分组情况，按照metagenomeSeq的教程示例，调用fitFeatureModel函数使用zero-inated
              log-normal
              model对每个pathway/group的分布进行拟合，并使用该模型的拟合结果判别差异的显著性。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PotentialIntroduce;
