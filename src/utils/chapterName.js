// 多样性章节
export const analysisClass = {
  seq_length: {
    first_index: 0,
    second_index: 0,
    first_name: "序列处理分析",
    second_name: "序列长度分布",
    chapter: "seq_length",
    long_chapter: "1_seq_process/1.2_seq_length",
    route: "/analysisProcess/sequenceAnalysis/sequenceLengthDistr"
  },
  annotate: {
    first_index: 0,
    second_index: 1,
    first_name: "序列处理分析",
    second_name: "物种分类学注释",
    chapter: "annotate",
    long_chapter: "1_seq_process/1.3_annotate",
    route: "/analysisProcess/sequenceAnalysis/speciesClassification"
  },
  taxa_stats: {
    first_index: 1,
    second_index: 0,
    first_name: "物种组成分析",
    second_name: "分类单元数统计",
    chapter: "taxa_stats",
    long_chapter: "2_composition/2.1_taxa_stats",
    route: "/analysisProcess/compositionAnalysis/classifiedStatistics"
  },
  taxa_composition: {
    first_index: 1,
    second_index: 1,
    first_name: "物种组成分析",
    second_name: "分类学组成分析",
    chapter: "taxa_composition",
    long_chapter: "2_composition/2.2_taxa_composition",
    route: "/analysisProcess/compositionAnalysis/classificationAnalysis"
  },
  taxa_tree: {
    first_index: 1,
    second_index: 2,
    first_name: "物种组成分析",
    second_name: "分类等级树图",
    chapter: "taxa_tree",
    long_chapter: "2_composition/2.3_taxa_tree",
    route: "/analysisProcess/compositionAnalysis/taxonomicTree"
  },
  phylogenetic_tree: {
    first_index: 1,
    second_index: 3,
    first_name: "物种组成分析",
    second_name: "进化树图",
    chapter: "phylogenetic_tree",
    long_chapter: "2_composition/2.4_phylogenetic_tree",
    route: "/analysisProcess/compositionAnalysis/phyloTree"
  },
  krona: {
    first_index: 1,
    second_index: 4,
    first_name: "物种组成分析",
    second_name: "Krona物种组成图",
    chapter: "krona",
    long_chapter: "2_composition/2.5_krona",
    route: "/analysisProcess/compositionAnalysis/krona"
  },
  index: {
    first_index: 2,
    second_index: 0,
    first_name: "Alpha多样性分析",
    second_name: "Alpha多样性指数",
    chapter: "index",
    long_chapter: "3_alpha_div/3.1_index",
    route: "/analysisProcess/alphaAnalysis/alphaIndex"
  },
  rarefaction: {
    first_index: 2,
    second_index: 1,
    first_name: "Alpha多样性分析",
    second_name: "稀疏曲线",
    chapter: "rarefaction",
    long_chapter: "3_alpha_div/3.2_rarefaction",
    route: "/analysisProcess/alphaAnalysis/arare"
  },
  specaccum: {
    first_index: 2,
    second_index: 2,
    first_name: "Alpha多样性分析",
    second_name: "物种累积曲线",
    chapter: "specaccum",
    long_chapter: "3_alpha_div/3.3_specaccum",
    route: "/analysisProcess/alphaAnalysis/specaccum"
  },
  rank_abund: {
    first_index: 2,
    second_index: 3,
    first_name: "Alpha多样性分析",
    second_name: "丰度等级曲线",
    chapter: "rank_abund",
    long_chapter: "3_alpha_div/3.4_rank_abund",
    route: "/analysisProcess/alphaAnalysis/rabund"
  },
  pcoa: {
    first_index: 3,
    second_index: 0,
    first_name: "Beta多样性分析",
    second_name: "距离矩阵与PCoA分析",
    chapter: "pcoa",
    long_chapter: "4_beta_div/4.1_pcoa",
    route: "/analysisProcess/BetaAnalysis/pcoaAnalysis"
  },
  nmds: {
    first_index: 3,
    second_index: 1,
    first_name: "Beta多样性分析",
    second_name: "NMDS分析",
    chapter: "nmds",
    long_chapter: "4_beta_div/4.2_nmds",
    route: "/analysisProcess/BetaAnalysis/NMDSAnalysis"
  },
  hclust: {
    first_index: 3,
    second_index: 2,
    first_name: "Beta多样性分析",
    second_name: "层次聚类分析",
    chapter: "hclust",
    long_chapter: "4_beta_div/4.3_hclust",
    route: "/analysisProcess/BetaAnalysis/hclust"
  },
  group_diff: {
    first_index: 3,
    second_index: 3,
    first_name: "Beta多样性分析",
    second_name: "组间差异分析",
    chapter: "group_diff",
    long_chapter: "4_beta_div/4.4_group_diff",
    route: "/analysisProcess/BetaAnalysis/differenceAnalysis"
  },
  venn: {
    first_index: 4,
    second_index: 0,
    first_name: "物种差异与标志物种分析",
    second_name: "ASV/OTU韦恩图",
    chapter: "venn",
    long_chapter: "5_comparison/5.1_venn",
    route: "/analysisProcess/differenceAnalysis/venn"
  },
  heatmap: {
    first_index: 4,
    second_index: 1,
    first_name: "物种差异与标志物种分析",
    second_name: "物种组成热图",
    chapter: "heatmap",
    long_chapter: "5_comparison/5.2_heatmap",
    route: "/analysisProcess/differenceAnalysis/heatMap"
  },
  pca: {
    first_index: 4,
    second_index: 2,
    first_name: "物种差异与标志物种分析",
    second_name: "PCA分析",
    chapter: "pca",
    long_chapter: "5_comparison/5.3_pca",
    route: "/analysisProcess/differenceAnalysis/PCA"
  },
  metagenomeseq: {
    first_index: 4,
    second_index: 3,
    first_name: "物种差异与标志物种分析",
    second_name: "MetagenomeSeq分析",
    chapter: "metagenomeseq",
    long_chapter: "5_comparison/5.4_metagenomeseq",
    route: "/analysisProcess/differenceAnalysis/metagenomeSeq"
  },
  lefse: {
    first_index: 4,
    second_index: 4,
    first_name: "物种差异与标志物种分析",
    second_name: "LEfSe分析",
    chapter: "lefse",
    long_chapter: "5_comparison/5.5_lefse",
    route: "/analysisProcess/differenceAnalysis/LEfSe"
  },
  oplsda: {
    first_index: 4,
    second_index: 5,
    first_name: "物种差异与标志物种分析",
    second_name: "OPLS-DA分析",
    chapter: "oplsda",
    long_chapter: "5_comparison/5.6_oplsda",
    route: "/analysisProcess/differenceAnalysis/OPLS-DA"
  },
  randomforest: {
    first_index: 4,
    second_index: 6,
    first_name: "物种差异与标志物种分析",
    second_name: "随机森林分析",
    chapter: "randomforest",
    long_chapter: "5_comparison/5.7_randomforest",
    route: "/analysisProcess/differenceAnalysis/randomForest"
  },
  construction: {
    first_index: 5,
    second_index: 0,
    first_name: "关联网络分析",
    second_name: "关联网络的构建",
    chapter: "construction",
    long_chapter: "6_network/6.1_construction",
    route: "/analysisProcess/networkAnalysis/createNetwork"
  },
  network_plot: {
    first_index: 5,
    second_index: 1,
    first_name: "关联网络分析",
    second_name: "关联网络的绘制",
    chapter: "network_plot",
    long_chapter: "6_network/6.2_network_plot",
    route: "/analysisProcess/networkAnalysis/visualizeNetwork"
  },
  topology: {
    first_index: 5,
    second_index: 2,
    first_name: "关联网络分析",
    second_name: "拓扑指数",
    chapter: "topology",
    long_chapter: "6_network/6.3_topology",
    route: "/analysisProcess/networkAnalysis/topologicalIndex"
  },
  degree: {
    first_index: 5,
    second_index: 3,
    first_name: "关联网络分析",
    second_name: "度分布",
    chapter: "degree",
    long_chapter: "6_network/6.4_degree",
    route: "/analysisProcess/networkAnalysis/degreeDistr"
  },
  zipi: {
    first_index: 5,
    second_index: 4,
    first_name: "关联网络分析",
    second_name: "ZIPI图",
    chapter: "zipi",
    long_chapter: "6_network/6.5_zipi",
    route: "/analysisProcess/networkAnalysis/zipiPage"
  },
  picrust2: {
    first_index: 6,
    second_index: 0,
    first_name: "功能潜能预测",
    second_name: "PICRUSt2分析",
    chapter: "picrust2",
    long_chapter: "7_function/7.1_picrust2",
    route: "/analysisProcess/potentialPrediction/PICRUSt2"
  },
  fun_pcoa: {
    first_index: 6,
    second_index: 1,
    first_name: "功能潜能预测",
    second_name: "功能单元PCoA分析",
    chapter: "fun_pcoa",
    long_chapter: "7_function/7.2_fun_pcoa",
    route: "/analysisProcess/potentialPrediction/functionalBeta"
  },
  path_stats: {
    first_index: 6,
    second_index: 2,
    first_name: "功能潜能预测",
    second_name: "代谢通路统计",
    chapter: "path_stats",
    long_chapter: "7_function/7.3_path_stats",
    route: "/analysisProcess/potentialPrediction/metabolicPathway"
  },
  path_comparison: {
    first_index: 6,
    second_index: 3,
    first_name: "功能潜能预测",
    second_name: "代谢通路差异分析",
    chapter: "path_comparison",
    long_chapter: "7_function/7.4_path_comparison",
    route: "/analysisProcess/potentialPrediction/metabolicPathwayAnalysis"
  },
  path2taxa: {
    first_index: 6,
    second_index: 4,
    first_name: "功能潜能预测",
    second_name: "代谢通路的物种组成",
    chapter: "path2taxa",
    long_chapter: "7_function/7.5_path2taxa",
    route: "/analysisProcess/potentialPrediction/differentialPathway"
  }
};

