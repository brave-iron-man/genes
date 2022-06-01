import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";

const gpsAnalysisIntroduce_img = require("../../../image/gpsAnalysisIntroduce_img.png");

const monitoringCallback = () => {};

const GPSAnalysisIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="GPS分析"
        secondTitle="分析介绍"
        monitoringCallback={monitoringCallback}
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              GradePool-Seq是韩斌研究组开发的一套新的数量性状基因定位方法，该研究提出了一个数量性状基因座（QTL）作图方法，即GradedPool-Seq（GPS），用于快速绘制QTLs图谱，是通过对F2后代的梯度池样本进行全基因组测序，然后进行BSA。从理论上讲，如果一个变异与表型相关的基因密切相关，其p值将相对较小。然而，由于远缘遗传杂交在SNP/InDel信号中存在大量的背景噪声，必须考虑背景噪声的降低。研究中实现的降噪算法是一种非重叠滑动窗口方法，计算在一个确定的基因组区间(~
              400kb)内，统计上显著的超过设置阈值的变异数与总变异数之比。比值最大的区间，即p值显著的SNPs/Indels群所占比例最高。
            </div>
            <div style={{ textAlign: "center", marginTop: "20px" }}>
              <img src={gpsAnalysisIntroduce_img} alt="" />
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>GSP计算</span>
          </div>
          <div className="introduce-content">
            <div>
              SNP/InDel采用Radit检验分析在两个混池之间的差异。为了去除假阳性，减少背景噪音，随后统计固定窗口（400kb）内显著SNP/InDel的比值。比值高的地方，即为性状关联区间。
            </div>
            <div>显著SNP/InDel过滤条件：</div>
            <div>(1)过滤掉低质量的snp/InDel，保留质量值大于100的位点；</div>
            <div>(2)保留深度在5%到95%的位点；</div>
            <div>(3)过滤掉子代中变异与参考基因一样的位点。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>GPS值分布</span>
          </div>
          <div className="introduce-content">
            <div>
              基于GPS方法的程序，对每个变量进行统计检验。Ridit分析，充分检查和分析有序数据，计算其p值，可视化其在染色体上的分布情况。
            </div>
            <div>
              此外，采用了降低背景噪声的策略后，结果以比值图的形式呈现，比值高的地方，即为性状关联区间。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>目标性状区域分析</span>
          </div>
          <div className="introduce-content">
            <div>
              Ridit值反映了混池之间基因型频率的差异，在进行测序前，由于对所有混池样本的性状进行选择，选取两个极端性状的混池分别进行测序，Ridit值越大，则该位点的SNP、Indel
              与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点与目标性状的连锁强度越低，与目标性状的关联度越低。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>目标区域GO富集分析</span>
          </div>
          <div className="introduce-content">
            <div>
              基因本体论联合会建立的数据库（Gene Ontology，
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://geneontology.org/"
              >
                http://geneontology.org/
              </a>
              ）。GO的产生主要是为了解决同一基因在不同数据库定义的混乱性以及不同物种的同一基因在功能定义上的混乱性。它是一个国际标准化的基因功能分类体系，提供了一套动态更新的标准词汇表（Controlled
              Vocabulary）来全面描述生物体中基因和基因产物的属性。GO涵盖三个方面，分别描述基因的分子功能（Molecular
              Function）、细胞的组件作用（Cellular
              Component）、参与的生物学过程（Biological
              Process）。基因或蛋白质可以通过 ID
              对应或者序列注释的方法找到与之对应的 GO 编号，而 GO
              编号可用于对应到 GO Term，即功能类别或者细胞定位。
            </div>
            <div>
              GO 的基本单元是 Term，每个 Term 有一个唯一的标示符（由 “GO:”
              加上7个数字组成，例如 GO:0072669）；每类 Ontology 的 Term
              通过它们之间的联系( is_a, part_of,
              regulate)构成一个有向无环的拓扑结构。GOSlim是缩减版的 GO
              术语，它提供了 GO 注释的概述性结果。
            </div>
            <div>
              我们使用topGO进行GO富集分析，分析时利用GO term
              注释的候选区域基因对每个term
              的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
              &lt; 0.05），找出与整个基因组背景相比，候选区域基因显著富集的GO
              term ，从而确定基因行使的主要生物学功能。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>目标区域KEGG富集分析</span>
          </div>
          <div className="introduce-content">
            <div>
              京都基因与基因组百科全书（Kyoto Encyclopedia of Genes and
              Genomes，
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://www.kegg.jp/"
              >
                http://www.kegg.jp/
              </a>
              ）是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
              注释主要包括：（1）KO （KEGG
              Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
              Pathway
              注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
            </div>
            <div>
              我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG pathway
              注释的候选区域基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
              &lt; 0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
              pathway ，从而确定基因行使的主要生物学功能。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default GPSAnalysisIntroduce;
