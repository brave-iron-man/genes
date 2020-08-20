import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
const introduce_first = require("../../../image/introduce-first.png");
const introduce_second = require("../../../image/introduce-second.png");

const ExpressionIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="表达量分析"
        secondTitle="表达量分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>表达量分析</span>
          </div>
          <div className="introduce-content">
            <div>
              我们使用 HTSeq 统计比对到每一个基因上Read
              Count值，作为基因的原始表达量。Reads计数与基因的真实表达水平，以及基因的长度和测序深度成正相关。为了使不同基因、不同样本间的基因表达水平具有可比性，我们采用FPKM对表达量进行标准化（Nosrmalization），FPKM(Fragments
              Per Kilo bases per Million
              fragments)是每百万片段中来自某一基因每千碱基长度的片段数目，对于
              Pair-End 测序，每个 Fragments 会有两个 Reads，FPKM 只计算两个
              Reads 能比对到同一个转录本的 Fragments
              数量。在有参转录组当中，我们一般认为FPKM
              &gt;1的基因是表达的。这个阈值是主流杂志推荐的，也能够很好的反应基因的表达水平。
            </div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={introduce_first} alt="introduce_first" />
            </div>
            <div>
              统计方法如下：首先读取基因结构注释信息（GTF文件），然后将比对结果与基因结构进行比较并统计结果。HTSeq
              有三种统计方案，如下图，其区别在于当一个 Read
              仅有一部分覆盖在基因区域上或有一部分覆盖在基因的内含子区域时，
              Union 方案和 Intersection_nonempty 方案认定 Read 属于该基因，而
              Intersection_strict 方案认定 Read 不属于任何基因；当一个 Read
              全部覆盖在一个基因上，并且部分覆盖在另一个基因上时，Union 方案
              认定 Read 同属于两个基因，Intersection_strict 方案和
              Intersection_nonempty 方案则认定 Read
              属于第一个基因。如无特殊要求，应按 Union
              方案统计，该方案较为稳健（如果是链特异性建库，则还需要判别是否和注释中的
              Feature 方向一致）。
            </div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={introduce_second} alt="introduce_second" />
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>表达量区间统计</span>
          </div>
          <div className="introduce-content">
            <div>
              根据表达量的计算结果表格，将表达量分为不同的区间，对各样本在不同表达量区间内的基因的数目进行统计。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>样本已知基因类型分布</span>
          </div>
          <div className="introduce-content">
            <div>
              根据表达量的统计结果，对基因组的注释文件中的不同基因类型的表达量进行统计。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>FPKM密度分布</span>
          </div>
          <div className="introduce-content">
            <div>
              一般认为转录组的表达分析包括三个水平层面，即基因表达水平，转录本表达水平，外显子表达水平。同一个基因不同剪切形式的表达，可能引起截然不同的生物学效应。FPKM密度分布能整体地考察样品所有基因的表达量模式，一般来说中等表达的基因占绝大多数，低表达和高表达的基因占一小部分。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>相关性分析</span>
          </div>
          <div className="introduce-content">
            <div>
              样品间基因表达水平相关性是检验实验可靠性和样本选择是否合理的重要指标，在做差异表达分析之前，应先检查样品间基因的表达水平相关性。
            </div>
            <div>
              我们用皮尔逊相关系数表示样品间基因的表达水平相关性，相关系数越接近1，表明样品之间表达模式的相似度越高。一般来说，相关系数在0.8-1之间属于极强相关，如果生物学重复的样本之间相关系数低于0.8，表示样品之间的相关性较低。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>PCA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              PCA 主成分分析（PrincipalComponents
              Analysis），通过线性变换，将高维数据降低至二维或三维，同时保持各方差贡献最大的特征，即降低数据复杂度。当有多个样品时，我们使用R语言的DESeq软件包，根据表达量对各样品进行
              PCA 主成分分析。PCA
              分析可以把相似的样本聚到一起，距离越近表明样本间相似性越高。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ExpressionIntroduce;