// 转录组章节
export const transcriptomeClass = {
  expression: {
    first_index: 0,
    second_index: 0,
    first_name: "表达量分析",
    second_name: "表达量分析",
    chapter: "expression",
    long_chapter: "4_expression/4.1_expression",
    route: "/transcriptomeProcess/expressionAnalysis/expression"
  },
  correlation: {
    first_index: 0,
    second_index: 1,
    first_name: "表达量分析",
    second_name: "相关性分析",
    chapter: "correlation",
    long_chapter: "4_expression/4.5_correlation",
    route: "/transcriptomeProcess/expressionAnalysis/correlation"
  },
  PCA: {
    // TRPCA
    first_index: 0,
    second_index: 2,
    first_name: "表达量分析",
    second_name: "PCA分析",
    chapter: "TRPCA",
    long_chapter: "4_expression/4.6_PCA",
    route: "/transcriptomeProcess/expressionAnalysis/PCA"
  },
  diffExp: {
    first_index: 1,
    second_index: 0,
    first_name: "表达差异分析",
    second_name: "差异表达分析",
    chapter: "diffExp",
    long_chapter: "5_diffExp/5.1_diffExp",
    route: "/transcriptomeProcess/diffExpAnalysis/diffExp"
  },
  diffStats: {
    first_index: 1,
    second_index: 1,
    first_name: "表达差异分析",
    second_name: "差异表达结果统计",
    chapter: "diffStats",
    long_chapter: "5_diffExp/5.2_diffStats",
    route: "/transcriptomeProcess/diffExpAnalysis/diffStats"
  },
  volcano: {
    first_index: 1,
    second_index: 2,
    first_name: "表达差异分析",
    second_name: "火山图",
    chapter: "volcano",
    long_chapter: "5_diffExp/5.3_volcano",
    route: "/transcriptomeProcess/diffExpAnalysis/volcano"
  },
  TRStaticHeatmap: {
    first_index: 1,
    second_index: 3,
    first_name: "表达差异分析",
    second_name: "聚类分析",
    chapter: "TRStaticHeatmap",
    long_chapter: "5_diffExp/5.4_heatmap",
    route: "/transcriptomeProcess/diffExpAnalysis/heatmapAnalysis"
  },
  trend: {
    first_index: 1,
    second_index: 4,
    first_name: "表达差异分析",
    second_name: "趋势分析",
    chapter: "trend",
    long_chapter: "5_diffExp/5.5_trend",
    route: "/transcriptomeProcess/diffExpAnalysis/trend"
  },
  venn: {
    first_index: 1,
    second_index: 5,
    first_name: "表达差异分析",
    second_name: "差异基因韦恩图",
    chapter: "venn",
    long_chapter: "5_diffExp/5.6_venn",
    route: "/transcriptomeProcess/diffExpAnalysis/groupDiffVeen"
  },
  genomeCircos: {
    first_index: 1,
    second_index: 6,
    first_name: "表达差异分析",
    second_name: "基因组圈图",
    chapter: "genomeCircos",
    long_chapter: "5_diffExp/5.7_genomeCircos",
    route: "/transcriptomeProcess/diffExpAnalysis/genomeCircos"
  },
  PPI: {
    first_index: 1,
    second_index: 7,
    first_name: "表达差异分析",
    second_name: "蛋白网络互作分析",
    chapter: "PPI",
    long_chapter: "5_diffExp/5.8_PPI",
    route: "/transcriptomeProcess/diffExpAnalysis/PPI"
  },
  goEnrichment: {
    first_index: 2,
    second_index: 0,
    first_name: "富集分析",
    second_name: "Go富集分析",
    chapter: "goEnrichment",
    long_chapter: "6_enrichment/6.1_goEnrichment",
    route: "/transcriptomeProcess/enrichment/goEnrichment"
  },
  keggEnrichment: {
    first_index: 2,
    second_index: 1,
    first_name: "富集分析",
    second_name: "KEGG富集分析",
    chapter: "keggEnrichment",
    long_chapter: "6_enrichment/6.2_keggEnrichment",
    route: "/transcriptomeProcess/enrichment/keggEnrichment"
  },
  diffExpTf: {
    first_index: 3,
    second_index: 0,
    first_name: "转录因子分析",
    second_name: "差异表达转录因子分布",
    chapter: "diffExpTf",
    long_chapter: "9_tf/9.2_diffExpTf",
    route: "/transcriptomeProcess/tf/diffExpTf"
  }
};

