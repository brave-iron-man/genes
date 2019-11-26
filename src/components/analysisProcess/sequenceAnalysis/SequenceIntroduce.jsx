import React, { Component } from "react";
import { Icon } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
class SequenceIntroduce extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列处理分析介绍"
        />
        <div className="analysis-content">
          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>原始双端测序数据</span>
            </div>
            <div className="introduce-content">
              <div>
                本项目采用Illumina
                MiSeq平台对群落DNA片段进行双端（Paired-end）测序。测序原始数据以FASTQ格式保存（R1.fastq和R2.fastq，Read
                1和Read
                2序列一一配对）。FASTQ是一种存储序列信息的特定文本格式，推荐用Notepad++等文本编辑器打开，每四行对应一条测序Read：
              </div>
              <div>第一行以符号“@”起始，对应于序列ID和相应的描述信息；</div>
              <div>第二行为实际测得的碱基序列；第三行以符号“+”起始；</div>
              <div>
                而第四行的字符串则记录了第二行序列中，每个碱基所对应的测序质量（详见
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://en.wikipedia.org/wiki/Fastq"
                >
                  https://en.wikipedia.org/wiki/Fastq
                </a>
                ）。
              </div>
              <p>FASTQ格式示例</p>
              <div>@E00514:198:H52FCCCXY: 3: 1101: 1819 1: N: 0: CGATGT</div>
              <div>
                GGATGGGACTACCCAGAGAATGCATAGACTTAGGAGAGAACAGGGNAAGCNGTANAGATNTCCAA
              </div>
              <div>+</div>
              <div>
                AA-AAAFAFAJ&lt;JAJJJJJJJJJJJJJJJJJJJJFFJ-&lt;7FA7-A#-&lt;FJ#JJJ#JJ&lt;&lt;#&lt;-&lt;7I
              </div>
            </div>
            <div>
              <img
                src={require("../../../image/fastq.png")}
                style={{ width: "100%" }}
              />
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>原始双端测序数据</span>
            </div>
            <div className="introduce-content">
              <div>此步骤主要有DADA2和Vsearch两种方法</div>
              <div>
                DADA2方法(Benjamin et al.,
                2016)主要进行去引物，质量过滤，去噪(denoise)，拼接和去嵌合体等步骤。它不再以相似度聚类，只进行去重(dereplication)或者说相当于以100%相似度聚类。使用DADA2质控后产生的每个去重的序列称为ASVs
                (amplicon sequence
                variants)，或称为特征序列(对应于OTU代表序列)，而这些序列在样本中的丰度表称为特征表(对应于OTU表)。以DADA2为代表的去噪生成特征序列的方法是目前主流分析平台(QIIME2和USEARCH)所力推的。在QIIME2中有这样的一段描述“The
                features produced by clustering methods are known as operational
                taxonomic units (OTUs), which is Esperanto for suboptimal,
                imprecise
                rubbish.”，它认为以OTUs聚类为基础建立的分析方法是不理想、不准确的(
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.qiime2.org/2019.7/tutorials/overview/"
                >
                  https://docs.qiime2.org/2019.7/tutorials/overview/
                </a>
                )。因此默认选择DADA2进行分析。
              </div>
              <div>
                尽管如此，以上方法目前尚未实现与所有的扩增子类型适配，因此我们依旧保留了基于OTU聚类的Vsearch
                (Rognes et al.,
                2016)方法作为备选。Vsearch方法主要包括去引物，拼接，质量过滤，去重，去嵌合体，聚类等步骤。Vsearch软件是专门针对独立学者Edgar开发的
                USEARCH (Edgar et al.,
                2011)软件所研发的一款开源的64位免费分析软件。在Vsearch文章中，作者提出该软件的聚类和去嵌合体准确率均优于USEARCH的uparse算法。功能基因项目默认选择Vsearch方法进行分析。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>DADA2序列去噪</span>
            </div>
            <div className="introduce-content">
              <div>分析软件：QIIME2 (2019.4)</div>
              <div>
                分析步骤：首先调用qiime cutadapt
                trim-paired切除序列的引物片段，弃去未匹配引物的序列；然后通过qiime
                dada2
                denoise-paired调用DADA2进行质控、去噪、拼接、去嵌合体。以上步骤针对每个文库分别进行分析。完成对所有文库的去噪后，合并ASVs特征序列和ASV表格，并去除singletons
                ASVs (即，在全体样本中，序列总数仅为1的ASV，默认操作)。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>序列长度分布统计</span>
            </div>
            <div className="introduce-content">
              使用R语言脚本，对全部样本中所包含的高质量序列的长度分布进行统计
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>物种分类学注释</span>
            </div>
            <div className="introduce-content">
              <div>分析软件：QIIME2 (2019.4)</div>
              <div>
                数据库：1）对于细菌或古菌的16S
                rRNA基因，默认选用Greengenes数据库（Rlease 13.8,
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="http://greengenes.secondgenome.com/"
                >
                  http://greengenes.secondgenome.com/
                </a>
                )(DeSantis et
                al,2006),也可选用Silva数据库也可选用Silva数据库(Release132,
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="http://www.arb-silva.de"
                >
                  http://www.arb-silva.de
                </a>
                (Quast et al., 2013)； 2) 对于真核微生物18S
                rRNA基因，默认选用Silva数据库(Release132)；3)
                对于真菌ITS序列的， 默认选用UNITE数据库(Release 8.0，
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://unite.ut.ee/"
                >
                  https://unite.ut.ee/
                </a>
                )(Koljalg et al., 2013)；4)对于功能基因或其他需求，
                我们使用本地化的nt (2019.8下载，{" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="ftp://ftp.ncbi.nih.gov/blast/db/"
                >
                  ftp://ftp.ncbi.nih.gov/blast/db/
                </a>
                )数据库进行注释。
              </div>
              <div>
                分析步骤：1.
                对于前三类数据库，采用QIIME2的classify-sklearn算法(Bokulich et
                al., 2018) ({" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://github.com/QIIME2/q2-feature-classifier"
                >
                  https://github.com/QIIME2/q2-feature-classifier
                </a>
                )：对于每个ASVs的特征序列或每个OTU的代表序列，在QIIME2软件中使用默认参数，使用预先训练好的Naive
                Bayes分类器进物种注释。
              </div>
              <div>
                2. 对于nt数据库，采用BROCC算法(Nilsson et al., 2006) ({" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://github.com/kylebittinger/q2-brocc#the-brocc-algorithm"
                >
                  https://github.com/kylebittinger/q2-brocc#the-brocc-algorithm
                </a>
                )：首先使用blastn，将其与nt数据库(或从其中筛选的特定序列)比对；再调用brocc.py脚本，依据推荐的参数获取注释信息。
              </div>
              <div>
                值得注意的是，由于微生物种类繁多，而目前的数据库中的微生物序列还无法完全覆盖测序序列(以unassigned标记)，又或是参考序列缺少准确的物种信息(unidentified,
                uncultivated, uncultured, incertae
                sedis)；加之测序读长的限制，一些具体的种、属之间无法鉴别分开(unclassified)。因此，在实际分析过程中，并非所有特征序列都能获得种、属水平的注释信息。
              </div>
              <div>
                为展示物种注释情况，对鉴定结果进行统计，结果见下表；同时，也使用R软件将上述表中各样本在各分类水平的鉴定结果绘制成柱状图，以直观地比较不同样本的OTU数和分类地位鉴定结果的差异
              </div>
            </div>
          </div>
          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>构建系统发育树</span>
            </div>
            <div className="introduce-content">
              <div>分析软件：QIIME2 (2019.4)</div>
              <div>
                分析步骤：使用“qiime phylogeny
                align-to-tree-mafft-fasttree”的分析流程，调用mafft (Katoh,
                2002)进行多序列对齐，并mask无系统发育信息的部分，再调用FastTree
                (Price et al.,
                2009)构建了系统发育树，生成树文件。对于ITS序列，由于它在多序列对齐(multiple
                sequence
                aligments)时的质量极差，因此若直接de-novo构建系统发育，其效果也不佳；对于部分功能基因序列，由于其核酸水平的序列差异性较大，不适合核酸水平的de-novo建树，因此，我们默认不对ITS序列、功能基因序列建树。
              </div>
            </div>
          </div>
          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>ASV/OTU表抽平</span>
            </div>
            <div className="introduce-content">
              <div>
                前面的分析步骤中，已经产生了ASV/OTU的丰度表，而后续的部分分析步骤需要各样本在同一测序深度水平下进行，因此需要对该表格进行一定的转化处理。可用稀疏(Rarefaction)的方法，它通过从每个样本中分别随机抽取一定数量的序列以到达统一的深度，从而预测各样本在该测序深度下，所能观测到的ASVs或OTUs及其相对丰度(Heck
                et al., 1975; Kemp and Aller, 2004)，因此，这一过程也称为抽平。
              </div>
              <div>分析软件：QIIME2 (2019.4)</div>
              <div>
                分析步骤：使用qiime feature-table
                rarefy功能，抽平深度设为最低样本序列量的95%。
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default SequenceIntroduce;
