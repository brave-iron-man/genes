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
              一般来说，在微生物生态学的关联网络图中，每个点可称为一个node(或vertex)，它可以代表群落中的一个ASV/OTU,又或是一个分类单元；两个点之间的连接线可称为edge，代表所连接的两个点之间的正相关或负相关的分布趋势。{" "}
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>关联网络的构建</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本，SparCC，igraph包，RMThreshold包等</div>
            <div>
              分析步骤：默认采用ASV/OTU在本项目所有样本中的丰度数据，过滤掉序列总数少于10，出现样本数少于5或者[总样本数*0.2]的ASV/OTU,采用SparCC算法，构建相关性矩阵，使用随机矩阵理论确定相关性数值的过滤阈值，再采用igraph构建关联网络。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>关联网络的绘制</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本，igraph包，ggraph包，gephi，Cytoscape等</div>
            <div>
              分析步骤：去掉当前关联网络的负相关数据以构建共现网络(即去掉负相关连线)，再采用igraph的“multi-level
              modularity optimization
              algorithm”算法对该共现网络进行模块化切割。然后采用igraph的induced_subgraph功能，依据节点(ASV/OTU)的丰度，提取平均丰度前100(默认值)的节点构建优势物种子网络，最后使用ggraph包进行可视化；同时生成.gml文件可导入gephi软件(Bastian,
              2009)和Cytoscape软件(Shannon et al., 2003)供其他个性化的操作。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>拓扑指数</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本，igraph包 </div>
            <div>
              分析步骤：使用R包igraph，计算构建的共现网络的拓扑特征(Csardi,
              2006)。这些拓扑学指数的具体含义与计算方法见【拓扑学指数简介】。为表征各分组/样本间微生物相关网络的拓扑学特征差异，依据每个分组/样本中检出的ASV/OTU，使用R包igraph中的subgraph函数过滤P-network以获得对应于各样本的子网络。使用R包igraph，计算各样本子网络的图形水平拓扑学指数。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>度分布</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本，igraph包</div>
            <div>
              分析步骤：使用R包igraph，根据Erdos
              Renyl模型以及当前网络的节点数目和边数目，构建随机网络。再分别计算当前网络、随机网络中每个节点的相连节点数(度)。最后，分别计算当前网络、随机网络中不同度对应的节点数量。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>ZiPi图</span>
          </div>
          <div className="introduce-content">
            <div>分析软件：R脚本，igraph包</div>
            <div>
              分析步骤：使用R，根据当前共现网络的模块化切割结果，计算当前网络中每个节点的Zi、Pi
              score值。Zi值指的是within-module
              connectivity，而Pi指的是among-module connectivity。再根据Zi、Pi
              score值确定每个节点在关联网络中的角色(Deng et al., 2012)。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkIntroduce;
