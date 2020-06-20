import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";

const SequenceIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent
        firstTitle="序列处理分析"
        secondTitle="序列处理分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>原始双端测序数据</span>
          </div>
          <div className="introduce-content">
            <div>
              本项目采用Illumina平台对群落DNA片段进行双端（Paired-end）测序。测序原始数据以FASTQ格式保存（R1.fastq和R2.fastq，Read
              1和Read
              2序列一一配对）。FASTQ是一种存储序列信息的特定文本格式，推荐用Notepad++等文本编辑器打开。在FASTQ文件中（如下图），每四行对应一条测序Read：
              第一行以符号“@”起始，对应于序列ID和相应的描述信息；
              第二行为实际测得的碱基序列；第三行以符号“+”起始；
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
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>序列去噪或聚类</span>
          </div>
          <div className="introduce-content">
            <div>此步骤主要有DADA2和Vsearch两种方法：</div>
            <div>
              DADA2方法(Benjamin et al.,
              2016)主要进行去引物，质量过滤，去噪(denoise)，拼接和去嵌合体等步骤。它不再以相似度聚类，只进行去重(dereplication)或者说相当于以100%相似度聚类。使用DADA2质控后产生的每个去重的序列称为ASVs
              (amplicon sequence
              variants)，或称为特征序列(对应于OTU代表序列)，而这些序列在样本中的丰度表称为特征表(对应于OTU表)。以DADA2为代表的去噪生成特征序列的方法是目前主流分析平台(QIIME2和USEARCH)所力推的。在QIIME2中有这样的一段描述“The
              features produced by clustering methods are known as operational
              taxonomic units (OTUs), which is Esperanto for suboptimal,
              imprecise
              rubbish.”，认为以OTUs聚类为基础建立的分析方法是不理想、不准确的({" "}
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
            <IconFont icon="icon-content" />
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
              序列长度分布统计
            </div>
            <div>
              使用R语言脚本，对全部样本中所包含的高质量序列的长度分布进行统计。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Vsearch聚类</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：Vsearch (v2.13.4_linux_x86_64)，cutadapt (v2.3)</div>
            <div>
              分析步骤：首先使用cutadapt切除序列的引物片段，设置-O为10，弃去未匹配引物的序列；使用Vsearch的fastq_mergepairs模块拼接序列；使用fastq_filter模块对拼接序列进行质控；使用
              derep_fulllength模块去除重复序列；使用cluster_size模块，在98%相似度水平对去重后的序列聚类，并使用uchime_denovo模块去除嵌合体；再使用perl脚本(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline"
              >
                https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline
              </a>
              )，过滤质控后序列集中的嵌合体，从而获得高质量序列；使用cluster_size模块，在97%相似度水平对高质量序列聚类，并分别输出代表序列和OTU表。最后，去除OTU表格中的singletons
              OTUs (即，在所有样本中丰度为1的OTU，默认操作)及其代表序列。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>功能基因FrameBot校正</span>
          </div>
          <div className="introduce-content">
            <div>
              一般来说，基于二代测序的扩增子测序结果中，并不容易出现序列移码错误或者碱基缺失错误，但是也并不能完全避免，特别是在连续重复序列片段处。而对于功能基因项目，若是要获得相应的蛋白序列或是要基于参考的蛋白序列进行注释，此类问题都会产生严重的后果，所以有必要对功能基因进行校正。同时，由于微生物核酸序列的多态性，功能基因引物扩增过程中可能会引入一些非目的片段，特别是在目的基因含量较低时，此类风险较大；所以也需要在进行后续分析之前，将这些非目的片段去除。
            </div>
            <div>分析软件：FrameBot(v1.2)</div>
            <div>
              分析步骤：使用RDP FrameBot软件(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/rdpstaff/Framebot"
              >
                https://github.com/rdpstaff/Framebot
              </a>
              )，基于RDP网站下载的相应功能基因的seeds蛋白序列，对核酸序列中的插入和缺失错误进行纠正。指定氨基酸长度过滤阈值为50，并开启de
              novo模式，将通过校验的满足特定要求的蛋白序列加入到参考序列中去，其他参数则使用默认值。FrameBot分析后，可获得校正的核酸序列和蛋白序列,
              而非目的片段将被去除，后续将使用校正的核酸序列进行分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>序列长度分布</span>
          </div>
          <div className="introduce-content">
            <div>
              获得了ASV特征序列或OTU代表序列之后，我们可以对其长度分布进行统计，以便检查这些序列的长度是否和测序目的片段的长度范围相当，是否存在异常长度的序列等。
            </div>
            <div>分析软件：自编perl脚本。</div>
            <div>
              分析步骤：对样本中所包含的高质量序列的长度分布进行统计。注意，这里的统计包含了singleton序列。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>物种分类学注释</span>
          </div>
          <div className="introduce-content">
            <div>
              物种的注释过程，其本质是与参考序列数据库进行比对，以及对比对结果进行打分判定的过程。因此，数据库的选择及其重要，一个好的物种注释数据库应该尽可能涵盖所有待测的序列的物种，同时，尽可能减少其他非待测的物种；这样的好处在于一方面提高真阳性，一方面降低假阳性，这相当于提高了物种注释分辨率。
            </div>
            <div>
              值得注意的是，由于微生物种类繁多，而目前的数据库中的微生物序列还无法完全覆盖测序序列(以unassigned标记)，又或是参考序列缺少准确的物种信息(unidentified,
              uncultivated, uncultured, incertae
              sedis)；加之测序读长的限制，一些具体的种、属之间无法鉴别分开(unclassified)。因此，在实际分析过程中，并非所有特征序列都能获得种、属水平的注释信息。
            </div>
            <div>分析软件： QIIME2 (2019.4)</div>
            <div>数据库：</div>
            <div>
              1）对于细菌或古菌的16S rRNA基因，默认选用Greengenes数据库（Rlease
              13.8,
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://greengenes.secondgenome.com/"
              >
                http://greengenes.secondgenome.com/
              </a>
              )(DeSantis et al,2006),也可选用Silva数据库(Release132,
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://www.arb-silva.de"
              >
                http://www.arb-silva.de
              </a>
              (Quast et al., 2013)；
            </div>
            <div>
              2) 对于真核微生物18S rRNA基因，默认选用Silva数据库(Release132)；
            </div>
            <div>
              3) 对于真菌ITS序列的， 默认选用UNITE数据库(Release 8.0，
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://unite.ut.ee/"
              >
                https://unite.ut.ee/
              </a>
              )(Koljalg et al., 2013)；
            </div>
            <div>
              4)对于功能基因或其他需求， 我们使用本地化的nt或nr(2019.8下载，
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="ftp://ftp.ncbi.nih.gov/blast/db/"
              >
                ftp://ftp.ncbi.nih.gov/blast/db/
              </a>
              )数据库进行注释。
            </div>
            <div>分析步骤：</div>
            <div>
              1. 对于前三类数据库，采用QIIME2的classify-sklearn算法(Bokulich et
              al., 2018) (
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
              2. 对于nt或nr数据库，采用BROCC算法(Nilsson et al., 2006) (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/kylebittinger/q2-brocc#the-brocc-algorithm"
              >
                https://github.com/kylebittinger/q2-brocc#the-brocc-algorithm
              </a>
              )：首先使用blastn或balstx，将序列与nt或nr数据库中的核酸或蛋白序列进行比对；再调用brocc.py脚本，依据推荐的参数获取注释信息。需要注意的是，根据上文提及的数据库选择的原则，这里的nt或nr数据库一般都不是指整个数据库，而是根据测序目的物种和/或基因名称的Accession号或Gi号进行了限定的数据库子集。
            </div>
          </div>
        </div>
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>构建系统发育树</span>
          </div>
          <div className="introduce-content">
            <div>
              微生物多样性组成谱分析中的许多分析都会用到系统发育树，因此，我们在获得了ASV特征序列或OTU代表序列之后，需要构建这些序列的系统发育树，以获得序列间的遗传距离或亲缘关系。构建系统发育树的方法很多，但基本可以归结为以下几类：UPGMA法，邻接法（neighbor
              joining），最大简约法（most parsimonious），最大似然法（Maximum
              Likelihood）以及贝叶斯法（Bayesian
              inference）。其中又以后两者较常见。这里默认采用最大似然法中的FastTree进行构建，此外，qiime2也支IQtree和RaxML的方法。
            </div>
            <div>
              需要注意的是，对于ITS序列，由于它在多序列对齐(multiple sequence
              aligments)时的质量极差，若直接de-novo构建系统发育，其效果也不佳；对于部分功能基因序列，由于其核酸水平的序列差异性较大，不适合核酸水平的de-novo建树，因此，我们默认不对ITS序列、功能基因序列进行建树。
            </div>
            <div>分析软件：QIIME2 (2019.4)</div>
            <div>
              分析步骤：使用“qiime phylogeny
              align-to-tree-mafft-fasttree”的分析流程，调用mafft (Katoh,
              2002)进行多序列对齐，并mask无系统发育信息的部分，再调用FastTree
              (Price et al.,
              2009)构建了系统发育树，生成无根树文件；再以中心点基础构建有根树文件。
            </div>
          </div>
        </div>
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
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
};

export default SequenceIntroduce;