// 转换数据结构
export const dataTransformMenu = (chapterObj, data, type) => {
  if (
    !chapterObj ||
    !data ||
    !data.length ||
    Object.prototype.toString.call(data) !== "[object Array]"
  )
    return [];
  let arr = [];
  data.forEach((item, index) => {
    // 判断是否有一级章节
    if (
      !arr[chapterObj[item.chapter].first_index] ||
      arr[chapterObj[item.chapter].first_index].index !==
        chapterObj[item.chapter].first_index
    ) {
      arr[chapterObj[item.chapter].first_index] = {
        children: [],
        chapter: item.chapter,
        name: chapterObj[item.chapter].first_name,
        index: chapterObj[item.chapter].first_index
      };
    }

    // 判断是否有二级章节
    if (arr[chapterObj[item.chapter].first_index].children.length) {
      if (
        !arr[chapterObj[item.chapter].first_index].children[
          chapterObj[item.chapter].second_index
        ]
      ) {
        arr[chapterObj[item.chapter].first_index].children[
          chapterObj[item.chapter].second_index
        ] = {
          index: chapterObj[item.chapter].second_index,
          name: chapterObj[item.chapter].second_name,
          children: []
        };
      }
    } else {
      arr[chapterObj[item.chapter].first_index].children[
        chapterObj[item.chapter].second_index
      ] = {
        index: chapterObj[item.chapter].second_index,
        name: chapterObj[item.chapter].second_name,
        children: []
      };
    }
    arr[chapterObj[item.chapter].first_index].children[
      chapterObj[item.chapter].second_index
    ].children.push({
      name: item.record,
      state: item.state,
      chapter:
        type === "transcriptome" && item.chapter === "PCA"
          ? "TRPCA"
          : item.chapter,
      task_id: item.task_id,
      error_reason: item.error_reason,
      long_chapter: chapterObj[item.chapter].long_chapter,
      route: chapterObj[item.chapter].route
    });
  });

  arr = arr.filter((item, index) => {
    if (item) {
      item.children = item.children.filter((val, i) => val);
    }
    return item;
  });
  return arr;
};
