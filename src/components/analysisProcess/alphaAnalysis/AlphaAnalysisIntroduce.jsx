import React, { Component } from "react";
import { Icon } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";

class AlphaAnalysisIntroduce extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="Alpha多样性分析介绍"
        />
        <div className="analysis-content">
          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>Alpha多样性分析</span>
            </div>
            <div className="introduce-content">
              <div>
                生态学家使用alpha多样性和beta多样性指数，分别表征物种在生境内和生境间的多样性，以综合评价其总体多样性(Whittaker，1972；Whittaker，1960)。这里我们先分析alpha多样性。alpha多样性是指局部均匀生境下的物种在丰富度(richness)、多样性(diversity)和均匀度(evenness)等方面的指标，也被称为生境内多样性(within-habitat
                diversity)。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>Alpha多样性指数图</span>
            </div>
            <div className="introduce-content">
              <div>
                为了能较为全面的评估微生物群落的alpha多样，本流程以Chao1 (Chao,
                1984)和Observed species指数表征丰富度，以Shannon (Shannon,
                1948a, b)和Simpson (Simpson, 1949)指数表征多样性，以Faith’s PD
                (Faith, 1992)指数表征基于进化的多样性，以Pielou’s evenness
                (Pielou, 1966)指数表征均匀度，以Good’s coverage (Good,
                1953)指数表征覆盖度。对这些alpha多样性指数的计算方法可参见附表11，或详见
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="http://scikit-bio.org/docs/latest/generated/skbio.diversity.alpha.html#module-skbio.diversity.alpha"
                >
                  http://scikit-bio.org/docs/latest/generated/skbio.diversity.alpha.html#module-skbio.diversity.alpha
                </a>
                。
              </div>
              <div>分析软件： QIIME2 (2019.4)</div>
              <div>
                分析步骤：使用未抽平的ASV/OTU表，调用“qiime diversity
                alpha-rarefaction”命令，设置参数“--p-steps 10 --p-min-depth 10
                --p-iterations
                10”，即最小抽平深度为10，参数“--p-max-depth”设为全体样本中最低测序深度样本序列量的95%，再在这一深度与最小深度之间均匀选取10个深度值，每个深度值抽平10次，计算以上指数。默认选取最大抽平深度时的得分平均值作为alpha多样性指数。
              </div>
              <div>
                生态学家使用alpha多样性和beta多样性指数，分别表征物种在生境内和生境间的多样性，以综合评价其总体多样性(Whittaker，1972；Whittaker，1960)。这里我们先分析alpha多样性。alpha多样性是指局部均匀生境下的物种在丰富度(richness)、多样性(diversity)和均匀度(evenness)等方面的指标，也被称为生境内多样性(within-habitat
                diversity)。
              </div>
              <div>
                对于有分组的样本(每组样本数≥3)，也可使用R脚本将上表中数据绘制成箱线图，以直观地展示不同样本组之间的alpha多样性差异，并可通过Kruskal-Wallis秩和检验和dunn’test作为事后检验，验证差异的显著性(两组样本时Kruskal-Wallis检验与wilcoxon检验等价)。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>稀疏曲线</span>
            </div>
            <div className="introduce-content">
              <div>
                显然，alpha多样性指数的大小是与使用的ASV/OTU表的抽平深度有关，为了探究样本alpha多样性随抽平深度的变化趋势，可绘制稀疏曲线(Rarefaction
                Curve)。稀疏曲线是生态学领域的一种常用方法，通过从每个样本中随机抽取一定数量的序列(即在不超过现有样本测序量的某个深度下进行重抽样)，可以预测样本在一系列给定的测序深度下，所可能包含的物种总数及其中每个物种的相对丰度(Heck
                et al., 1975; Kemp and Aller,
                2004)。因此，通过绘制稀疏曲线，还可以在相同的测序深度下，比较不同样本中ASV/OTU数的多少，从而在一定程度上衡量每个样本的多样性高低。
              </div>
              <div>分析软件：QIIME2 (2019.4)</div>
              <div>
                分析步骤：在2.3.1分析过程中由“qiime diversity
                alpha-rarefaction”命令产生alpha-rarefaction.qzv文件(关于QZV文件的介绍与使用请见附录)。通过将该文件拖入{" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://view.qiime2.org/"
                >
                  https://view.qiime2.org/
                </a>
                ，可实现可视化。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>物种累积曲线</span>
            </div>
            <div className="introduce-content">
              <div>
                物种累积曲线(Species accumulation
                curves)与稀疏曲线类似，用于衡量和预测群落中物种丰富度随样本量扩大而增加的幅度，被广泛用于判断样本量是否足够并估计群落丰富度(Chao
                and Shen,
                2004)。一般而言，在样本量较少时，随着新样本的加入，将有较大可能性发现大量的新物种，此时曲线将呈现急剧上升的形态；当样本量已经较大时，此时群落中的ASV/OTU总数将不再随着新样本的加入而显著增加，曲线也将趋于平缓。因此，可以利用物种累积曲线判断样本量是否足够大：若曲线始终保持上升趋势，则表明样本量不足，需要扩大采样规模；反之，则表明样本量已足以反映群落的物种组成(建议在样本量不低于10个时分析)。
              </div>
              <div>分析软件：R脚本，vegan包</div>
              <div>
                方法步骤：使用R脚本，对ASV/OTU丰度矩阵中每个样本所对应的ASV/OTU总数绘制Specaccum物种累积曲线。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>丰度等级曲线</span>
            </div>
            <div className="introduce-content">
              <div>
                与稀疏曲线不同，丰度等级曲线(Rank abundance
                curve)将每个样本中的ASV/OTU按其丰度大小沿横坐标依次排列，并以各自的丰度值为纵坐标，用折线或曲线将各ASV/OTU互相连接，从而反映各样本中ASV/OTU丰度的分布规律(详见{" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://en.wikipedia.org/wiki/Rank_abundance_curve"
                >
                  https://en.wikipedia.org/wiki/Rank_abundance_curve
                </a>
                )。对于微生物群落样本，该曲线可以直观地反映群落中高丰度和稀有ASV/OTU的数量。
              </div>
              <div>分析软件：R脚本，ggplot2包</div>
              <div>
                分析步骤:将每个样本的ASV/OTU按其丰度从大到小沿横坐标依次排列后，将丰度值经Log2对数转换作为纵坐标，在R软件中编写脚本绘制各样本及各样本组的丰度等级曲线。
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
export default AlphaAnalysisIntroduce;
