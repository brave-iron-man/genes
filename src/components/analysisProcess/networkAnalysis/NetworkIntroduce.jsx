import React from "react";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import { IconFont } from "../../common/IconFontComponent";

const NetworkIntroduce = () => {
  return (
    <div className="analysis-container">
      <HeaderComponent firstTitle="关联网络分析" secondTitle="分析介绍" />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>简介</span>
          </div>
          <div className="introduce-content">
            <div>
              基于微生物成员之间相互关系的网络推断分析(network
              analysis)也是微生物群落分析的一种常见手段(Faust and Raes,
              2012)。此类分析的根本目的是通过关联分析的方法，寻找特定微生物群落在时空变化，环境过程驱动下所呈现的共现(Co-occurrence)或互斥(Co-exclusion)的固有模式，从而尝试探究以下科学问题：1)
              该微生物类群是否存在特定的模块单元以完成特定的生态功能？2)
              否是存在关键物种(keystone)其变化足以撬动整个群落的组成变化？3)
              不同的环境因子、环境过程是否导致了该群落物种装配(assembly)的差异。
            </div>
            <div>
              一般来说，在微生物生态学的关联网络图中，每个点可称为一个node(或vertex)，它可以代表群落中的一个ASV/OTU,又或是一个分类单元；两个点之间的连接线可称为edge，代表所连接的两个点之间的正相关或负相关的分布趋势
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>关联网络的构建</span>
          </div>
          <div className="introduce-content">
            <div>
              分析软件：R脚本，SparCC，igraph包，ggraph包，RMThreshold包，gephi，Cytoscape等
            </div>
            <div>
              分析步骤：默认采用ASV/OTU在本项目所有样本中的丰度数据，过滤掉序列总数少于10，出现样本数少于5个的ASV/OTU,采用SparCC算法，构建相关性矩阵，使用随机矩阵理论确定相关性数值的过滤阈值，再采用igraph的构建关联网络。然后对本Treat采用igraph的induced_subgraph功能，依据本Treat中ASV/OTU的有无情况，构建子关联网络(如下图所示)。同时去掉负相关数据以构建共现网络(即去掉负相关连线)，再采用igraph的“multi-level
              modularity optimization
              algorithm”算法对该共现网络进行模块化切割，并计算模块化指数，使用ggraph包进行可视化如下(如下图所示)；同时生成.gml文件可导入gephi软件(Bastian,
              2009)和Cytoscape软件(Shannon et al., 2003)供其他个性化的操作。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>拓扑指数与hubs物种</span>
          </div>
          <div className="introduce-content">
            <div>
              微生物生态学研究中，常常会使用到关联网络的拓扑指数，这里我们计算了常见的网络水平和节点水平拓扑指数以供此类研究需求
            </div>
            <div>分析软件：R脚本，igraph包 </div>
            <div>
              分析步骤：使用R包igraph，计算构建的共现网络的拓扑特征(Csardi,
              2006)。这些拓扑学指数的具体含义与计算方法见附录表1。为表征各水稻土样本间微生物相关网络的拓扑学特征差异，依据每个样本中检出的OTU，使用R包igraph中的subgraph函数过滤P-network以获得对应于各样本的子网络。使用R包igraph，计算各样本子网络的图形水平拓扑学指数。
            </div>
            <div>
              在自然界或人类社会中，绝大多数的网络都可以基于他们的拓扑结构分为随机网络、非随机网络、无尺度网络(或无标度网络)、小世界网络等。网络中某个节点与其他节点的连接数，称为这个节点的度(degree)。在随机网络中，节点的度服从泊松(poisson)分布。小世界网络的度分布与随机网络相似，但它具有更高的高集聚系数(Clustering
              Coefficient)。而在无尺度网络中，节点的度服从幂律分布(power-law)：多数节点可通过较短路径联系。现实世界里，一部分的微生物网络的度常呈现幂律分布规律，属于无尺度网络，而另一部则符合小世界网络的特征。不同的网络类型具有不同的群落结果特点：如小世界网络非常稳定，而无尺度网络则同时显现出对于随机故障的鲁棒性和对于针对性攻击的脆弱性。
            </div>
            <div>
              因此，首先可以通过节点度的分布初步判断网络的类型。同时，我们也提供了基于样本的子网络的拓扑指数列表。此外，我们还提供了节点水平的拓扑指数列表，具体结果请查看2.6.2_topology/node_topo_list.xls。对这些指数的其中一个应用便是寻找关键物种(hubs
              or Keystone
              species)，常用的用来指示关键物种的拓扑指数如betweenness centrality
              score、PageRank score等。这里我们使用一种通过Zi、Pi
              score值进行查找关键物种的方法。Zi值指的是within-module
              connectivity，而Pi指的是among-module
              connectivity。我们使用前文模块化分析的结果，计算各节点的Zi，Pi值，并做散点图
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>优势物种子网络展示</span>
          </div>
          <div className="introduce-content">
            <div>
              一部分研究可能只关注网络中的优势物种，因此可以依据节点(ASV/OTU)的丰度，提取平均丰度前50(默认值)的节点构建优势物种子网络，并依据不同的研究目的，对节点使用不同的填充或着色方式。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkIntroduce;
