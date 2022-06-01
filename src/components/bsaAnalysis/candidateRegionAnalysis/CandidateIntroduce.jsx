import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
const monitoringCallback = () => {};
const CandidateIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="候选区域分析"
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
              上述候选区域的确定是基于各自分析方法得出的目标区间，本章节为自定义候选区域分析，即老师可以自由放缩区间起止位置或者选定其他区域进行相关的结果展示和富集等分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>候选区域</span>
          </div>
          <div className="introduce-content">
            <div>
              在进行测序前，若老师已进行了初定位，则可结合上述分析结果和老师的初定位结果，重新划定候选区域，对候选区域内的标记和基因进行相应的分析，以进一步确定定位结果。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>候选区域GO富集分析</span>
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
            <span>候选区域KEGG富集分析</span>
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

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>候选区域引物设计</span>
          </div>
          <div className="introduce-content">
            <div>
              利用 primer3 v2.3.6 (Untergasser et al. 2012)分别对筛选到的位点两端设计引物；扩增目 标片段长度控制在 100~400 bp。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>候选区域序列提取</span>
          </div>
          <div className="introduce-content">
            <div>
              输入染色体编号、区域的起止物理位置，则可以输出对应位置的参考基因组的序列文件。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CandidateIntroduce;
