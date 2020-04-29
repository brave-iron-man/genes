import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";

const BetaAnalysisIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent
        firstTitle="Beta多样性分析"
        secondTitle="Beta多样性分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Beta多样性分析</span>
          </div>
          <div className="introduce-content">
            <div>
              Beta多样性是指沿着环境梯度变化的不同群落之间，物种组成的相异性或物种沿环境梯度的更替速率，因此也被称为生境间多样性(between-habitat
              diversity)。可通过主坐标分析(Principal coordinate
              analysis，PCoA)，非度量多维尺度分析(Nonmetric Multidimensional
              scaling，NMDS)等非约束排序手段对多维的微生物数据进行降维，并通过对样本在连续排序轴的分布，展示数据变化的主要趋势；同时也可通过聚类分析(Clustering
              analysis)的手段识别环境中不连续对象的子集，对数据进行分类。
            </div>
          </div>
        </div>
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>距离矩阵与PCoA分析</span>
          </div>
          <div className="introduce-content">
            <div>
              关于qzv得描述： 使用抽平后的ASV/OTU表，调用“qiime diversity
              core-metrics-phylogenetic”命令，计算四种差异距离矩阵，并对这些距离矩阵做
              PCoA分析，输出QZV文件。将QZV文件拖入https://view.qiime2.org/相应区域可实现可视化，结果如下：
            </div>
            <div>
              关于交互图得描述：
              可使用R脚本将在R中进行PCoA分析，并将结果绘制成二维散点图
            </div>
            {/* <div>
              Beta多样性指数聚焦于不同生境间多样性的比较，也就是样本间的差异。事实上，每一个物种(ASV/OTU)在两个样本之间差异，即是反映这两个样本间群落差异的一个维度。而由于群落中物种的数量往往非常巨大，样本间群落的差异往往是多维度的，难以进行直接比较。此时，就需要相关算法对这个多维数据进行降维。不同的Beta多样性距离，其实就是采用了不同的算法(利用样本中物种(ASV/OTU)的丰度信息，特征/代表序列间的进化关系等)，来将多维度的物种数据降成一维数据——样本差异距离，从而在不同的角度表征这两个样本间的群落差异。常用的beta多样性距离如Jaccard距离(Jaccard，1908)，Bray-Curtis距离(Bray
              and Curtis, 1957)，unweighted UniFrac距离(Lozupone and Knight,
              2005)和weighted UniFrac距离(Lozupone and Knight,
              2005)等。对这些距离的介绍可参见附表12。
            </div>
            <div>
              每一对样本都可以计算这样的差异距离，便形成了样本差异距离矩阵(distance
              matrix)。随着样本数的增加，这个距离矩阵的维度也不断增大。这时就需要使用排序(ordination)的方法来将这些样本在一个可视的低维空间(通常是二维)重新排列，使得空间内样本点之间的距离能够最大程度地反映距离矩阵中的样本差异距离。常见的排序方法包括非约束排序和约束排序(典范排序)。
            </div>
            <div>
              主坐标分析(Principal coordinates
              analysis，PCoA)便是一种最经典的非约束排序(Classical
              Multidimensional Scaling，cMDScale)分析方法(Ramette,
              2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal
              analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。
            </div>
            <div>分析软件：QIIME2 (2019.4)</div>
            <div>
              分析步骤：使用抽平后的ASV/OTU表，调用“qiime diversity
              core-metrics-phylogenetic”命令，计算四种差异距离矩阵，并对这些距离矩阵做
              PCoA分析，输出QZV文件。将QZV文件拖入
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://view.qiime2.org/"
              >
                https://view.qiime2.org/e
              </a>
              相应区域可实现可视化。
            </div>
            <div>
              也可使用R脚本将在R中进行PCoA分析，并将结果绘制成二维散点图。
            </div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>NMDS分析</span>
          </div>
          <div className="introduce-content">
            <div>
              使用R脚本对各个距离矩阵分别进行NMDS分析，并通过二维排序图描述群落样本的结构分布。
            </div>
            {/* <div>
              非量度多维尺度分析(NMDS)与上述PCoA分析类似，也是通过对样本距离矩阵作降维分解，简化数据结构，从而在特定距离尺度下描述样本的分布特征。与PCoA分析不同，NMDS分析不依赖于特征根和特征向量的计算，而是通过对样本距离进行等级排序，使样本在低维空间中的排序尽可能符合彼此之间的相似距离的远近关系(而非确切的距离数值)。因此，NMDS分析不受样本距离的数值影响，仅考虑彼此之间的大小关系，对于结构复杂的数据，排序结果可能更稳定。NMDS结果的应力值(Stress)越小越好，一般认为当该值小于0.2时，NMDS分析的结果较可靠(Legendre,
              1998)。
            </div>
            <div>分析软件：R脚本，vegan包，ggplot2包</div>
            <div>
              分析步骤:使用R脚本对各个距离矩阵分别进行NMDS分析，并通过二维排序图描述群落样本的结构分布
            </div> */}
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>层次聚类分析</span>
          </div>
          <div className="introduce-content">
            <div>
              如果说排序(ordination)的目的就在于寻找数据的连续性(通过连续的排序轴展示数据的主要趋势)，那么聚类分析的目的在于寻找数据的间断性。Beta多样性聚类分析中多采用层次聚类(Hierarchical
              clustering)的分析方法，以等级树的形式展示样本间的相似度，通过聚类树的分枝长度衡量聚类效果的好坏。与排序分析相同，聚类分析可以采用任何距离评价样本之间的相似度。常用的聚类分析方法包括非加权组平均法(Unweighted
              pair-group method with arithmetic
              means，UPGMA)、单一连接法(Single-linkage
              clustering)和完全连接法(Complete-linkage clustering)等等
            </div>
            <div>分析软件：R脚本，stat包，ape包</div>
            <div>
              分析步骤：使用R语言stat包的uclust函数，对四种距离矩阵采用UPGMA算法进行聚类分析，并使用R脚本进行可视化。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>组间差异分析</span>
          </div>
          <div className="introduce-content">
            <div>
              用4.1分析所获得的距离矩阵文件，通过python的scikit-bio计算，置换检验次数设为999，并分别设置检验方法为“permanova”，“anosim”，“permdisp”，调用PERMANOVA，Anosim和Permdisp算法检验各分组之间的差异显著性。通过R的vegan包计算，置换检验次数设为999，并分别设置检验方法为“adonis”，默认只计算本Treat的分组方式对距离矩阵方差的解释度(R2)及显著性(P)。
            </div>
            {/* <div>
              PCoA、NMDS等排序分析只是一种探索分析手段，并不是统计检验；对于排序图中呈现的分布规律，又或是聚类分析中所呈现的分组规律，我们需要使用检验手段进行验证。常用的有PERMANOVA，anosim和permdisp等，这里作简要介绍如下：
            </div>
            <div>
              PERMANOVA (Permutational multivariate analysis of
              variance)分析(McArdle and Anderson,
              2001)是基于置换检验的多元方差分析，它假设组内的样本比与组间的样本更相似。换句话说，它测试每个组的组内样本距离是否与组间的样本距离不同。通常使用R语言vegan包的adonis函数或adnois2函数调用该算法，因此有时也直接称为adonis分析。
            </div>
            <div>
              Anosim (Analysis of similarities)分析(Clarke, 1993; Warton et al.,
              2012)。是一种判别两组或多组样本之间是否存在显著差异的非参数检验方法。该方法认为如果两组样本在物种组成上确实不同，那么这些组之间的组成差异应该大于组内的不同。检验统计量R取值在-1和1之间，小于0时表示组内差异大于组间差异，大于0时表示组间差异大于组内差异。该方法使用差异矩阵中不同差异值的排名顺序来检验组间的差异是否显著大于组内差异，因而在方法上与
              NMDS 相对应，适合与NMDS搭配使用
            </div>
            <div>
              需要注意的是PERMANOVA分析(adnois)和anosim分析不仅对组间的分布的差异产生响应，它们也在一定程度上对离散效应产生响应，即该分析的显著性也可能来自组内样本距离的变化趋势在组间显著不同而导致(如需了解更多相关信息，请参考(Anderson
              and Walsh,
              2013))。而相比之下adnois对离散效应更不敏感，更加稳健，因此是差异检验的首选.
            </div>
            <div>
              一方面我们可以通过观察排序图来判断PERMANOVA和anosim分析的显著性是否来自样本的组间差异分布。另一方面，我们也可以使用Permdisp(Permutation
              test of multivariate homogeneity of groups
              dispersions)分析(Anderson et al.,
              2006)来检验分组离散性的多变量均质性。这个分析手段不关注样本组间的差异，而是检验不同样本组的组内方差之间是否存在显著差异，也就是组内样本的离散程度在不同组间是否有差异，因而可以作为以上两种方法的补充。
            </div>
            <div>分析软件：QIIME2 (2019.4)</div>
            <div>
              分析步骤：用2.4.1分析所获得的四个距离矩阵的QZA文件，通过“qiime
              diversity
              beta-group-significance”命令，参数--p-permutations设为默认值999，并分别设置--p-method参数为“permanova”，“anosim”，“permdisp”，调用PERMANOVA，Anosim和Permdisp算法检验各分组之间的差异显著性。分析产生的QZV文件可拖入
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://view.qiime2.org/"
              >
                https://view.qiime2.org/e
              </a>
              相应区域可实现可视化
            </div> */}
          </div>
        </div>

        {/* <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Adonis差异分析</span>
          </div>
          <div className="introduce-content">
            <div>
              在QIIME2中，adnois有专门的模块(qiime diversity
              adnois)，它可以同时接受多个变量同时进行检验；adonis分析除了可接受分类变量，还可连续变量进行检验，当使用连续变量进行分析时，其同时效果等同于使用非欧式距离的db-rda或capscale分析。此外，该分析模块还提供了方差解释度(R2)，因此本报告加入了该模块作为2.4.4差异分析部分的补充。{" "}
            </div>
            <div>分析软件：QIIME2 (2019.4)</div>
            <div>
              分析步骤：使用2.4.1分析所获得的距离矩阵的QZA文件，调用“qiime
              diversity
              adonis”命令，参数--p-permutations设为默认值999，默认只计算本Treat的分组方式对距离矩阵方差的解释度(R2)及显著性(P)。
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};
export default BetaAnalysisIntroduce;
