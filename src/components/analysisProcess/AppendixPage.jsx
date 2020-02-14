import React, { Component } from "react";
import { Table } from "antd";

import "../../style/appendixPage";

class AppendixPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dataSource1: [
        {
          key: "1",
          name: "Chao1丰富度估计指数(The Chao1 estimator)",
          methods:
            "由Chao首先提出，通过计算群落中只检测到1次和2次的ASV/OTU数(即“Singleton”和“Doubleton”)，估计群落中实际存在的物种数。",
          contents:
            "Chao1指数和Observed species指数越大，表明群落的丰富度越高。"
        },
        {
          key: "2",
          name:
            "Observed species指数(Observed species richness, Observed OTUs)",
          methods:
            "通过计算群落中不同的物种、ASVs或OTUs的个数来指示群落中物种的丰富度",
          contents:
            "Chao1指数和Observed species指数越大，表明群落的丰富度越高。"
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
      ],
      dataSource2: [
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
      ],
      dataSource3: [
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
          methods:
            "基于目标网络中所有节点水平值计算的图水平Closeness centrality值。",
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
      ],

      dataSource4: [
        {
          key: "1",
          name: "Deblur",
          methods: "序列去噪、功能上与dada2插件接近",
          contents: "https://github.com/biocore/deblur"
        },
        {
          key: "2",
          name: "fragment-insertion",
          methods: "基于参考的建树，可实现不同扩增区域样本的beta多样性分析。",
          contents: "https://github.com/QIIME2/q2-fragment-insertion-Curtis"
        },
        {
          key: "3",
          name: "gneiss",
          methods: "一种基于blance trees的差异物种分析方法",
          contents: "https://biocore.github.io/gneiss/"
        },
        {
          key: "4",
          name: "composition",
          methods: "可调用ANCOM进行差异物种分析",
          contents: "	https://github.com/QIIME2/q2-composition"
        },
        {
          key: "5",
          name: "longitudinal",
          methods: "时间序列分析模块",
          contents:
            "https://docs.QIIME2.org/2019.7/plugins/available/longitudinal/"
        },
        {
          key: "6",
          name: "quality-control",
          methods: "使用mock数据进行评估技术的准确度",
          contents:
            "https://docs.QIIME2.org/2019.7/plugins/available/quality-control/"
        },
        {
          key: "7",
          name: "ITSxpress",
          methods: "裁剪ITS序列保守区以提高注释准确度",
          contents:
            "https://forum.QIIME2.org/t/q2-itsxpress-a-tutorial-on-a-qiime-2-plugin-to-trim-its-sequences/5780"
        },
        {
          key: "8",
          name: "q2-ghost-tree",
          methods: "高可变区建树插件",
          contents: "https://github.com/JTFouquier/q2-ghost-tree"
        }
      ],
      contentList: [
        {
          title: "2.1.1_rawdata",
          key: "1",
          name: "",
          children: [
            {
              key: "1",
              name: "run {n}/",
              value: "第n次下机原始数据目录",
              type: "first"
            },
            {
              key: "2",
              name: "*",
              value: "文库名目录",
              type: "second"
            },
            {
              key: "3",
              name: "split/	",
              value: "分样本原始数据目录",
              type: "fourth"
            },
            {
              key: "4",
              name: "*.fastq.gz",
              value: "FASTQ格式的下机数据",
              type: "fourth"
            },
            {
              key: "5",
              name: "*.index.fna.gz",
              value: "下机数据index序列文件",
              type: "fourth"
            },
            {
              key: "6",
              name: "*.len_dist",
              value: "下机数据序列长度统计",
              type: "fourth"
            },
            {
              key: "7",
              name: "*.read_count",
              value: "下机数据序列数统计",
              type: "fourth"
            },
            {
              key: "8",
              name: "*.map.txt",
              value: "序列基本信息表",
              type: "fourth"
            },
            {
              key: "9",
              name: "split/",
              value: "所有分样本原始数据目录",
              type: "first"
            }
          ]
        },
        {
          title: "2.1.2_sequences",
          key: "2",
          name: "",
          children: [
            {
              key: "1",
              name: "seqs.fna",
              value: "高质量序列的FASTA文件(DADA2流程即为rep_seqs.fna)",
              type: "second"
            },
            {
              key: "2",
              name: "length.xls	",
              value: "高质量序列的长度分布列表",
              type: "second"
            },
            {
              key: "3",
              name: "Length_Distribution.pdf",
              value: "高质量序列的长度分布图",
              type: "second"
            },
            {
              key: "4",
              name: "seqs_process_stat.xls",
              value: "序列去噪或聚类过程的序列数统计",
              type: "second"
            },
            {
              key: "5",
              name: "rep_seqs.qza, rep_seqs.qzv	",
              value: "代表/特征序列的QZA文件和QZV文件",
              type: "second"
            },
            {
              key: "6",
              name: "rep_seqs.fna",
              value: "代表/特征序列的FASTA文件",
              type: "second"
            },
            {
              key: "7",
              name: "rep_seqs_filtered.qza",
              value: "过滤singleton后的代表/特征序列的QZA文件",
              type: "second"
            },
            {
              key: "8",
              name: "rep_seqs_f_even_depth.qza",
              value: "抽平后的代表/特征序列的QZA文件",
              type: "second"
            }
          ]
        },
        {
          key: "3",
          title: "2.1.3_taxonomy",
          name: "",
          children: [
            {
              key: "1",
              name: "taxonomy.qza",
              value: "代表/特征序列的物种注释QZA文件",
              type: "second"
            },
            {
              key: "2",
              name: "taxonomy.xls",
              value: "代表/特征序列的物种注释信息",
              type: "second"
            },
            {
              key: "3",
              name: "taxonomy_filtered.xls",
              value: "过滤singleton后的代表/特征序列的物种注释信息",
              type: "second"
            },
            {
              key: "4",
              name: "taxonomy_f_even_depth.xls",
              value: "抽平后的代表/特征序列的物种注释信息",
              type: "second"
            },
            {
              key: "5",
              name: "OTU_count.pdf",
              value: "分类学注释结果统计图",
              type: "second"
            }
          ]
        },
        {
          key: "4",
          title: "2.1.4_tree",
          name: "ITS及功能基因项目下该目录为空",
          children: [
            {
              key: "1",
              name: "unrooted_tree.qza",
              value: "无根进化树的QZA文件",
              type: "second"
            },
            {
              key: "2",
              name: "rooted_tree.qza",
              value: "有根进化树的QZA文件",
              type: "second"
            },
            {
              key: "3",
              name: "unrooted_tree.tre",
              value: "无根进化树的tre文件",
              type: "second"
            },
            {
              key: "4",
              name: "rooted_tree.tre",
              value: "有根进化树的tre文件",
              type: "second"
            }
          ]
        },
        {
          key: "5",
          title: "2.1.5_table",
          name: "",
          children: [
            {
              key: "1",
              name: "table.qza, table.qzv",
              value: "ASV/OTU丰度表的QZA文件和QZV文件",
              type: "second"
            },
            {
              key: "2",
              name: "table_filtered.qza",
              value: "过滤singleton后的ASV/OTU丰度表的QZA文件",
              type: "second"
            },
            {
              key: "3",
              name: "table_f_even_depth.qza",
              value: "抽平后的ASV/OTU丰度表的QZA文件",
              type: "second"
            },
            {
              key: "4",
              name: "*_w_tax.biom",
              value: "三个丰度表增加物种信息后的BIOM文件",
              type: "second"
            },
            {
              key: "5",
              name: "*_w_tax.xls",
              value: "三个丰度表增加物种信息后的EXCEL文件",
              type: "second"
            }
          ]
        },
        {
          key: "6",
          title: "Treat {n}/",
          name: "按第n种方式分组的分析结果目录",
          children: []
        },
        {
          key: "7",
          title: "Treat{n}/2.2.1_taxa",
          name: "",
          children: [
            {
              key: "1",
              name: "grouped/",
              value: "按组分析的结果目录",
              type: "second"
            },
            {
              key: "2",
              name: "otu_table_group_L{n}.biom",
              value: "各分类水平的分类单元个数的BIOM文件",
              type: "third"
            },
            {
              key: "3",
              name: "otu_table_group_L{n}.xls",
              value: "各分类水平的分类单元个数的EXCEL文件",
              type: "third"
            },
            {
              key: "4",
              name: "ungrouped/",
              value: "按样本分析的结果目录",
              type: "second"
            },
            {
              key: "5",
              name: "otu_table_L{n}.biom",
              value: "各分类水平的分类单元个数的BIOM文件",
              type: "third"
            },
            {
              key: "6",
              name: "otu_table_L{n}.xls",
              value: "各分类水平的分类单元个数的EXCEL文件",
              type: "third"
            },
            {
              key: "7",
              name: "summary.xls",
              value: "各水平微生物分类单元数统计表",
              type: "third"
            },
            {
              key: "8",
              name: "species_count.pdf",
              value: "各水平微生物分类单元数统计图",
              type: "third"
            }
          ]
        },
        {
          key: "8",
          title: "Treat{n}/2.2.2_taxa_summary",
          name: "",
          children: [
            {
              key: "1",
              name: "grouped/",
              value: "按组分析的结果目录",
              type: "second"
            },
            {
              key: "2",
              name: "taxa_bar_plots.qzv",
              value: "各水平物种组成柱状图的QZV文件",
              type: "third"
            },
            {
              key: "3",
              name: "otu_table_group_L{n}.biom",
              value: "各分类水平的分类单元丰度表的BIOM文件",
              type: "third"
            },
            {
              key: "4",
              name: "otu_table_group_L{n}.xls",
              value: "各分类水平的分类单元个数的EXCEL文件",
              type: "third"
            },
            {
              key: "5",
              name: "bar_{level}.pdf",
              value: "各水平物种组成柱状图",
              type: "third"
            },
            {
              key: "6",
              name: "bar_{level}_without_trend.pdf",
              value: "各水平物种组成柱状图(不带趋势线)",
              type: "third"
            },
            {
              key: "7",
              name: "ungrouped/	",
              value: "按样本分析的结果目录",
              type: "second"
            },
            {
              key: "8",
              name: "taxa_bar_plots.qzv",
              value: "各水平物种组成柱状图的QZV文件",
              type: "third"
            },
            {
              key: "9",
              name: "otu_table_L{n}.biom",
              value: "各分类水平的分类单元丰度表的BIOM文件",
              type: "third"
            },
            {
              key: "10",
              name: "otu_table_L{n}.xls",
              value: "各分类水平的分类单元个数的EXCEL文件",
              type: "third"
            },
            {
              key: "11",
              name: "bar_{level}.pdf",
              value: "各水平物种组成柱状图",
              type: "third"
            },
            {
              key: "12",
              name: "bar_{level}_without_trend.pdf",
              value: "各水平物种组成柱状图(不带趋势线)",
              type: "third"
            }
          ]
        },
        {
          key: "9",
          title: "Treat{n}/2.2.3_taxonomic_tree",
          name: "",
          children: [
            {
              key: "1",
              name: "cladragram.taxonomy.[n].pdf",
              value: "带丰度信息的物种分类等级树，n为taxa是否展示的丰度阈值",
              type: "second"
            }
          ]
        },
        {
          key: "10",
          title: "Treat{n}/2.2.4_graphlan",
          name: "",
          children: [
            {
              key: "1",
              name: "graphlan_willcoxon.png",
              value: "含显著性分析的GraPhlAn图",
              type: "second"
            },
            {
              key: "2",
              name: "graphlan.png",
              value: "不含显著性分析的GraPhlAn图",
              type: "second"
            }
          ]
        },
        {
          key: "11",
          title: "Treat{n}/2.2.5_krona",
          name: "",
          children: [
            {
              key: "1",
              name: "All.html",
              value: "基于所有样本均值的物种Krona图",
              type: "second"
            },
            {
              key: "2",
              name: "{group}.html",
              value: "基于样本均值的分组{group}的物种Krona图",
              type: "second"
            },
            {
              key: "3",
              name: "{sample}.html",
              value: "样本{sample}的物种Krona图",
              type: "second"
            },
            {
              key: "4",
              name: "src",
              value: "参数文件目录(需与HTML文件在同一目录)",
              type: "second"
            }
          ]
        },
        {
          key: "12",
          title: "Treat{n}/2.3.1_alpha",
          name: "",
          children: [
            {
              key: "1",
              name: "index.xls",
              value: "Alpha多样性指数表",
              type: "second"
            },
            {
              key: "2",
              name: "*_KW_poc-test_dunn_Pvalue.xls",
              value:
                "Alpha多样性分组差异检验的事后检验P值表{group}的物种Krona图",
              type: "second"
            },
            {
              key: "3",
              name: "alpha_boxplot.pdf",
              value: "Alpha多样性指数的分组箱线图",
              type: "second"
            }
          ]
        },
        {
          key: "13",
          title: "Treat{n}/2.3.2_arare",
          name: "",
          children: [
            {
              key: "1",
              name: "alpha-rarefaction.qzv",
              value: "Alpha多样性指数的稀疏曲线图的QZA文件",
              type: "second"
            }
          ]
        },
        {
          key: "14",
          title: "Treat{n}/2.3.3_specaccum",
          name: "",
          children: [
            {
              key: "1",
              name: "specaccum.pdf",
              value: "Specaccum物种累积曲线图",
              type: "second"
            }
          ]
        },
        {
          key: "15",
          title: "Treat{n}/2.3.4_rabund",
          name: "",
          children: [
            {
              key: "1",
              name: "rabund.pdf",
              value: "丰度等级曲线图",
              type: "second"
            }
          ]
        },
        {
          key: "16",
          title: "Treat{n}/2.4.1_bdiv",
          name: "",
          children: [
            {
              key: "1",
              name: "distance_matrix/",
              value: "QZA格式距离矩阵的目录",
              type: "second"
            },
            {
              key: "2",
              name: "*_distance_matrix.qza",
              value: "样本距离矩阵的QZA文件",
              type: "third"
            },
            {
              key: "3",
              name: "PCoA_3D/",
              value: "PCoA三维排序图目录",
              type: "second"
            },
            {
              key: "4",
              name: "*_pcoa_results.qza",
              value: "基于各距离矩阵PCoA分析结果的QZA文件",
              type: "third"
            },
            {
              key: "5",
              name: "*_emperor.qzv",
              value: "基于各距离矩阵三维PCoA图的QZV文件",
              type: "third"
            },
            {
              key: "6",
              name: "PCoA/",
              value: "PCoA二维排序图目录",
              type: "second"
            },
            {
              key: "7",
              name: "PCoA.*.ellipse.pdf",
              value: "PCoA二维排序图，带置信椭圆",
              type: "third"
            },
            {
              key: "8",
              name: "PCoA.*.hull.pdf",
              value: "PCoA二维排序图，带覆盖区域",
              type: "third"
            },
            {
              key: "9",
              name: "PCoA.*.pdf",
              value: "PCoA二维排序图，普通散点图",
              type: "third"
            },
            {
              key: "10",
              name: "*_distance.txt	",
              value: "样本距离矩阵的txt文件",
              type: "second"
            }
          ]
        },
        {
          key: "17",
          title: "Treat{n}/2.4.2_nmds",
          name: "",
          children: [
            {
              key: "1",
              name: "nmds.*.ellipse.pdf",
              value: "NMDS二维排序图，带置信椭圆",
              type: "second"
            },
            {
              key: "2",
              name: "nmds.*.hull.pdf",
              value: "NMDS二维排序图，带覆盖区域",
              type: "second"
            },
            {
              key: "3",
              name: "nmds.*.pdf",
              value: "NMDS二维排序图，普通散点图",
              type: "second"
            }
          ]
        },
        {
          key: "18",
          title: "Treat{n}/2.4.3_upgma",
          name: "",
          children: [
            {
              key: "1",
              name: "upgma.*.pdf",
              value: "基于距离矩阵的UPGMA聚类树图",
              type: "second"
            },
            {
              key: "2",
              name: "upgma.*.tre",
              value: "基于距离矩阵的UPGMA聚类树的tre文件",
              type: "second"
            }
          ]
        }
      ]
    };
  }

  render() {
    const {
      contentList,
      dataSource1,
      dataSource2,
      dataSource3,
      dataSource4
    } = this.state;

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

    const columns4 = [
      {
        title: "插件名",
        dataIndex: "name",
        width: "200px"
      },
      {
        title: "主要功能",
        dataIndex: "methods"
      },
      {
        title: "网站地址",
        dataIndex: "contents",
        render: (value, row, index) => {
          return  <a
          target="_blank"
          rel="noopener noreferrer"
          href={value}
        >
         {value}
        </a>;
        }
      }
    ];

    return (
      <div className="appendix-container">
        <div className="details-content">
          <div className="content-body">
            <div className="top-title">文档结构</div>
            <div className="content-body-details">
              <p className="article-container">
                注意：一些数据文件虽然是文本格式，但是体积较大，不适合在办公型计算机上直接打开；作为区分，我们已将适于使用excel打开的文本文件转化为.xls格式。以下列出的pdf文件我们都提供了同名的png格式文件，不再重复列出。
              </p>
              <div className="content-list">
                {contentList.map(item => {
                  return (
                    <div className="list-container" key={item.key}>
                      <div className="list-title">
                        <div>{item.title}</div>
                        <div>{item.name}</div>
                      </div>
                      <div className="list-body">
                        {item.children.map(items => {
                          return (
                            <div className="list-line" key={items.key}>
                              <div className={`${items.type}-line`}>
                                {items.name}
                              </div>
                              <div>{items.value}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="content-body" style={{ paddingTop: "20px" }}>
            <div className="top-title">QIIME2文件格式说明</div>
            <div className="content-body-details">
              <div className="article-container-title">QZA数据文件</div>
              <p className="article-container">
                由QIIME2
                产生的数据类型，叫做QIIME2的对象(artifacts)，它可以是序列数据，表格数据、树文件、样本信息，参数信息等等。Artifact一词在此处的意思是被多步处理的事物。QIIME2制定了统一的分析数据对象文件格式，即QZA,以.qza扩展名命名。QZA的本质其实是一种文件压缩包，我们可以简单得将QZA文件理解为是qiime
                zipped artifacts。
              </p>
              <p className="article-container">
                同时，QZA除了包含数据外，也包含了之前的分析过程，使用的方法命令，使用的数据等信息等，以最大程度得实现分析步骤的可追溯、可重复。如需更全面得学习相关概念，可前往QIIME2官网：
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.QIIME2.org/2019.7/concepts/#data-files-qiime-2-artifacts "
                >
                  https://docs.QIIME2.org/2019.7/concepts/#data-files-qiime-2-artifacts
                </a>
                。
              </p>
              <p className="article-container">
                如果要查看这一文件，一种最熟悉的方法是使用解压缩软件对其进行解压(可以直接修改后缀.qza为.zip)；当然也可以调用“qiime
                tools export”脚本进行提取。
              </p>
            </div>
            <div className="content-body-details">
              <div className="article-container-title">QZV数据文件</div>
              <p className="article-container">
                除了数据文件，QIIME2还为图表结果文件制定了统一的文件格式，即QZV，以.qzv扩展名命名。我们可以简单得将QZV文件理解为是qiime
                zipped
                visual。它与QZA文件唯一的区别就在于它是分析的终点，即无法再使用QZV文件作为输入文件继续分析。此类文件的文件类型包括统计表格，图片，交互式网页以及它们的组合的可视化呈现。如需更全面得学习相关概念，请前往QIIME2官网：
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.QIIME2.org/2019.7/concepts/#data-files-visualizations"
                >
                  https://docs.QIIME2.org/2019.7/concepts/#data-files-visualizations
                </a>
                。
              </p>
              <p className="article-container">
                QZV文件可通过将该文件拖动到网页
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://view.qiime2.org/"
                >
                  https://view.qiime2.org/
                </a>
                的相应区域中实现展示。同样地，QZV也可以使用解压缩软件对其进行解压，也可以调用“qiime
                tools export”脚本进行提取。
              </p>
            </div>
          </div>

          <div className="content-body" style={{ paddingTop: "20px" }}>
            <div className="top-title">方法描述示例</div>
            <div className="content-body-details">
              <div className="article-container-title">DADA2 去噪</div>
              <p className="article-container">
                Microbiome bioinformatics were performed with QIIME 2 2019.4
                (Bolyen et al. 2018) with slight modification according to the
                official tutorials (
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.qiime2.org/2019.4/tutorials/"
                >
                  https://docs.qiime2.org/2019.4/tutorials/
                </a>
                ). Briefly, raw sequence data were demultiplexed using the demux
                plugin following by primers cutting with cutadapt plugin
                (Martin, M., 2011). Sequences were then quality filtered,
                denoised, merged and chimera removed using the DADA2 plugin
                (Callahan et al. 2016). Non-singleton amplicon sequence variants
                (ASVs) were aligned with mafft (Katoh et al. 2002) and used to
                construct a phylogeny with fasttree2 (Price et al. 2010).
                Alpha-diversity metrics (Chao1 (Chao, 1984), Observed species,
                Shannon (Shannon, 1948a, b), Simpson (Simpson, 1949), Faith’s PD
                (Faith, 1992), Pielou’s evenness (Pielou, 1966) and Good’s
                coverage (Good, 1953)), beta diversity metrics (weighted UniFrac
                (Lozupone et al. 2007), unweighted UniFrac (Lozupone et al.
                2005), Jaccard distance, and Bray-Curtis dissimilarity) were
                estimated using the diversity plugin with samples were rarefied
                to XXX sequences per sample. Taxonomy was assigned to ASVs using
                the classify-sklearn naïve Bayes taxonomy classifier in
                feature-classifier plugin (Bokulich et al. 2018a) against the
                Greengenes 13_8 99% OTUs reference sequences (McDonald et al.
                2012).
              </p>
            </div>
            <div className="content-body-details">
              <div className="article-container-title">Vsearch聚类</div>
              <p className="article-container">
                Microbiome bioinformatics were mainly performed with QIIME 2
                2019.4 (Bolyen et al. 2018) while the OTU clustering procedure
                following the Vsearch (v2.13.4) (Rognes et al., 2016) pipeline
                described here (
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline"
                >
                  https://github.com/torognes/vsearch/wiki/VSEARCH-pipeline
                </a>
                ). Briefly, raw sequence data were demultiplexed using the demux
                plugin followed by primers cutting with cutadapt plugin (Martin,
                M., 2011). Sequences were then merged，filtered and dereplicated
                using functions of fastq_mergepairs, fastq_filter, and
                derep_fulllength in Vsearch. All the unique sequences were then
                clustered at 98% (via cluster_size) followed by chimera removing
                (via uchime_denovo). At last, the non-chimera sequences were
                re-clustered at 97% to generate OTU representive sequences and
                OTU table。Representive sequences were aligned with mafft (Katoh
                et al. 2002) and used to construct a phylogeny with fasttree2
                (Price et al. 2010). Alpha-diversity metrics (Chao1 (Chao,
                1984), Observed species, Shannon (Shannon, 1948a, b), Simpson
                (Simpson, 1949), Faith’s PD (Faith, 1992), Pielou’s evenness
                (Pielou, 1966) and Good’s coverage (Good, 1953)), beta diversity
                metrics (weighted UniFrac (Lozupone et al. 2007), unweighted
                UniFrac (Lozupone et al. 2005), Jaccard distance, and
                Bray-Curtis dissimilarity) were estimated using the diversity
                plugin with samples were rarefied to XXX sequences per sample.
                Taxonomy was assigned to ASVs using the classify-sklearn naïve
                Bayes taxonomy classifier in feature-classifier plugin (Bokulich
                et al. 2018a) against the Silva v132 99% OTUs reference
                sequences (Quast et al., 2013).
              </p>
              <p className="article-container">
                注：以上方法描述示例仅供参考。也可参见QIIME2官方示例(
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://docs.qiime2.org/2019.7/citation/"
                >
                  https://docs.qiime2.org/2019.7/citation/
                </a>
                )。
              </p>
            </div>

            <div className="content-body-details">
              <div className="article-container-title">Vsearch聚类</div>
              <p className="article-container">
                [1] Benjamini Y, Hochberg Y. Controlling the false discovery
                rate: a practical and powerful approach to multiple testing. J R
                Stat Soc Series B Stat Methodol. 1995; 57:289‐300.
              </p>
              <p className="article-container">
                [2] Bokulich NA, Kaehler BD, Rideout JR, et al. Optimizing
                taxonomic classification of marker‐gene amplicon sequences with
                QIIME 2’s q2‐feature‐classifier plugin. Microbiome. 2018a;6:90.
              </p>
              <p className="article-container">
                [3] Bokulich NA, Dillon MR, Zhang Y, et al. q2‐longitudinal:
                Longitudinal and paired‐sample analyses of microbiome data.
                mSystems. 2018b;3:e00219‐e318.
              </p>
              <p className="article-container">
                [4] Bolyen E, Rideout JR, Dillon MR, et al. QIIME 2:
                reproducible, interactive, scalable, and extensible microbiome
                data science. PeerJ Preprints. 2018;6:e27295v2.
              </p>
              <p className="article-container">
                [5] Bray JR, Curtis JT. An ordination of upland forest
                communities of southern Wisconsin. Ecol Monogr. 1957;27:325-349
              </p>
              <p className="article-container">
                [6] Callahan BJ, McMurdie PJ, Rosen MJ, et al. DADA2:
                high‐resolution sample inference from Illumina amplicon data.
                Nat Methods. 2016;13:581‐583.
              </p>
              <p className="article-container">
                [7] Faith DP. Conservation evaluation and phylogenetic
                diversity. Biol Cons. 1992;61:1‐10.
              </p>
              <p className="article-container">
                [8] Katoh K, Misawa K, Kuma K, et al. MAFFT: a novel method for
                rapid multiple sequence alignment based on fast Fourier
                transform. Nucleic Acids Res. 2002;30:3059‐3066.
              </p>
              <p className="article-container">
                [9] Lozupone CA, Hamady M, Kelley ST, et al. Quantitative and
                qualitative beta diversity measures lead to different insights
                into factors that structure microbial communities. Appl Environ
                Microbiol. 2007; 73:1576‐1585.
              </p>
              <p className="article-container">
                [10] Lozupone C, Knight R. UniFrac: a new phylogenetic method
                for comparing microbial communities. Appl Environ Microbiol.
                2005; 71:8228‐8235.
              </p>
              <p className="article-container">
                [11] Marcel Martin. Cutadapt removes adapter sequences from
                high-throughput sequencing reads. EMBnet. 2011; 17(1):pp–10.
              </p>
              <p className="article-container">
                [12] McDonald D, Price MN, Goodrich J, et al. An improved
                Greengenes taxonomy with explicit ranks for ecological and
                evolutionary analyses of bacteria and archaea. ISME J. 2012;
                6:610-618.
              </p>
              <p className="article-container">
                [13] Price MN, Dehal PS, Arkin AP. FastTree 2–approximately
                maximum‐likelihood trees for large alignments. PLoS ONE.
                2010;5:e9490.
              </p>
              <p className="article-container">
                [14] Quast C, Pruesse E, Yilmaz P, et al. The SILVA ribosomal
                RNA gene database project: improved data processing and
                web-based tools. Nucleic Acids Res. 2013; 41:590-596.
              </p>
              <p className="article-container">
                [15] Rognes, T, Flouri T, Nichols B, et al. Vsearch: a versatile
                open source tool for metagenomics. Peerj. 2016; 4(10).
              </p>
            </div>
          </div>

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

          <div className="content-body" style={{ paddingTop: "20px" }}>
            <div className="top-title">更多分析的可能性</div>
            <div className="content-body-details">
              {/* <div className="article-container-title">Alpha多样性指数简介</div> */}
              <p className="article-container">
                在QIIME2中，每一个特定的功能都是由一个插件完成的，而QIIME2的本体其实是将这些插件的输入与输出统一为QZA和QZV的文件格式，进而可以衔接起来。QIIME2的脚本命令一般由四部分组成，即qiime
                + 插件名 + 功能名 + 参数。
              </p>
              <p className="article-container">
                比如本报告分析流程中提及的dada2，phylogeny，core-diversity等等，其实就是QIIME2的插件。一些插件是实现完整分析流程所必须的，而另一些则可以满足更多更个性化的分析需求。
              </p>
              <p className="article-container">
                这里我们对除本分析流程已使用的插件之外的其他插件做一个简要介绍：
              </p>

              <div className="article-container">
                <Table
                  columns={columns4}
                  dataSource={dataSource4}
                  pagination={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default AppendixPage;
