import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const MapIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="比对结果质控"
        secondTitle="比对结果质控分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              我们采用基因覆盖均一度、饱和度分析对测序质量好坏以及测序数据量是否足够进行评估。比对区域分布统计则反应了所测样品与基因组的比对情况，比对到基因上不同结构区域的Reads数目，除了与样品有关，还与该物种基因组注释的情况有关。所使用的参考基因组注释的越全面，比对统计结果就越能反映样品实际情况。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>基因覆盖均一度</span>
          </div>
          <div className="introduce-content">
            <div>
              展示每个样品所有基因的5'到3'区域上序列覆盖情况，用于评估测序结果的均一性（或是否有偏向性)。理想条件下，Reads在所有表达的基因上的分布应该呈现均一化分布。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>饱和度分析</span>
          </div>
          <div className="introduce-content">
            <div>
              我们使用RSeQC分析表达量饱和度，即：对测序结果按
              5%，10%，15%...100%的比例进行抽样，对不同的抽样比例分别计算所有基因表达量（即每个基因计算
              20次），然后与实际表达量（假设 100%
              抽样情况下得出的为实际表达量）进行比较，获得相对误差。
            </div>
            <div>
              饱和度分析主要目的是评估所测数据量是否足够用于正确计算基因表达量。理论上在较少数据量情况下基因的表达量与实际表达量偏差较大，而当数据量达到饱和阈值后，数据量再增长，基因表达量也近乎不变，此时基因表达量不再受数据量的影响。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>比对区域分布统计</span>
          </div>
          <div className="introduce-content">
            <div>
              将比对到基因组上的Reads分布情况进行统计，定位区域分为CDS（
              编码区）、Intron（内含子）、Intergenic（
              基因间区）和UTR（5'和3'非翻译区）。
            </div>
            <div>
              在基因组注释较为完全的物种中，通常比对到CDS（编码区）的reads含量最高比对到Intron（内含子）区域的reads来源于pre-mRNA的残留或由可变剪切过程中发生的内含子保留事件导致的，而比对到Intergenic（基因间区）的Reads则可能转录自新基因或新的非编码RNA。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MapIntroduce;
