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
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分析介绍</span>
          </div>
          <div className="introduce-content">
            <div>
              富集分析是分析基因表达信息的一种方法。我们在完成差异基因分析后，根据基因组的注释信息，将组间发生差异表达的基因进行分类，分析这些基因参与了哪些功能。常见的富集分析有GO富集分析和KEGG富集分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>GO富集分析</span>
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
              注释的差异基因对每个term
              的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
              &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的GO term
              ，从而确定差异基因行使的主要生物学功能。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>KEGG富集分析</span>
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
              是一个整合了基因组、化学和系统功能信息的数据库。把从已经完整测序的基因组中得到的基因目录与更高级别的细胞、物种和生态系统水平的系统功能关联起来是KEGG数据库的特色之一。KEGG
              注释主要包括：（1）KO （KEGG
              Ortholog）注释，即将分子网络的相关信息进行跨物种注释；（2）KEGG
              Pathway
              注释，即代谢通路注释，获得物种内分子间相互作用和反应的网络。
            </div>
            <div>
              我们使用clusterprofiler进行KEGG富集分析，分析时利用KEGG pathway
              注释的差异基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
              &lt;0.05），找出与整个基因组背景相比，差异基因显著富集的KEGG
              pathway ，从而确定差异基因行使的主要生物学功能。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default EnrichmentIntroduce;
