import React from "react";
import { Table, message } from "antd";
import { storageFn } from "../../../utils/utils";
import { history } from "../../../App";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}

const columns1 = [
  {
    title: "指数名称",
    dataIndex: "name"
  },
  {
    title: "计算方法",
    dataIndex: "methods"
  },
  {
    title: "数值含义",
    dataIndex: "contents",
    render: (value, row, index) => {
      const obj = {
        children: value,
        props: {}
      };
      if (index === 0) {
        obj.props.rowSpan = 2;
      }
      if (index === 1) {
        obj.props.rowSpan = 0;
      }
      if (index === 2) {
        obj.props.rowSpan = 2;
      }
      if (index === 3) {
        obj.props.rowSpan = 0;
      }
      return obj;
    }
  }
];

const columns2 = [
  {
    title: "指数名称",
    dataIndex: "name",
    width: "200px"
  },
  {
    title: "计算方法",
    dataIndex: "methods"
  },
  {
    title: "适用情况",
    dataIndex: "contents"
  }
];

const columns3 = [
  {
    title: "",
    dataIndex: "tips",
    render: (value, row, index) => {
      const obj = {
        children: value,
        props: {}
      };
      if (index === 0) {
        obj.props.rowSpan = 4;
      }
      if (index !== 0 && index !== 4) {
        obj.props.rowSpan = 0;
      }
      if (index === 4) {
        obj.props.rowSpan = 10;
      }
      return obj;
    }
  },
  {
    title: "拓扑学指数(Li, 2019)",
    dataIndex: "name"
  },
  {
    title: "描述",
    dataIndex: "methods"
  },
  {
    title: "使用的igraph函数",
    dataIndex: "contents"
  }
];

