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
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              转录组主要目的是寻找不同比较组之间的差异基因，以揭示导致比较组之间不同的分子机制，因此在分析结果中，基因表达差异分析是重中之重。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>差异表达分析</span>
          </div>
          <div className="introduce-content">
            <div>
              我们采用DESeq
              对基因表达进行差异分析，筛选差异表达基因条件为：表达差异倍数
              |log2FoldChange|&gt;1，显著性P-value&lt;0.05。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>差异表达结果统计</span>
          </div>
          <div className="introduce-content">
            <div>
              对差异表达分析结果中显著差异基因集进行统计，并对不同比较组之间的差异基因做柱状图，统计出每个比较组的上调差异基因和下调差异基因数量。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>火山图</span>
          </div>
          <div className="introduce-content">
            <div>
              采用R语言ggplots2软件包绘制差异表达基因的火山图，火山图展示的是基因分布情况，基因的表达倍数差异和显著性结果，正常状况下，该图左右差异基因分布应大致对称，左侧为Case相比于Control下调基因，右侧为Case相比于Control上调基因。MA
              图常用来展示标准化后的基因分布情况，一般标准化后，基因的表达量呈对称分布，即表达差异趋势不随基因表达量变化而发生偏向。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>聚类分析</span>
          </div>
          <div className="introduce-content">
            <div>
              聚类分析用于判断差异表达基因在不同实验条件下的表达模式；在样品间表达量相关性高的基因被归为一类，通常这些基因在某些生物学过程，或者某个代谢、信号通路中存在实际的联系。因此通过表达量聚类我们可以发现基因间未知的生物学联系。
            </div>
            <div>
              我们使用R语言Pheatmap软件包对所有比较组的差异基因的并集和样品进行双向聚类分析，根据同一基因在不同样品中的表达水平和同一样品中不同基因的表达模式进行聚类，采用Euclidean方法计算距离，层次聚类最长距离法（Complete
              Linkage）进行聚类。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>趋势分析</span>
          </div>
          <div className="introduce-content">
            <div>
              趋势分析，是基于双向聚类热图的分析结果，进一步根据基因表达模式的相似性将其划分成不同的cluster（默认分成9个）。我们认为每一cluster内的基因属于一类，更可能行使相似的功能。该图的蓝色趋势线能直观地展示不同类型基因在样品间的表达量变化情况，因此可以用于缩小分析范围，聚焦关键基因。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>差异基因韦恩图</span>
          </div>
          <div className="introduce-content">
            <div>
              根据差异分析的结果，统计各比较组之间的共有特有差异基因数量。韦恩图（仅提供两组、
              三组、
              四组和五组比较的韦恩图）展示了各比较组间差异基因的个数，以及比较组间的重叠关系，Upset图（仅提供两组以上比较的矩阵图）展示了两两比较组间共有的差异基因数目。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>基因组圈图</span>
          </div>
          <div className="introduce-content">
            <div>
              使用R语言Circlize包，根据基因组信息和RNA差异表达分析结果，在基因组上标记差异表达的RNA，来绘制基因组圈图，它可以反应不同比较组之间的差异基因在染色体上的分布情况。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>蛋白网络互作分析</span>
          </div>
          <div className="introduce-content">
            <div>
              蛋白互作网络分析简称PPI分析，是揭示基因之间互作关系的分析。分析使用STRING
              数据库进行互作关系的预测。STRING 数据库(Search3 Tool for
              theRetrieval of Interacting
              Genes/Proteins)是EMBL开发的蛋白质互作数据库，https://string-db.org/cgi/input.pl，该数据库从最有力的实验证据到数据挖掘、同源预测的蛋白质互作关系都有收录。
            </div>
            <div>
              PPI分析可以对目标基因集进行互作关系的探索，从基因集中筛选关键基因，进一步缩小目标的范围，是数据挖掘的重要组成。我们依据STRING数据库进行蛋白互作分析，以此揭示目的基因之间的作用关系。当STRING数据库中收录该物种的PPI信息时，我们根据基因差异表达分析结果，直接数据库中筛选含有差异基因并且Score&gt;0.95的PPI作用对。当网络过大或过小时，可调节Score值。
            </div>
            <div>
              当STRING数据库中没有该物种的PPI信息时，我们选择相近物种与该物种的蛋白质序列进行比对，进而得到该物种的蛋白质之间的相互关系。然后再筛选含有差异基因并且Score&gt;0.95的PPI作用对。最终获得所有目的基因之间相互关系（*PPI.network.txt），通过Cytoscape进行做图。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>外显子差异分析</span>
          </div>
          <div className="introduce-content">
            <div>
              使用DEXSeq包来分析RNA-seq实验数据中外显子使用（exonusage）差异，这里外显子使用差异指的是由于实验条件导致的外显子使用上的差异。DEXSeq内部调用DESeq2软件进行分析，其分析原理与DESeq2软件相同。
            </div>
            <div>
              DEU（differentialexon
              usage）基本思想是，针对每个样本的外显子（或部分外显子），我们统计比对到该外显子的read数和比对到同一基因（包含多个转录本）其他外显子的read数，然后计算这两个统计数的比值，最后根据不同实验条件下的比值变化情况，推导出相对的exon
              usage改变。对于基因内的一个外显子，该exon
              usage同步于该exon被剪接到转录组（可变剪接）的比例，它也包含了发生在转录本5’端和3’端的可导致转录本边界的差异性的exon
              usage的可变剪接。因此，DEU（Bydifferential exon
              usage）相比于可变剪接更直观。&gt;0.95的PPI作用对。当网络过大或过小时，可调节Score值。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DiffIntroduce;
