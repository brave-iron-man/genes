import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";

const CompositionIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent
        firstTitle="物种组成分析"
        secondTitle="物种组成分析介绍"
        // detail={{ ...this.props.param_data.callbackParams }}
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分类单元数统计</span>
          </div>
          <div className="introduce-content">
            <div>
              通过对抽平后的ASV/OTU表格进行统计，可以获得每个样本中的微生物群落在各分类水平的具体组成表。通过该表，首先可以计算不同样本在各分类水平所含有的分类单元的数目。
            </div>
            <div>分析软件：自编perl脚本。</div>
            <div>
              分析步骤：依据序列物种分类学注释的结果以及选择的样品，统计这些样本的物种注释结果中域、门、纲、目、科、属、种七个分类水平各自含有的分类单元的数量。注意，统计的数目中已去除了包含unclassifed，uncultured，uncultivated，unknown，metagenome等字段的分类单元。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分类学组成分析</span>
          </div>
          <div className="introduce-content">
            <div>
              物种组成的堆叠柱状图或简称柱状图是最常用的表征多样本物种组成情况的手段。通过对去除singleton后的特征表进行统计，实现各样本在门、纲、目、科、属、种六个分类水平上的组成分布的可视化，并以柱状图呈现分析结果。
            </div>
            <div>分析软件：QIIME2 (2019.4)；自编perl脚本等。 </div>
            <div>分析步骤：调用“qiime taxa barplot”命令，进行绘图。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>分类等级树图</span>
          </div>
          <div className="introduce-content">
            <div>
              以上方法都是在分别选取一个分类水平展示相应分类单元的组成情况，那么如何才能同时展示所有分类单元的组成情况呢？
            </div>
            <div>
              最早，我们采用层级树图配合饼图的形式展示每个水平下的组成情况（详见线下旧版报告），这种形式对于物种组成较为复杂的项目，往往无法通过有限的画幅展示样本的分类学全貌。
            </div>
            <div>
              近来，我们关注到了Science杂志上一篇题为“Pathogen-induced
              activation of disease-suppressive functions in the endophytic root
              microbiome”的文章(Carrión etal.,
              2019)，它的第一幅主图使用了圈堆积图(circle packing
              chart)的形式来展示微生物群落的分类学构成，非常直观且生动，试想再辅以饼图，就可以同时展示不同分类学单元在不同分组中的组成比例了。
            </div>
            <div>分析软件：R语言，ggraph，ggplot2包等。</div>
            <div>
              分析步骤：以树图(Treemap;
              圈堆积图是其中一种具体形式)的形式，绘制微生物分类等级树并将每个ASV或OTU的分组的丰度数据以饼图的形式添加到图中。此外，也可选定具体的水平学水平，通过对ASV或OTU圆点的不同着色来强调该水平下微生物的分类学组成情况。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>PhyloTree进化树图</span>
          </div>
          <div className="introduce-content">
            <div>
              除了通过树图的形式来展示分类学组成形成，还可以使用ggtree作进化树来展示各ASV/OTU在进化树中的位置,以及相互间的进化距离，并通过热图和柱状图等反映它们的组成与丰度、分类学等信息。
            </div>
            <div>分析软件：R语言，ggtree，phyloseq等R包。</div>
            <div>
              分析步骤：
              我们推荐在进行绘图之前，先对ASV特征序列或OTU代表序列进行合并、过滤以简化图形，主要分三种方式：1)
              按照分类单元进行合并（采用R语言phyloseq包tax_glom功能），即具有相同分类单元注释的tips合并为一个tip（选择其中一个tip作为代表）；2)
              按照进化距离进行合并(采用R语言phyloseq包tip_glom功能)，即进化距离小于一定阈值的tips合并为一个tip（选择其中一个tip作为代表）；3)
              按照丰度对物种进行排序，在进化树图中保留排名前n的物种。当然，也可以不合并分支直接作图。相关绘图方法可参考ggtree的绘图说明文档（https://yulab-smu.github.io/treedata-book）。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Krona物种组成图</span>
          </div>
          <div className="introduce-content">
            <div>
              此外，还可以使用Krona软件(
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/marbl/Krona/wiki"
              >
                https://github.com/marbl/Krona/wiki
              </a>
              )进行群落分类学组成的交互展示(Ondov et al., 2011)。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompositionIntroduce;
