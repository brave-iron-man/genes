import React, { Component } from "react";
import { Icon } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";

class CompositionIntroduce extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="物种组成分析介绍"
        />
        <div className="analysis-content">
          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>分类单元数统计</span>
            </div>
            <div className="introduce-content">
              <div>
                通过对抽平后的ASV/OTU表格进行统计，可以获得每个样本中的微生物群落在各分类水平的具体组成表。通过该表，首先可以计算不同样本在各分类水平所含有的分类单元的数目。
              </div>
              <div>
                也可使用R脚本将上表中数据绘制成柱状图，以直观地展示不同样本各分类水平的分类单元数量
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>分类单元数统计</span>
            </div>
            <div className="introduce-content">
              <div>分析软件：QIIME2 (2019.4)；R语言ggplot2包等 </div>
              <div>
                分析步骤：调用“qiime taxa
                barplot”命令，使用去除singleton后的特征表，实现各样本在门、纲、目、科、属、种六个分类水平上的组成分布的可视化，并以柱状图呈现分析结果。{" "}
              </div>
              <div>同时，也可编写R脚本，在特定分类水平下绘制柱状图。</div>
              <div>
                同时，可使用组均物种丰度表，以相同的方法实现各分组的物种组成可视化；组均物种丰度表是先对各个物种的组内样本丰度值进行归一化后，再求样本平均值所得的表格。分组合并和未合并的可视化结果分别放置在名为ungrouped和grouped文件夹中。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>分类等级树图</span>
            </div>
            <div className="introduce-content">
              <div>
                以上方法都是在分别选取一个分类水平展示相应分类单元的组成情况，那么如何才能同时展示所有分类单元的组成情况呢？
              </div>
              <div>
                一种方法是使用R语言的ggtree包，绘制微生物分类等级树并将每个taxa节点的分组的丰度数据以饼图的形式添加到图中。由于一些样本中的分类单元极多，我们默认设置相对丰度0.1%，0.5%，0.05%为阈值，只展示同分类水平下相对丰度大于这些阈值的taxa节点。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>GraPhlAn进化树图</span>
            </div>
            <div className="introduce-content">
              <div>
                同时，还可以使用GraPhlAn工具(Asnicar et al.,
                2015)，展示样本总体中的各ASV/OTU在进化树中的位置，同时以不同颜色区分各分类单元，并通过热图和柱状图等反映它们的分布与丰度信息。默认只画出所有样本中相对丰度在0.01%以上的ASV/OTU。
              </div>
            </div>
          </div>

          <div className="modal-content">
            <div className="introduce-title">
              <Icon type="folder" />
              <span>Krona物种组成图</span>
            </div>
            <div className="introduce-content">
              <div>分析软件：KronaTools (v2.7)</div>
              <div>
                分析步骤：使用Krona软件 ({" "}
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://github.com/marbl/Krona/wiki"
                >
                  https://github.com/marbl/Krona/wiki
                </a>
                )进行群落分类学组成的交互展示(Ondov et al.,
                2011)。相比于上述两种方法，Krona不仅可以对样本分类学组成进行可视化分析，更侧重于数据的交互展示。
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default CompositionIntroduce;
