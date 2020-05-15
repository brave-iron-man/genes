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
              探究了微生物群落组成上的差异(即beta多样性)，我们还需要知道这些差异主要是由哪些物种的差异分布所导致的。可借助多种方法进行分析。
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
              为研究不同的样本(组)间有哪些物种是共有的，哪些是独有的，使用花瓣图或韦恩图(Venn;
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://en.wikipedia.org/wiki/Venn_diagram"
              >
                https://en.wikipedia.org/wiki/Venn_diagram
              </a>
              )来进行群落分析。使用ASV/OTU丰度表制作韦恩图，根据其在各样本(组)间的有无情况分别统计各个集合的成员数，也就是各个分组独有的，以及组间共有的ASV/OTU的个数(注意不是丰度值)
            </div>
            <div>分析软件：R脚本，VennDiagram包。</div>
            <div>
              分析步骤：默认采用ASV/OTU在所有样本中的丰度数据，每个分组作为一个集合，按样品的分组情况统计每个集合中的成员（ASV/OTU），并计算各个集合之间的关系。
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
              为了进一步比较样本间的物种组成差异，实现对各样本的物种丰度分布趋势的展示，可以使用热图进行物种组成分析。我们默认使用平均丰度前50位的属的丰度数据绘制热图。热图的横、纵坐标可以按照特定的顺序进行的排列，如样本的采集时间等进行排序；也可根据样本间或者样本间的相关性绘制聚类树排序，即绘制聚类热图。
            </div>
            <div>分析软件：R语言，pheatmap包等 </div>
            <div>
              分析步骤：使用R脚本计算各样本以及各分类单元的聚类结果，以交互图的形式呈现
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>PCA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              在Beta多样性分析一章中，我们提到了PCoA相比于PCA更适合于生态数据的排序，这主要是由于微生物数据一般来说都非常复杂，物种(ASV/OTU)数远多于样本数，且常呈“长尾分布”，即高丰度物种较少，而大多数物种的丰度都极低；而PCA分析是基于物种丰度矩阵(欧式距离；PCoA分析则是基于样本距离矩阵)做降维处理的(Ramette,
              2007)，因此，物种数越多(维度越高)，其损失的信息就越多(特别是那些低丰度物种的差异信息)。然而相比于样本中的ASV/OTU数目，在特定分类水平下(如属)的物种数就减少很多了；这时，对于物种组成相对简单的研究样本(不建议特别复杂的样本使用，如土壤等)，我们或许可以尝试使用PCA分析，这一最常见的排序分析方法来展示样本(组)间的物种丰度组成差异。
            </div>
            <div>
              PCA分析设法将样本间的众多物种差异特征重新做线性组合，导出少数几个相互无关的的综合指标，使其尽可能多地保留原本的信息；这些指标便称为主成分。将主成分对原始数据中样本差异的解释比例排序，便得到了第一、二、三……主成分。依据各样本在这些主成分指标上的得分对其进行排序，便可以量化展示样本间物种组成的差异程度。
            </div>
            <div>分析软件：R语言</div>
            <div>
              分析步骤：使用R脚本计算各样本以及各分类单元的主成分坐标得分或载荷值，并以交互图的形式呈现。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>MetagenomeSeq分析</span>
          </div>
          <div className="introduce-content">
            <div>
              样本(组)间的物种组成的差异并不是意味着所有物种组分的差异，而往往是一部分组分的差异分布。而这些差异的组分，又具体表现在不同的分类水平上。一般而言，对于本身环境类型迥异或是时空分布距离极大的样本(组)，那么它们可能在门、纲等水平就已经体现出了显著的差异；而对于本身环境类型相同、时空分布相近的样本(组)，它们之间的组成差异可能就仅限于ASV/OTU水平或是种、属水平，而在门、纲等分类水平上不具有或少有显著的差异性。所以，我们可以首先尝试寻找样本组间在统计上具有显著差异的ASV/OTU，再尝试找出这些差异ASV/OTU在不同分类水平上是否具有富集的趋势。这里使用了metagenomeSeq方法对样本组进行两两比较(默认)。该方法避免了数据稀疏(Rarefaction)过程对结果准确性的影响，特别适用于具有稀疏性的微生物组成数据。我们进一步通过曼哈顿图(Manhattan
              plot)展示metagenomeSeq的分析结果。使用曼哈顿图展示差异ASV/OTU并结合分类学注释，相比于其他方式，不仅可以展示数据全貌，又能快速找到目标ASV/OTU，同时又可以获知目标的具体分类位置和显著程度，并尝试发掘差异物种的分类学特征或规律。因此，近些年曼哈顿图在扩增子测序、宏基因组等领域，开始受到广泛关注(Zgadzaj,
              R., et.al.,
              2016)。这种展示更适合于物种组成复杂的样本，如土壤、底泥等。
            </div>
            <div>分析软件：R脚本，metagenomeSeq包等。</div>
            <div>
              分析步骤：使用未抽平的ASV/OTU表，选取上调组和对照组，按照metagenomeSeq的教程示例，调用fitFeatureModel函数使用zero-inflated
              log-normal
              model对每个ASV/OTU的分布进行拟合，并使用该模型的拟合结果判别差异的显著性。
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
              LEfSe的分析结果包括三部分，分别是显著差异物种LDA值分布柱状图，用以展示每个组内显著富集的物种(注意不显示显著下调的)及其重要性程度；物种分类学分枝图(Cladogram)，用以展示在各组样品中标志物种的分类学层次分布；组间丰度柱状图，用以展示标志物种在不同分组样品中的具体分布情况。这些展示更适合于物种组成相对简单、差异物种适量的样本，如动物和人体的肠道样本等。{" "}
            </div>
            <div>分析软件：Python LEfSe包，R语言，ggtree包等。</div>
            <div>分析参数：</div>
            <div>
              1. 比较策略：one-against-all(less
              strict)，对于通过Kruskal-Wallis检验呈显著多组差异的物种，找出其丰度最高的组（组的丰度为组内样本丰度的中位值），若该组的丰度比其他任意一组的丰度都高，则成为待验差异物种；all-against-all(more
              strict)，对于通过Kruskal-Wallis检验呈显著差异的物种，若所有分组的丰度都不同（同为0也认为相同），则成为待验差异物种。
            </div>
            <div>
              2.
              Wilcoxon检验：在找出待验差异物种后，可选择使用Wilcoxon检验组间差异的显著性，检验的策略与比较策略保持一致，显著的物种即为差异物种；也可选择不使用检验，直接将该物种未作为差异物种。如果组内样本较少（如只有3-5个），可考虑跳过Wilcoxon检验的步骤。注：已对LEfSe参数进行调整，最小Wilcoxon样本要求设置为3（亦为最低分析要求），即只要选择了该Wilcoxon检验，该检验步骤都会发生。
            </div>
            <div>
              3.
              LDA阈值：对找出的差异物种进行LDA分析来估算每个差异组分（差异物种）丰度对组间差异的效应量大小，可设置一定阈值，只有通过该阈值的差异物种才认为是标志物种（biomarker）
            </div>
            <div>
              4.
              二级分组：对于一些研究，除了分组对样本组分存在影响外，还存在着时间、空间、批次效应等不可避免的因素或影响。为了去除这些效应的影响，或是验证在这些效应下标志物种依旧稳健，可以尝试添加二级如：一级分组是性别，二级分组是年龄；一级分组是土壤类型，二级分组是所处的地理区域。
            </div>
            <div>
              5.
              二级分组的比较和检验方式：当添加了二级分组后，前面的比较步骤和检验步骤，默认只在一级分组中具有相同二级分组名的子样本组中进行，即为一次子比较（比较策略依旧有两种）和子检验（检验方式依旧与比较方式保持一致）；但只有所有的子比较和子检验的结果一致且显著，才能认为该物种为差异物种；更严格的方式则是不考虑二级分组名是否相同，将一级分组中的每个二级分组都与其他以及分组中的二级分组进行比较（比较策略依旧有两种）和检验（检验方式依旧与比较方式保持一致）。一般情况下，推荐使用前一种策略，如：比较肠道微生物差异，一级分组为性别（男、女），二级分组为年龄（老、中、青）；宽松的比较和检验方式是，分别比较老年、中年、青年中男性样本和女性样本的物种差异，结果一致的再分别进行检验，显著的即为差异物种。当然，如果是要找到男女肠道的最稳健标志物种，即不论男女间的年龄是否存在大跨度，都是保持差异的物种，那么这时可以采用严格的比较和检验策略。
            </div>
            <div>
              6.
              丰度过滤阈值：在进行LEfSe分析之前，先会进行数据的归一化，这里是将样本的组成数据都转化为每个样本总丰度为1000000；之后，可以通过设置比例阈值，去掉部分低丰度物种，0.001即代表去掉丰度比例低于0.001的物种。
            </div>
            <div>
              7.
              数据处理：可将物种在各样本中的丰度平均值作为该物种的丰度值，用于进行过滤或可视化（分支图中圆点大小）；也可将物种在各组中的丰度（组的丰度为组内样本丰度的平均值）的平均值作为该物种的丰度值。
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
              寻找标志物的过程，其实就是模式识别的过程。之前介绍的PCA、层次聚类等分析方法，其实就属于无监督的模式识别方法。这里我们再介绍有监督的模式识别方法，即通过某种已知的样本关系(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。{" "}
            </div>
            <div>
              PLS-DA (Partial Least Squares Discriminant
              Analysis)分析是目前组学数据分析中最常使用的模式识别方法方法之一。它通过寻找物种丰度矩阵和给定的分组信息的最大协方差，从而在新的低维坐标系中对样本排序。OPLS-DA
              (Orthogonal Partial Least Squares Discriminant
              Analysis)分析是组学数据分析中另一常用方法，它是将正交信号校正(orthogonal
              signal correction,
              OSC)与PLS结合并对PLS进行修正，以过滤无直接关系的变化，使生成的结果更清晰明了。如果说，PCA分析在排序空间中展示的是样本间的总物种丰度组成差异，那么PLS-DA和OPLS-DA分析则是在排序空间中只展示样本在组间的物种丰度组成差异的部分。对于组内方差存在显著差异的样本组，OPLS-DA的效果可能优于PLS-DA
              (Mahadevan et al., 2008)
            </div>
            <div>
              需要注意的是，PLS-DA或OPLS-DA更常见于代谢组学数据的分析中，对于一些微生物数据常出现的组间差异小、组内变异大(噪声大)的情况，二者的表现可能并不理想。此时，或许需要更为稳健和准确的手段，如下一小节提到的随机森林分析。因此，该方法并不是首选，但提供了一种分析的可能性。
            </div>
            <div>分析软件：R语言，muma包等。</div>
            <div>
              分析步骤：使用R脚本计算各样本以及各分类单元的主成分坐标得分或载荷值，并以交互图的形式呈现
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>随机森林分析</span>
          </div>
          <div className="introduce-content">
            <div>
              LDA和OPLS-DA分析其实都可以归类为有监督的机器学习算法，当然在使用中，我们更强调了它们的物种重要性指标，即寻找标志物种。而寻找标志物种的目的之一就在于建立样本分类器。QIIME2就介绍了许多适用于多种组学数据的机器学习方法(machine-learning
              methods)，包括：ExtraTreesClassifier、LinearSVC、AdaBoostClassifier、SVC、GradientBoostingClassifier、KneighborsClassifier和RandomForestClassifier。这里我们选用默认的随机森林(Random
              Forests)(Breiman,
              2001)算法进行分析。随机森林是一种基于决策树(Decision
              tree)的经典高效的机器学习算法，属于非线性分类器(Non-linear
              classifier)，能够深入挖掘变量之间复杂的非线性相互依赖关系，对于经常呈现离散、不连续分布的微生物群落数据而言尤其适用，近几年已有研究证明这一算法能够对微生物群落样本进行有效、稳健且准确的分类(Yatsunenko
              et al., 2012)。
            </div>
            <div>分析软件：qiime2（2019.4）。</div>
            <div>
              分析步骤：默认使用未抽平的ASV/OTU表，或使用据此产生的分类水平在门、纲、目、科、属的分类单元绝对丰度表，调用q2-sample-classifier中的“classify_samples_ncv”函数进行随机森林分析以及巢式分层交叉检验。当最大分组样本数不少于12时，进行10倍交叉检验(10-fold
              cross-validations)；当最大分组样本数小于12且大于等于7时，进行5倍交叉检验；最大分组样本数小于7时，设置交叉检验倍数为该值减2。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AnalysisIntroduce;
