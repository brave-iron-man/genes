import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import { Table } from "antd";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";

const snpIndexIntroduce_img = require("../../../image/snpIndexIntroduce_img.png");

const first_data = [
  { orderId: 1, sort: "保留两个亲本基因型纯合且不一致的SNP位点" },
  { orderId: 2, sort: "去除亲本深度低于5x的位点" },
  { orderId: 3, sort: "去除子代混池深度低于5x的位点" },
  { orderId: 4, sort: "筛选出任一混池SNP-index值大于0.3的位点" }
];

const monitoringCallback = () => {};

const SNPindexIntroduce = () => {
  return (
    <div className="analysis-container">
      <BsaHeaderComponent
        firstTitle="SNPindex分析"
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
              SNP-index 的概念最早由日本学者Takag 等人于 2013
              年提出，主要用于筛选与性状基因相关联的候选区域。SNP-index
              计算原理见图9，基本过程描述：
            </div>
            <div style={{ textAlign: "center", marginTop: "20px" }}>
              <img
                style={{ width: "50%" }}
                src={snpIndexIntroduce_img}
                alt=""
              />
            </div>
            <div>
              (1) 群体构建：具有显著表型差异的亲本 A 和 B进行杂交，产生 F1
              代，F1 代个体进行自交，产生 F2 代个体；
            </div>
            <div>
              (2) 测序：分别对亲本 A、亲本 B 进行测序；取 F2
              代个体具有极端表型的个体分别抽提总
              DNA，等量混合，分别对这两个子代池进行测序；
            </div>
            <div>
              (3) 基因型分析：将亲本 A、亲本
              B、子代混池1和子代混池2比对至参考基因组上，筛选 SNP 多态性标记；
            </div>
            <div>
              (4) SNP-index 计算：假设子代混池1在某一个位点上测序深度为
              50，其中，与亲本 A 完全相同的碱基测序深度为 30，与亲本 B
              完全相同的碱基测序深度为 20，则子代池1的 SNP-index
              为0.6。分别计算每一个多态性位点的 SNP-index。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP-index计算</span>
          </div>
          <div className="introduce-content">
            <div>
              针对这个项目，每组性状相关样本一起call
              群体SNP，在进行SNP-index计算之前需要对群体SNP做进一步的过滤，过滤步骤如下：
            </div>
            <div>
              <Table
                columns={[
                  {
                    title: "序号",
                    dataIndex: "orderId"
                  },
                  {
                    title: "过滤条件",
                    dataIndex: "sort"
                  }
                ]}
                dataSource={first_data}
                bordered
                pagination={false}
                rowKey={(record, index) => `tableKey${index}`}
              />
            </div>
            <div>
              按照上面表中列举出的标准过滤最终得到SNP-index结果见SNP.index.xls。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP-index分布</span>
          </div>
          <div className="introduce-content">
            <div>
              为直观反映子代SNP-index在染色体上的分布情况，对SNP-index在染色体上的分布进行作图。图中的红色折线即为以窗口形式展现的SNP-index分布，滑窗分析每个窗口中的SNP-index。计算两个子代混池的
              SNP-index 的差值，即得到 △(SNP-index) = SNP-index(极端性状 A) –
              SNP-index（极端性状
              B）。进行10000次置换检验，选取95%（绿色）、99%（橙色）置信水平作为筛选的阈值，图中的红色折线即为以窗口形式展现的△(SNP-index)分布，置信水平以上的窗口作为候选区间。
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
              默认选取超过95百分位数阈值线的区域作为性状相关的候选区域，将这个范围内满足上面筛选条件的SNP&InDel挑选出来得到region.snps.vcf&region.indels.vcf，对这些变异位点做注释，最终的结果文件见candidate_region.txt。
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
              注释的候选区域内SNP&InDel所在的基因对每个term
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
              注释的候选区域内SNP&InDel所在的基因对每个pathway的基因列表和基因数目进行计算，然后通过超几何分布方法计算P-value（显著富集的标准为P-value
              &lt; 0.05），找出与整个基因组背景相比，候选区域基因显著富集的KEGG
              pathway ，从而确定基因行使的主要生物学功能。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SNPindexIntroduce;
