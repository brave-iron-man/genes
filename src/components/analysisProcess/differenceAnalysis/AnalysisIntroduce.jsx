import React from "react";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import { IconFont } from "../../common/IconFontComponent";

const AnalysisIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent
        firstTitle="物种差异与标志物种分析"
        secondTitle="分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>物种差异与标志物种分析</span>
          </div>
          <div className="introduce-content">
            <div>
              探究了微生物群落组成上的差异(即beta多样性)，我们还需要知道这些差异主要是由哪些物种的差异分布所导致的，可借助多种方法进行分析。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>ASV/OTU韦恩图</span>
          </div>
          <div className="introduce-content">
            <div>
              为研究不同的样本(组)间有哪些物种是共有的，哪些是独有的，使用韦恩图(Venn;
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://en.wikipedia.org/wiki/Venn_diagram"
              >
                https://en.wikipedia.org/wiki/Venn_diagram
              </a>
              )来进行群落分析。
              使用ASV/OTU丰度表制作韦恩图，根据其在各样本(组)间的有无情况分别统计各个集合的成员数，也就是各个样本(组)独有的，以及样本间共有的ASV/OTU的个数(注意不是丰度值)。当样本(组)数小于等于5时，绘制韦恩图；当样本(组)数大于5时，绘制花瓣图。
            </div>
            <div>分析软件：R脚本，VennDiagram包或plotrix包。</div>
            <div>
              为了进一步探究韦恩图中各个区域的物种分类分布，可在门和属水平上，统计每个区域相应ASV/OTU的数量，并使用柱状图进行展示。
            </div>
            <div>
              同时，还可进一步探究韦恩图中各个区域的物种丰度组成，即在门和属水平上，统计每个区域相应ASV/OTU的丰度，并使用柱状图进行展示。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>物种组成热图</span>
          </div>
          <div className="introduce-content">
            <div>
              使用R脚本计算各样本以及各分类单元的聚类结果，以交互图的形式呈现：
            </div>
            {/* <div>
              为了进一步比较样本间的物种组成差异，实现对各样本的物种丰度分布趋势的展示，可以使用热图进行物种组成分析。研究中，一般常使用属水平的分类单元组成作为分析对象，因此我们默认使用平均丰度前50位的属的丰度数据绘制热图。热图的横、纵坐标可以按照特定的顺序进行的排列，如按照分类群的平均丰度、样本的采集时间等进行排序；也可根据类群间或者样本间的相关性绘制聚类树排序，即绘制聚类热图
            </div>
            <div>分析软件：R脚本，pheatmap包； </div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>PCA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              使用R脚本计算各样本以及各分类单元的聚类结果，以交互图的形式呈现
            </div>
            {/* <div>
              在Beta多样性分析一章中，我们提到了PCoA相比于PCA更适合于生态数据的排序，这主要是由于微生物数据一般来说都非常复杂，物种(ASV/OTU)数远多于样本数，且常呈“长尾分布”，即高丰度物种较少，而大多数物种的丰度都极低；而PCA分析是基于物种丰度矩阵(欧式距离；PCoA分析则是基于样本距离矩阵)做降维处理的(Ramette,
              2007)，因此，物种数越多(维度越高)，其损失的信息就越多(特别是那些低丰度物种的差异信息)。然而相比于样本中的ASV/OTU数目，在特定分类水平下(如属)的物种数就减少很多了；这时，对于物种组成相对简单的研究样本(不建议特别复杂的样本使用，如土壤等)，我们或许可以尝试使用PCA分析，这一最常见的排序分析方法来展示样本(组)间的物种丰度组成差异。
            </div>
            <div>
              PCA分析设法将样本间的众多物种差异特征重新做线性组合，导出少数几个相互无关的的综合指标，使其尽可能多地保留原本的信息；这些指标便称为主成分。将主成分对原始数据中样本差异的解释比例排序，便得到了第一、二、三……主成分。依据各样本在这些主成分指标上的得分对其进行排序，便可以量化展示样本间物种组成的差异程度。
            </div>
            <div>分析软件：R脚本，vegan包，ggplot2包等。</div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>MetagenomeSeq分析</span>
          </div>
          <div className="introduce-content">
            <div>
              样本(组)间的物种组成的差异并不是意味着所有物种组分的差异，而是往往一部分组分的差异分布。而这些差异的组分，又具体表现为不同的分类水平上。一般而言，对于本身环境类型迥异或是时空分布距离极大的样本(组)，那么它们可能在门、纲等水平就已经体现出了显著的差异；而对于本身环境类型相同、时空分布相近的样本(组)，它们之间的组成差异可能就仅限于ASV/OTU水平或是种、属水平，而在门、纲等分类水平上不具有或少有显著的差异性。所以，我们可以首先尝试寻找样本组间在统计上具有显著差异的ASV/OTU，再尝试找出这些差异ASV/OTU在不同分类水平上是否具有富集的趋势。这里使用了metagenomeSeq方法对样本组进行两两比较(默认)。该方法避免了数据稀疏(Rarefaction)过程对结果准确性的影响，同时特别适用于具有稀疏性的微生物组成数据。
            </div>
            <div>分析软件：R脚本，metagenomeSeq包</div>
            <div>
              分析步骤：使用未抽平的ASV/OTU表，依据分组情况，每两组配对，按照metagenomeSeq的教程示例，调用fitFeatureModel函数使用zero-inflated
              log-normal
              model对每个ASV/OTU的分布进行拟合，并使用该模型的拟合结果判别差异的显著性。
            </div>
            <div>
              我们可以进一步通过曼哈顿图(Manhattan
              plot)展示metagenomeSeq的分析结果(见下图)。使用曼哈顿图展示差异ASV/OTU并结合分类学注释，相比于其他方式，不仅可以展示数据全貌，又能快速找到目标ASV/OTU，同时又可以获知目标的具体分类位置和显著程度，并尝试发掘差异物种的分类学特征或规律。因此，近些年曼哈顿图在扩增子测序、宏基因组等领域，开始受到广泛关注(Zgadzaj,
              R., et.al.,
              2016)。这种展示更适合于物种组成复杂的样本，如土壤、底泥等。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>LEfSe分析</span>
          </div>
          <div className="introduce-content">
            <div>
              LEfSe (LDA Effect
              Size)分析是一种将非参数的Kruskal-Wallis以及Wilcoxon秩和检验，与线性判别分析(Linear
              discriminant analysis，LDA)效应量(Effect
              size)相结合的分析手段(Segata et al.,
              2011)。与metagenomeSeq分析类似，LEfSe分析也是一种差异分析方法；但LEfSe分析可以直接对所有分类水平同时进行差异分析；同时，LEfSe更强调寻找分组之间稳健的差异物种,即标志物种(biomarker)。它的一大特点是，不仅局限于对不同样本分组中的群落组成差异进行分析，更可以深入到不同的子分组(Subgroup)中，挑取在不同子分组中表现一致的标志微生物类群，目前在微生物扩增子分析、宏基因组分析等领域已获得了广泛的应用，且特别适用于医学研究中寻找生物标记物。{" "}
            </div>
            <div>
              LEfSe的分析结果包括三部分，分别是显著差异物种LDA值分布柱状图，用以展示每个组内显著富集的物种(注意不显示显著下调的)及其重要性程度；物种分类学分枝图(Cladogram)，用以展示在各组样品中标志物种的分类学层次分布；组间丰度柱状图，用以展示标志物种在不同分组样品中的具体分布情况。这些展示更适合于物种组成相对简单、差异物种适量的样本，如动物和人体的肠道样本等。
            </div>
            <div>
              分析软件：Python LEfse包，或Galaxy在线分析平台(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://huttenhower.sph.harvard.edu/galaxy/"
              >
                http://huttenhower.sph.harvard.edu/galaxy/
              </a>
              )
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>OPLS-DA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              使用R脚本计算各样本以及各分类单元的聚类结果，以交互图的形式呈现：
            </div>
            {/* <div>
              寻找标志物的过程，其实就是模式识别的过程。之前介绍的PCA、层次聚类等分析方法，其实就属于无监督的模式识别方法。这里我们再介绍有监督的模式识别方法，即通过某种已知的样本关系(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。
            </div>
            <div>
              PLS-DA (Partial Least Squares Discriminant
              Analysis)分析是目前组学数据分析中最常使用的模式识别方法方法之一。它通过寻找物种丰度矩阵和给定的分组信息的最大协方差，从而在新的低维坐标系中对样本排序。OPLS-DA
              (Orthogonal Partial Least Squares Discriminant
              Analysis)分析是组学数据分析中另一常用方法，它是将正交信号校正(orthogonal
              signal correction,
              OSC)与PLS结合并对PLS进行修正，以过滤无直接关系的变化，使生成的结果更清晰明了。如果说，PCA分析在排序空间中展示的是样本间的总物种丰度组成差异，那么PLS-DA和OPLS-DA分析则是在排序空间中只展示样本在组间的物种丰度组成差异的部分。对于组内方差存在显著差异的样本组，OPLS-DA的效果可能优于PLS-DA
              (Mahadevan et al., 2008){" "}
            </div>
            <div>
              需要注意的是，PLS-DA或OPLS-DA更常见于代谢组学数据的分析中，对于一些微生物数据常出现的组间差异小、组内变异大(噪声大)的情况，二者的表现可能并不理想。此时，或许需要更为稳健和准确的手段，如下一小节提到的随机森林分析。因此，该方法并不是首选，但提供了一种分析的可能性。
            </div>
            <div>分析软件：R脚本，muma包</div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>随机森林分析</span>
          </div>
          <div className="introduce-content">
            <div>
              分别使用未抽平的ASV/OTU表，以及分类水平在门、纲、目、科、属的分类单元丰度表，调用q2-sample-classifier中的“classify_samples_ncv”函数进行巢式分层交叉检验分析。当最大分组样本数不少于12时，进行10倍交叉检验(10-fold
              cross-validations)；当最大分组样本数小于12且大于等于7时，进行5倍交叉检验；最大分组样本数小于7时，设置交叉检验倍数为该值减2。
            </div>
            {/* <div>
              LDA和OPLS-DA分析其实都可以归类为有监督的机器学习算法，当然在使用中，我们更强调了它们的物种重要性指标，即寻找标志物种。而寻找标志物种的目的之一就在于建立样本分类器。QIIME2就介绍了许多适用于多种组学数据的机器学习方法(machine-learning
              methods)，包括：ExtraTreesClassifier、LinearSVC、AdaBoostClassifier、SVC、GradientBoostingClassifier、KneighborsClassifier和RandomForestClassifier。这里我们选用默认的随机森林(Random
              Forests)(Breiman,
              2001)算法进行分析。随机森林是一种基于决策树(Decision
              tree)的经典高效的机器学习算法，属于非线性分类器(Non-linear
              classifier)，能够深入挖掘变量之间复杂的非线性相互依赖关系，对于经常呈现离散、不连续分布的微生物群落数据而言尤其适用，近几年已有研究证明这一算法能够对微生物群落样本进行有效、稳健且准确的分类(Yatsunenko
              et al.,
              2012)。(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。
            </div>
            <div>分析软件：QIIME2 (2019.4)</div>
            <div>
              分析步骤：分别使用未抽平的ASV/OTU表，以及分类水平在门、纲、目、科、属的分类单元丰度表，调用“qiime
              sample-classifier
              classify-samples-ncv”命令进行巢式分层交叉检验分析。当最大分组样本数不少于12时，进行10倍交叉检验(10-fold
              cross-validations)；当最大分组样本数小于12且大于等于7时，进行5倍交叉检验；最大分组样本数小于7时，设置交叉检验倍数为该值减2。
            </div>
            <div>
              QIIME2建议样本数不少于50个时，方可用于构建具有现实意义的分类器模型(如用于医学诊断)，因此不作为标准分析内容。当总样本数少于50个时，我们建议仅作为标志物种的查找手段，而分类器准确性容易过拟合而不具有现实参考价值，因此，我们默认不参照QIIME2教程(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://docs.qiime2.org/2019.7/tutorials/sample-classifier/"
              >
                https://docs.qiime2.org/2019.7/tutorials/sample-classifier/
              </a>
              )
              进行训练数据集和测试数据集的划分，而是进行巢式分层交叉检验分析，以便依据所有样本输出物种(ASV/OTU或taxa)的重要性得分。
            </div>
            <div>
              该分析的结果文件包括：accuracy_results.qzv
              (模型准确率)，feature_importance.qza/feature_importance.qzv
              (物种重要性打分)以及predictions.qza/predictions.qzv
              (样本预测情况)。其中样本预测情况(predictions.qzv)展示了模型在交叉检验过程对测试集样本的分组预测情况，可自行将qzv拖入
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://view.qiime2.org/"
              >
                https://view.qiime2.org/
              </a>
              相应区域查看(以下不作赘述)。
            </div>
            <div>
              文件feature_importance.qza/feature_importance.qzv给出了相应ASV/OTU或物种对于模型的重要性打分，可自行将qzv拖入
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://view.qiime2.org/"
              >
                https://view.qiime2.org/
              </a>
              相应区域查看。为了更直观得展示物种的重要性排序，可绘制带柱状图的热图。
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AnalysisIntroduce;
