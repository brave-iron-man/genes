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
            <span>PICRUSt2分析</span>
          </div>
          <div className="introduce-content">
            <div>
              PICRUSt2 (Phylogenetic Investigation of Communities by
              Reconstruction of Unobserved
              States)是一款基于样本中的标记基因序列丰度来预测样本功能丰度的软件(Gavin
              M. Douglas, et al.,
              preprint)。这里的功能是指基因家族，如KEGG同源基因、EC酶分类号等。
            </div>
            <div>
              相比其初代版本(Langille et al.,
              2013)，PICRUSt2包括了以下改进和特征：
            </div>
            <div>
              1)使用软件自带的参考基因组数据，除16S rRNA序列，还可以使用18S
              rRNA序列和ITS序列进行功能预测；也可以使用用户自定义参考基因组数据，从而在理论上支持各类扩增子序列的功能预测。
            </div>
            <div>
              2)适配OTU序列和丰度数据的同时，也适配于ASV序列和丰度数据。
            </div>
            <div>3)参考基因组数据库比原来扩大了10倍以上。</div>
            <div>
              4)使用Castor (Louca S. & Michael D., 2018)中的隐藏状态预测算法。
            </div>
            <div>
              5)增加了MetaCyc (Caspi, R., et al.,
              2008)代谢通路预测，可与宏基因组数据的结果直接比较。
            </div>
            <div>
              6)使用MinPath (Ye Y. & Doak T.G.,
              2009)推断代谢通路，使得预测更严谨。
            </div>
            <div>
              分析软件：PICRUSt2，HUMAnN2 (Eric A.F., et al.,
              2018)，R脚本，ggplot2包等
            </div>
            <div>
              分析步骤：PICRUSt2的一般分析流程如图38所示，这里我们只做简要描述：
            </div>
          </div>
          <div style={{ height: "200px" }}>
            {/* <img
              src={require("../../../image/fastq.png")}
              style={{ width: "100%" }}
            /> */}
          </div>
          <div className="introduce-content">
            <div>
              1)首先将已知微生物基因组的16S rRNA(或18S
              rRNA、ITS,下同)基因序列进行对齐(align)，构建进化树，并推断它们的共同祖先的基因功能谱。此步骤该软件已经完成的。
            </div>
            <div>2)将16S rRNA特征序列与参考序列对齐，从而构建新的进化树。</div>
            <div>
              3)使用Castor隐藏状态预测算法，依据进化树中参考序列所对应的基因家族拷贝数，推测特征序列的最近序列物种，进而获得其基因家族拷贝数。注意，在计算每条序列的最近序列物种索引(NTSI)时，默认如果序列的NTSI>2，将在后续分析中被排除。
            </div>
            <div>
              4)结合各样本特征序列的丰度，计算各样本的基因家族拷贝数。注意，这里我们使用分层处理，即对每个特征序列的基因家族，添加序列的物种信息并分层输出结果(即不同特征序列的功能单元不合并处理)，以便实现功能与物种的对应分析。
            </div>
            <div>
              5)最后，将基因家族“映射”到各类数据库中，默认使用MinPath推断代谢通路的存在，进而获得各样本中代谢通路的丰度数据。
            </div>
            <div>
              PICRUSt2能将16S
              rRNA基因序列在多个功能数据库中进行预测，包括MetaCyc (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://metacyc.org/"
              >
                https://metacyc.org/
              </a>
              )，KEGG (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.kegg.jp/"
              >
                https://www.kegg.jp/
              </a>
              )、COG (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.ncbi.nlm.nih.gov/COG/"
              >
                https://www.ncbi.nlm.nih.gov/COG/
              </a>
              )、Pfam (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://pfam.xfam.org/"
              >
                http://pfam.xfam.org/
              </a>
              )和TIGRFAM (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://tigrfams.jcvi.org/cgi-bin/index.cgi"
              >
                http://tigrfams.jcvi.org/cgi-bin/index.cgi
              </a>
              )等，我们默认只提供最常用的MetaCyc和KEGG数据库注释结果；同时，它还能使用18S
              rRNA基因和ITS基因序列在MetaCyc数据库(目前不支持其他数据库)进行代谢通路预测。
            </div>
            <div>PICRUSt2的原始分析结果文件目录为：2.7_picrust2_output/</div>
            <div>
              为了便于后续比较分析，我们默认分别使用每个样本的KO和EC的丰度总和的百万分之一，对代谢通路丰度文件(即path_abun_unstrat.tsv和path_abun_strat.tsv)以及功能单元文件(即pred_metagenome_unstrat.tsv和pred_metagenome_strat.tsv)进行归一化，使丰度值的单位为“每百万功能单元”。当然作为个性化的选项，我们也可以使用物种丰度总和(剔除NTSI>2的物种)进行归一化。需要注意的是，不同样本的代谢通路丰度之和可能不相等，但一般无需再进行归一化处理。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>功能单元PCoA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              使用归一化后的EC/KO/COG丰度表，计算样本间的Bray-Curtis距离(其他距离)矩阵，并对这些距离矩阵做
              PCoA分析
            </div>
            {/* <div>
              由于功能单元(EC/KO)的数量往往也非常巨大，难以直接比较，我们同样也可以使用样本差异距离矩阵(默认采用Bray-Curtis距离)结合主坐标分析将样本功能差异在低维度展开。
            </div>
            <div>分析软件：R脚本，vegan包，ggplot2包</div>
            <div>
              分析步骤：使用归一化后的EC/KO丰度表，计算样本间的Bray-Curtis距离矩阵，并对这些距离矩阵做
              PCoA分析。
            </div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>代谢通路统计</span>
          </div>
          <div className="introduce-content">
            <div>
              KEGG数据库的核心为生物代谢通路分析数据库(KEGG Pathway
              Database，http://www.genome.jp/kegg/pathway.html)，其中将代谢通路归为6大类，包括代谢(Metabolism)、遗传信息处理(Genetic
              Information Processing)、环境信息处理(Environmental Information
              Processing)、细胞进程(Cellular Processes)、生物体系统(Organismal
              Systems)和人类疾病(Human
              Diseases)，每一类代谢通路又被进一步划分为多个等级。目前，第二等级一共包括45种代谢通路子功能，第三等级即对应代谢通路图，而第四等级则对应代谢通路上各个KO
              (KEGG orthologous
              groups，KEGG直系同源基因簇)的具体注释信息。这里我们统计了KEGG数据库的二级功能通路的丰度。
            </div>
            <div>
              MetaCyc是生命科学领域内已通过实验数据阐明的最大的代谢参考数据库。目前，它包含了来自3009种不同生物体的2722个途径。MetaCyc包含了参与初级和次级代谢的各种通路以及相关代谢物，生物化学反应，酶和基因等信息，旨在通过存储具有代表性的实验验证的代谢通路，来对所有生命的代谢过程进行分类。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>代谢通路差异分析</span>
          </div>
          <div className="introduce-content">
            在获得代谢通路的丰度数据后，我们可以尝试找出组间具有显著差异代谢通路。这里我们使用metagenomeSeq的方法(2.5.4中已有介绍)。
            分析软件：R脚本，metagenomeSeq包
          </div>
          <div>
            分析步骤：使用归一化的pathway丰度表(2.7.1_normalized_data/EC_path_abun_unstrat.xls或2.7.1_normalized_data/KO_path_abun_unstrat.xls)，依据分组情况，每两组配对，按照metagenomeSeq的教程示例，调用fitFeatureModel函数使用zero-inated
            log-normal
            model对每个ASV/OTU的分布进行拟合，并使用该模型的拟合结果判别差异的显著性。
          </div>
          <div>对于16S rRNA数据，我们还可以对KEGG代谢通路进行差异分析。</div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>代谢通路的物种组成</span>
          </div>
          <div className="introduce-content">
            <div>
              最后，依据显著差异的代谢通路，使用分层的样本代谢通路丰度表(path_abun_strat.tsv)进行差异通路的物种组成分析。
            </div>
            <div>分析软件：HUMAnN2</div>
            <div>
              分析步骤：调用humann2_barplot.py功能，设置纵坐标值为相对丰度，横坐标按照样本分组排列，分组内样本按照相似度排列；以“-f
              $pathway”指定分析的具体代谢通路。我们默认只对有差异的MetaCyc代谢通路进行物种组成分析，结果以如下形式展示（由于差异通路可能较多，建议打开结果文件夹，逐一查看各个差异通路的分析结果图）：
            </div>
          </div>
          <div style={{ height: "200px" }}>
            {/* <img
              src={require("../../../image/fastq.png")}
              style={{ width: "100%" }}
            /> */}
          </div>
        </div>
      </div>
    </div>
  );
};
export default PotentialIntroduce;
