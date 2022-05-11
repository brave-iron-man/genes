import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";

const edAnalysisIntroduce_img = require("../../../image/edAnalysisIntroduce_img.png");

const monitoringCallback = () => {};

const EDAnalysisIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="ED分析"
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
              ED 的概念由美国学者 Jonathon 等人于 2013
              年提出，主要用于无亲本测序数据的与性状基因相关联的候选区域的筛选。基于BSA的
              ED值计算公式如下：
            </div>
            <div style={{ textAlign: "center", marginTop: "20px" }}>
              <img src={edAnalysisIntroduce_img} alt="" />
            </div>
            <div>(ATCG)mut：混池1碱基的频率； (ATCG)wt：混池2碱基的频率。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>ED值计算与分布</span>
          </div>
          <div className="introduce-content">
            <div>
              为直观反映子代ED值在染色体上的分布情况，对SNP和Indel的ED4值在染色体上的分布分别进行作图。以参考基因组的位置为横坐标，ED4作为纵坐标作图。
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
              在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
              值越大，则该位点的SNP
              与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
              与目标性状的连锁强度越低，与目标性状的关联度越低。
            </div>
            <div>
              选取超过
              5千分位数阈值线的区域作为性状相关的候选区域，将这个范围内满足上面筛选条件的SNP挑选出来得到Target.snp.vcf，对这些SNP位点做注释，最终的结果文件见candidate_Region.txt。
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
              在进行测序前，由于对所有混池样本的性状进行选择，选取极端性状的混池进行测序，即SNP-index
              值越大，则该位点的SNP
              与目标性状的连锁强度越高，与目标性状的关联度越高；反之，则该位点的SNP
              与目标性状的连锁强度越低，与目标性状的关联度越低。
            </div>
            <div>
              选取超过95百分位数阈值线的区域作为性状相关的候选区域，将这个范围内满足上面筛选条件的SNP挑选出来得到Target.snp.vcf，对这些SNP位点做注释，最终的结果文件见candidate_Region.txt。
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
export default EDAnalysisIntroduce;