const dataSource1 = [
  {
    key: "1",
    name: "Chao1丰富度估计指数(The Chao1 estimator)",
    methods:
      "由Chao首先提出，通过计算群落中只检测到1次和2次的ASV/OTU数(即“Singleton”和“Doubleton”)，估计群落中实际存在的物种数。",
    contents: "Chao1指数和Observed species指数越大，表明群落的丰富度越高。"
  },
  {
    key: "2",
    name: "Observed species指数(Observed species richness, Observed OTUs)",
    methods:
      "通过计算群落中不同的物种、ASVs或OTUs的个数来指示群落中物种的丰富度",
    contents: "Chao1指数和Observed species指数越大，表明群落的丰富度越高。"
  },
  {
    key: "3",
    name:
      "Shannon多样性指数(Shannon diversity index, Shannon-Wiener diversity index H`)",
    methods: "综合考虑了群落的丰富度和均匀度。",
    contents:
      "Shannon指数/Simpson指数值越高，表明群落的多样性越高。Shannon指数对群落的丰富度以及稀有ASV/OTU更敏感，更适用于复杂群落；而Simpson指数对均匀度和群落中的优势ASV/OTU更敏感，更适用于简单群落。"
  },
  {
    key: "4",
    name: "Simpson 多样性指数(The Simpson index)",
    methods:
      "通过计算群落中随机取样的两个个体(序列)属于不同物种(ASV/OTU)的概率，来评价群落多样性的常用指数。Simpson指数值越高，表明群落多样性越高。",
    contents: ""
  },
  {
    key: "5",
    name: "Faith’s PD指数(Faith’s Phylogenetic Diversity)",
    methods:
      "通过计算样本中的ASV/OTU代表序列在其构建的进化树中所占的进化枝的全长来评价群落的遗传多样性程度。需要注意的是，该指数的计算需要基于进化树文件",
    contents:
      "当增加一个新的ASV/OTU到群落中，若这个ASV/OTU与群落中的另一物种亲缘关系相近，则Faith’s PD指数增加不大，但如果这个ASV/OTU与群落中的其他物种的亲缘关系都很远，那么此时Faith’s PD将显著增大。"
  },
  {
    key: "6",
    name: "Pielou’s evenness指数(Pielou’s Evenness index J`)",
    methods:
      "通过将香浓指数H`除以总物种数(总ASV/OTU数)的ln值，以去除香浓指数的丰富度效应，来强调群落的均匀度。",
    contents: "Pielou’s evenness指数越高表明群落越均匀。"
  },
  {
    key: "7",
    name: "Good’s coverage指数(Good’s nonparametric Coverage estimator)",
    methods:
      "是计算群落中非singleton的物种(ASV/OTU)占所有物种的比例，以此来评估测序对群落中物种的覆盖度。",
    contents:
      "Good’s coverage指数越高，则样本中未被检测出的物种所占的比例越少。"
  }
];
const dataSource2 = [
  {
    key: "1",
    name: "Jaccard distance",
    methods:
      "通过计算两个样本间非共有物种在所有物种中的比例，强调物种的有无，但不关注物种的丰度。",
    contents:
      "对于本身环境差异非常巨大的生境，其中的微生物种类之间往往差异巨大，此时可以考虑采用非加权的距离计算方法；同时，如果不强调微生物之间的进化距离，比如进化距离更大并不意味着功能上差异更大，此时可以考虑采用Jaccard距离。"
  },
  {
    key: "2",
    name: "Bray-Curtis distance",
    methods:
      "采用加权的计算方法，它通过计算两个样本间各物种丰度差值的绝对值之和与其总丰度的比值，不仅考虑物种的有无，还考虑了物种的丰度差异。",
    contents:
      "对于环境梯度/实验处理引起的微生物群落差异，往往主要是微生物丰度的消长变化，此时可以考虑采用加权的距离计算方法；同时，如果不强调微生物之间的进化距离，比如进化距离更大并不意味着功能上差异更大，此时可以考虑采用Bray-Curtis距离。"
  },
  {
    key: "3",
    name: "unweighted UniFrac distance",
    methods:
      "在考虑物种的有无的同时考虑群落成员之间是否存在系统发育亲缘关系；它计算两个样本间非共有的进化枝长度占总进化枝长度的比例，以反映样本间的进化距离差异。",
    contents:
      "对于本身环境差异非常巨大的生境，其中的微生物种类之间往往差异巨大，此时可以考虑采用非加权的距离计算方法；同时，如果强调微生物之间的进化关系，可以考虑采用unweighted UniFrac距离。"
  },
  {
    key: "4",
    name: "weighted UniFrac distance",
    methods:
      "在unweighted UniFrac的基础上，同时考虑物种丰度的差异；它通过给每个进化枝增加丰度权重，从而以定量的方式更全面地反映群落样本之间的差异程度。",
    contents:
      "对于环境梯度/实验处理引起的微生物群落差异，往往主要是微生物丰度的消长变化，此时可以考虑采用加权的距离计算方法；同时，如果强调微生物之间的进化关系，可以考虑采用weighted UniFrac距离。"
  }
];
const dataSource3 = [
  {
    key: "1",
    tips: "节点水平",
    name: "Betweenness centrality",
    methods: "通过目标节点的节点间最短路径的数量。",
    contents: "centr_betw(network)$resUniFrac距离。"
  },
  {
    key: "2",
    tips: "",
    name: "Closeness centrality",
    methods: "目标节点与所有其他节点的平均距离的倒数。",
    contents: "centr_clo(network)$res"
  },
  {
    key: "3",
    tips: "",
    name: "Degree",
    methods: "目标节点的相连节点数。",
    contents: "degree(network)"
  },
  {
    key: "4",
    tips: "",
    name: "Transitivity",
    methods: "目标节点的相邻节点之间相连的概率，也称为聚类系数。",
    contents: "transitivity(network, type = 'weighted')"
  },
  {
    key: "5",
    tips: "图形水平",
    name: "Average nearest neighbor degree",
    methods: "目标网络中所有节点的相邻节点的平均度的均值",
    contents: "mean(knn(network)$knn)"
  },
  {
    key: "6",
    tips: "",
    name: "Average path lenghth",
    methods:
      "网络中所有最短路径的长度之和。最短路径是指任意两个节点之间含有最少边的路径，其长度为边的数目，该路径可以不只一条，但只计算一次。",
    contents: "mean_distance(network, directed = F)"
  },
  {
    key: "7",
    tips: "",
    name: "Betweenness centrality",
    methods:
      "基于目标网络中所有节点水平值计算的图水平Betweenness centrality值。",
    contents: "centr_betw(network)$centralization"
  },
  {
    key: "8",
    tips: "",
    name: "Closeness centrality",
    methods: "基于目标网络中所有节点水平值计算的图水平Closeness centrality值。",
    contents: "centr_clo(network)$centralization"
  },
  {
    key: "9",
    tips: "",
    name: "Degree assortativity",
    methods: "基于节点Degree值计算的目标网络皮尔森相关系数",
    contents: "assortativity_degree(network, directed = F)"
  },
  {
    key: "10",
    tips: "",
    name: "Degree centralization",
    methods:
      "基于目标网络中所有节点Degree值计算的图水平Degree centralization值。",
    contents: "centr_degree(network, normalized = F)$centralization"
  },
  {
    key: "11",
    tips: "",
    name: "Density",
    methods: "目标网络中边数目与潜在最大边数目的比值",
    contents: "edge_density(network)"
  },
  {
    key: "12",
    tips: "",
    name: "Transitivity",
    methods: "所有节点的Transitivity的平均值",
    contents: "transitivity(network, type='global')"
  },
  {
    key: "13",
    tips: "",
    name: "Number of vertice",
    methods: "目标网络中的节点数目",
    contents: "vcount(network)"
  },
  {
    key: "14",
    tips: "",
    name: "Number of edge",
    methods: "目标网络中的边的数目",
    contents: "ecount(network)"
  }
];

const ScheduleComponent = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body" style={{ paddingTop: "20px" }}>
          <div className="top-title">附表</div>
          <div className="content-body-details">
            <div className="article-container-title">Alpha多样性指数简介</div>
            <div className="article-container">
              <Table
                columns={columns1}
                dataSource={dataSource1}
                pagination={false}
              />
            </div>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">Beta多样指数简介</div>
            <div className="article-container">
              <Table
                columns={columns2}
                dataSource={dataSource2}
                pagination={false}
              />
            </div>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">拓扑学指数简介</div>
            <div className="article-container">
              <Table
                columns={columns3}
                dataSource={dataSource3}
                pagination={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ScheduleComponent;
