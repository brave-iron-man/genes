const backendRoutes = [
  {
    path: "/overviewInfo",
    name: "信息总览",
    key: "overviewInfo",
    selected: false
  },
  {
    path: "/personWrap",
    name: "个人中心",
    key: "personWrap",
    childRoutes: [
      {
        path: "/basicInfo",
        name: "基本信息",
        key: "basicInfo",
        selected: false
      },
      {
        path: "/amendInfo",
        name: "修改信息",
        key: "amendInfo",
        selected: false
      },
      {
        path: "/securitySetWrap",
        name: "安全设置",
        key: "securitySetWrap",
        selected: false
      }
    ]
  },
  {
    path: "/mailWrap",
    name: "消息中心",
    key: "mailWrap",
    childRoutes: [
      {
        path: "/mail",
        name: "站内信",
        key: "mail",
        selected: false
      },
      {
        path: "/feedbackList",
        name: "反馈列表",
        key: "feedbackList",
        selected: false
      }
    ]
  },
  {
    path: "/yunbei",
    name: "云贝中心",
    key: "yunbei",
    childRoutes: [
      {
        path: "/yunbeiDetail",
        name: "云贝明细",
        key: "yunbeiDetail",
        selected: false
      }
      // {
      //   path: "/rechargeCenter",
      //   name: "充值中心",
      //   key: "rechargeCenter",
      //   selected: false
      // },
      // {
      //   path: "/rechargeDetail",
      //   name: "充值明细",
      //   key: "rechargeDetail",
      //   selected: false
      // }
    ]
  }
];
const center = {
  path: "/center",
  name: "文档中心",
  key: "center",
  childRoutes: [
    {
      path: "/cloudplot",
      name: "云图汇",
      key: "cloudplot",
      selected: false
    },
    {
      path: "/cloudanalysis",
      name: "云分析",
      key: "cloudanalysis",
      selected: false
    },
    {
      path: "/cloudInstitute",
      name: "云学院",
      key: "cloudInstitute",
      selected: false
    }
  ]
};

const sourceMaterial = {
  path: "/source",
  name: "素材中心",
  key: "source",
  childRoutes: [
    {
      path: "/sourceMaterial",
      name: "上传图片",
      key: "sourceMaterial",
      selected: false
    }
  ]
};

// 这是管理员的backendRoutes
const backendRoutesAdmin = [...backendRoutes, center];
const backendRoutesAdminSource = [...backendRoutes, center, sourceMaterial];
const backendRoutesManage = [...JSON.parse(JSON.stringify(backendRoutes))];
const AnalysisRoutes =
  location.origin == "https://develop.genescloud.cn/" ||
  location.origin == "https://test.genescloud.cn/"
    ? [
        {
          path: "/overView",
          name: "产品总览",
          key: "overView",
          icon: "icon-p_overview",
          selected: false
        },
        {
          path: "/diversityAnalysis",
          name: "微生物多样性分析",
          key: "diversityAnalysis",
          icon: "icon-microbio",
          selected: false
        },
        {
          path: "/transcriptome",
          name: "真核有参转录组分析",
          key: "transcriptome",
          icon: "icon-transcription",
          selected: false
        },
        {
          path: "/bsaAnalysis",
          name: "BSA性状定位分析",
          key: "bsaAnalysis",
          icon_symbol: "icon-BSA",
          selected: false
        },
        {
          path: "/unicellularAnalysis",
          name: "单细胞浏览器",
          key: "unicellularAnalysis",
          icon_symbol: "icon-unicellular",
          selected: false
        }
      ]
    : [
        {
          path: "/overView",
          name: "产品总览",
          key: "overView",
          icon: "icon-p_overview",
          selected: false
        },
        {
          path: "/diversityAnalysis",
          name: "微生物多样性分析",
          key: "diversityAnalysis",
          icon: "icon-microbio",
          selected: false
        },
        {
          path: "/transcriptome",
          name: "真核有参转录组分析",
          key: "transcriptome",
          icon: "icon-transcription",
          selected: false
        },
        {
          path: "/bsaAnalysis",
          name: "BSA性状定位分析",
          key: "bsaAnalysis",
          icon_symbol: "icon-BSA",
          selected: false
        }
      ];

console.log(location.origin);

const BsaAnalysisProcessRouters = [
  {
    path: "/bsaAnalysisOverview",
    name: "项目概况",
    key: "bsaAnalysisOverview",
    icon: "icon-project-overview",
    selected: false
  },
  {
    path: "/dataProcessing",
    name: "数据整理与质控",
    key: "dataProcessing",
    icon: "icon-qc",
    childRoutes: [
      {
        path: "/dataProcessingIntroduce",
        name: "分析介绍",
        key: "dataProcessingIntroduce",
        selected: false
      },
      {
        path: "/dataSorting",
        name: "数据整理",
        key: "dataSorting",
        selected: false
      },
      {
        path: "/dataFiltering",
        name: "数据过滤",
        key: "dataFiltering",
        selected: false
      },
      {
        path: "/baseMassDistribution",
        name: "碱基平均质量分布",
        key: "baseMassDistribution",
        selected: false
      },
      {
        path: "/baseErrorRateDistribution",
        name: "碱基平均错误率分布",
        key: "baseErrorRateDistribution",
        selected: false
      },
      {
        path: "/baseContentDistribution",
        name: "碱基含量分布",
        key: "baseContentDistribution",
        selected: false
      }
    ]
  },
  {
    path: "/comparativeAnalysis",
    name: "比对分析",
    key: "comparativeAnalysis",
    icon: "icon-comparison",
    childRoutes: [
      {
        path: "/comparativeAnalysisIntroduce",
        name: "分析介绍",
        key: "comparativeAnalysisIntroduce",
        selected: false
      },
      {
        path: "/genomeSorting",
        name: "参考基因组整理",
        key: "genomeSorting",
        selected: false
      },
      {
        path: "/comparisonResultStatistics",
        name: "比对结果统计",
        key: "comparisonResultStatistics",
        selected: false
      },
      {
        path: "/comparisonDepth",
        name: "比对深度和覆盖度结果统计",
        key: "comparisonDepth",
        selected: false
      }
    ]
  },
  {
    path: "/snpDetection",
    name: "SNP检测",
    key: "snpDetection",
    icon: "icon-SNP",
    childRoutes: [
      {
        path: "/SNPdetectionIntroduce",
        name: "分析介绍",
        key: "SNPdetectionIntroduce",
        selected: false
      },
      {
        path: "/SNPdetectionAndStatistics",
        name: "SNP检测及统计",
        key: "SNPdetectionAndStatistics",
        selected: false
      },
      {
        path: "/SNPcolorBody",
        name: "SNP染色体上的分布",
        key: "SNPcolorBody",
        selected: false
      },
      {
        path: "/basePreference",
        name: "SNP突变碱基偏好性分析",
        key: "basePreference",
        selected: false
      },
      {
        path: "/mutationSpectrum",
        name: "SNP突变频谱分析",
        key: "mutationSpectrum",
        selected: false
      },
      {
        path: "/SNPnotes",
        name: "SNP注释及结果统计",
        key: "SNPnotes",
        selected: false
      }
    ]
  },
  {
    path: "/inDelDetection",
    name: "InDel检测",
    key: "inDelDetection",
    icon: "icon-INdel",
    childRoutes: [
      {
        path: "/inDelDetectionIntroduce",
        name: "分析介绍",
        key: "inDelDetectionIntroduce",
        selected: false
      },
      {
        path: "/inDelDetectionAndStatistics",
        name: "InDel检测及统计",
        key: "inDelDetectionAndStatistics",
        selected: false
      },
      {
        path: "/inDelLengthDistribution",
        name: "InDel长度分布",
        key: "inDelLengthDistribution",
        selected: false
      },
      {
        path: "/inDelnotes",
        name: "InDel注释及结果统计",
        key: "inDelnotes",
        selected: false
      }
    ]
  },
  {
    path: "/snpIndexAnalysis",
    name: "SNPindex分析",
    key: "snpIndexAnalysis",
    icon: "icon-SNPindex",
    childRoutes: [
      {
        path: "/snpIndexIntroduce",
        name: "分析介绍",
        key: "snpIndexIntroduce",
        selected: false
      },
      {
        path: "/snpIndexCalculation",
        name: "SNPindex计算",
        key: "snpIndexCalculation",
        selected: false
      },
      {
        path: "/snpIndexDistribution",
        name: "SNPindex分析",
        key: "snpIndexDistribution",
        selected: false
      },
      {
        path: "/regionalAnalysisOfTargetTraits",
        name: "目标性状区域分析",
        key: "regionalAnalysisOfTargetTraits",
        selected: false
      },
      {
        path: "/targetRegionGeneGo",
        name: "目标区域GO富集分析",
        key: "targetRegionGeneGo",
        selected: false
      },
      {
        path: "/targetRegionGeneKegg",
        name: "目标区域KEGG富集分析",
        key: "targetRegionGeneKegg",
        selected: false
      }
    ]
  },
  {
    path: "/edAnalysis",
    name: "ED分析",
    key: "edAnalysis",
    icon: "icon-ED",
    childRoutes: [
      {
        path: "/edAnalysisIntroduce",
        name: "分析介绍",
        key: "edAnalysisIntroduce",
        selected: false
      },
      {
        path: "/edCalculation",
        name: "ED计算",
        key: "edCalculation",
        selected: false
      },
      {
        path: "/edDistribution",
        name: "ED分布",
        key: "edDistribution",
        selected: false
      },
      {
        path: "/edTarget",
        name: "目标性状区域分析",
        key: "edTarget",
        selected: false
      },
      {
        path: "/edTargetGo",
        name: "目标区域GO富集分析",
        key: "edTargetGo",
        selected: false
      },
      {
        path: "/edTargetKegg",
        name: "目标区域KEGG富集分析",
        key: "edTargetKegg",
        selected: false
      }
    ]
  },
  {
    path: "/gpsAnalysis",
    name: "GPS分析",
    key: "gpsAnalysis",
    icon: "icon-GPS",
    childRoutes: [
      {
        path: "/gpsAnalysisIntroduce",
        name: "分析介绍",
        key: "gpsAnalysisIntroduce",
        selected: false
      },
      {
        path: "/gpsCalculation",
        name: "GPS计算",
        key: "gpsCalculation",
        selected: false
      },
      {
        path: "/gpsDistribution",
        name: "GPS分布",
        key: "gpsDistribution",
        selected: false
      },
      {
        path: "/gpsRegionalAnalysisOfTargetTraits",
        name: "目标性状区域分析",
        key: "gpsRegionalAnalysisOfTargetTraits",
        selected: false
      },
      {
        path: "/gpsTargetRegionGeneGo",
        name: "目标区域GO富集分析",
        key: "gpsTargetRegionGeneGo",
        selected: false
      },
      {
        path: "/gpsTargetRegionGeneKegg",
        name: "目标区域KEGG富集分析",
        key: "gpsTargetRegionGeneKegg",
        selected: false
      }
    ]
  },
  {
    path: "/mutMapAnalysis",
    name: "MutMap分析",
    key: "mutMapAnalysis",
    icon: "icon-Mutmap",
    childRoutes: [
      {
        path: "/mutMapAnalysisIntroduce",
        name: "分析介绍",
        key: "mutMapAnalysisIntroduce",
        selected: false
      },
      {
        path: "/mutMapCalculation",
        name: "MutMap计算",
        key: "mutMapCalculation",
        selected: false
      },
      {
        path: "/mutMapDistribution",
        name: "MutMap分布",
        key: "mutMapDistribution",
        selected: false
      },
      {
        path: "/mutMapTarget",
        name: "目标性状区域分析",
        key: "mutMapTarget",
        selected: false
      },
      {
        path: "/mutMapTargetGo",
        name: "目标区域GO富集分析",
        key: "mutMapTargetGo",
        selected: false
      },
      {
        path: "/mutMapTargetKegg",
        name: "目标区域KEGG富集分析",
        key: "mutMapTargetKegg",
        selected: false
      }
    ]
  },
  {
    path: "/candidateRegionAnalysis",
    name: "候选区域分析",
    key: "candidateRegionAnalysis",
    icon: "icon-customize",
    childRoutes: [
      {
        path: "/candidateIntroduce",
        name: "分析介绍",
        key: "candidateIntroduce",
        selected: false
      },
      {
        path: "/customCandidateArea",
        name: "自定义候选区域",
        key: "customCandidateArea",
        selected: false
      },
      {
        path: "/customCandidateGo",
        name: "自定义区域GO富集分析",
        key: "customCandidateGo",
        selected: false
      },
      {
        path: "/customCandidateKegg",
        name: "自定义区域KEGG富集分析",
        key: "customCandidateKegg",
        selected: false
      },
      {
        path: "/targetSitePrimer",
        name: "自定义候选区域引物设计",
        key: "targetSitePrimer",
        selected: false
      },
      {
        path: "/targetSequence",
        name: "自定义候选区域序列提取",
        key: "targetSequence",
        selected: false
      }
    ]
  }
];

const AnalysisProcessRoutes = [
  {
    path: "/projectOverview",
    name: "项目概况",
    key: "projectOverview",
    icon: "icon-project-overview",
    selected: false
  },
  {
    path: "/sequenceAnalysis",
    name: "序列处理分析",
    key: "sequenceAnalysis",
    icon: "icon-dna",
    childRoutes: [
      {
        path: "/sequenceIntroduce",
        name: "分析介绍",
        key: "sequenceIntroduce",
        selected: false
      },
      {
        path: "/sequentialDenoising",
        name: "序列去噪或聚类",
        key: "sequentialDenoising",
        selected: false
      },
      {
        path: "/sequenceLengthDistr",
        name: "序列长度分布",
        key: "sequenceLengthDistr",
        selected: false
      },
      {
        path: "/speciesClassification",
        name: "物种分类学注释",
        key: "speciesClassification",
        selected: false
      },
      {
        path: "/constructionTrees",
        name: "构建系统发育树",
        key: "constructionTrees",
        selected: false
      },
      {
        path: "/asvOtu",
        name: "ASV/OTU表抽平",
        key: "asvOtu",
        selected: false
      }
    ]
  },
  {
    path: "/compositionAnalysis",
    name: "物种组成分析",
    key: "compositionAnalysis",
    icon: "icon-composition",
    childRoutes: [
      {
        path: "/compositionIntroduce",
        name: "分析介绍",
        key: "compositionIntroduce",
        selected: false
      },
      {
        path: "/classifiedStatistics",
        name: "分类单元数统计",
        key: "classifiedStatistics",
        selected: false
      },
      {
        path: "/classificationAnalysis",
        name: "分类学组成分析",
        key: "classificationAnalysis",
        selected: false
      },
      {
        path: "/taxonomicTree",
        name: "分类等级树图",
        key: "taxonomicTree",
        selected: false
      },
      {
        path: "/phyloTree",
        name: "进化树图",
        key: "phyloTree",
        selected: false
      },
      {
        path: "/krona",
        name: "Krona物种组成图",
        key: "krona",
        selected: false
      }
    ]
  },
  {
    path: "/alphaAnalysis",
    name: "Alpha多样性分析",
    key: "alphaAnalysis",
    icon: "icon-alpha",
    childRoutes: [
      {
        path: "/alphaAnalysisIntroduce",
        name: "分析介绍",
        key: "alphaAnalysisIntroduce",
        selected: false
      },
      {
        path: "/alphaIndex",
        name: "Alpha多样性指数",
        key: "alphaIndex",
        selected: false
      },
      {
        path: "/arare",
        name: "稀疏曲线",
        key: "arare",
        selected: false
      },
      {
        path: "/specaccum",
        name: "物种累积曲线",
        key: "specaccum",
        selected: false
      },
      {
        path: "/rabund",
        name: "丰度等级曲线",
        key: "rabund",
        selected: false
      }
    ]
  },
  {
    path: "/BetaAnalysis",
    name: "Beta多样性分析",
    key: "BetaAnalysis",
    icon: "icon-beta",
    childRoutes: [
      {
        path: "/BetaAnalysisIntroduce",
        name: "分析介绍",
        key: "BetaAnalysisIntroduce",
        selected: false
      },
      {
        path: "/pcoaAnalysis",
        name: "距离矩阵与PCoA分析",
        key: "pcoaAnalysis",
        selected: false
      },
      {
        path: "/NMDSAnalysis",
        name: "NMDS分析",
        key: "NMDSAnalysis",
        selected: false
      },
      {
        path: "/hclust",
        name: "层次聚类分析",
        key: "hclust",
        selected: false
      },
      {
        path: "/differenceAnalysis",
        name: "组间差异分析",
        key: "differenceAnalysis",
        selected: false
      }
    ]
  },
  {
    path: "/differenceAnalysis",
    name: "物种差异与标志物种分析",
    key: "differenceAnalysis",
    icon: "icon-difference",
    childRoutes: [
      {
        path: "/analysisIntroduce",
        name: "分析介绍",
        key: "analysisIntroduce",
        selected: false
      },
      {
        path: "/venn",
        name: "ASV/OTU韦恩图",
        key: "venn",
        selected: false
      },
      {
        path: "/heatMap",
        name: "物种组成热图",
        key: "heatMap",
        selected: false
      },
      {
        path: "/PCA",
        name: "PCA分析",
        key: "PCA",
        selected: false
      },
      {
        path: "/metagenomeSeq",
        name: "MetagenomeSeq分析",
        key: "metagenomeSeq",
        selected: false
      },
      {
        path: "/LEfSe",
        name: "LEfSe分析",
        key: "LEfSe",
        selected: false
      },
      {
        path: "/OPLS-DA",
        name: "OPLS-DA分析",
        key: "OPLS-DA",
        selected: false
      },
      {
        path: "/randomForest",
        name: "随机森林分析",
        key: "randomForest",
        selected: false
      }
    ]
  },
  {
    path: "/networkAnalysis",
    name: "关联网络分析",
    key: "networkAnalysis",
    icon: "icon-association",
    childRoutes: [
      {
        path: "/networkIntroduce",
        name: "分析介绍",
        key: "networkIntroduce",
        selected: false
      },
      {
        path: "/createNetwork",
        name: "关联网络的构建",
        key: "createNetwork",
        selected: false
      },
      {
        path: "/visualizeNetwork",
        name: "关联网络的绘制",
        key: "visualizeNetwork",
        selected: false
      },
      {
        path: "/topologicalIndex",
        name: "拓扑指数",
        key: "topologicalIndex",
        selected: false
      },
      {
        path: "/degreeDistr",
        name: "度分布",
        key: "degreeDistr",
        selected: false
      },
      {
        path: "/zipiPage",
        name: "ZIPI图",
        key: "zipiPage",
        selected: false
      }
    ]
  },
  {
    path: "/potentialPrediction",
    name: "功能潜能预测",
    key: "potentialPrediction",
    icon: "icon-Foresee",
    childRoutes: [
      {
        path: "/potentialIntroduce",
        name: "功能介绍",
        key: "potentialIntroduce",
        selected: false
      },
      {
        path: "/PICRUSt2",
        name: "PICRUSt2分析",
        key: "PICRUSt2",
        selected: false
      },
      {
        path: "/functionalBeta",
        name: "功能单元PCoA分析",
        key: "functionalBeta",
        selected: false
      },
      {
        path: "/metabolicPathway",
        name: "代谢通路统计",
        key: "metabolicPathway",
        selected: false
      },
      {
        path: "/metabolicPathwayAnalysis",
        name: "代谢通路差异分析",
        key: "metabolicPathwayAnalysis",
        selected: false
      },
      {
        path: "/differentialPathway",
        name: "代谢通路的物种组成",
        key: "differentialPathway",
        selected: false
      }
    ]
  },
  {
    path: "/appendixPage",
    name: "附录",
    key: "appendixPage",
    icon: "icon-supplement",
    childRoutes: [
      {
        path: "/documentStructure",
        name: "文档结构",
        key: "documentStructure",
        selected: false
      },
      {
        path: "/qiimeDescription",
        name: "QIIME2文件格式说明",
        key: "qiimeDescription",
        selected: false
      },
      {
        path: "/methodExample",
        name: "方法描述示例",
        key: "methodExample",
        selected: false
      },
      {
        path: "/schedule",
        name: "附表",
        key: "schedule",
        selected: false
      },
      {
        path: "/moreAnalysis",
        name: "更多分析的可能性",
        key: "moreAnalysis",
        selected: false
      }
    ]
  },
  {
    path: "/referencePage",
    name: "参考文献",
    key: "referencePage",
    icon: "icon-reference",
    selected: false
  },
  {
    path: "/downloadPage",
    name: "标书撰写大礼包",
    key: "downloadPage",
    icon: "icon-write",
    selected: false,
    icon2: "icon-new"
  }
];

const TranscriptomeProcessRoutes = [
  {
    path: "/transcriptomeOverview",
    name: "项目概况",
    key: "transcriptomeOverview",
    icon: "icon-project-overview",
    selected: false
  },
  {
    path: "/intelligentAnalysis",
    name: "一键分析",
    key: "intelligentAnalysis",
    icon: "icon-fast",
    icon2: "icon-new1"
  },
  {
    path: "/rawDataQC",
    name: "原始数据处理与质控",
    key: "rawDataQC",
    icon: "icon-qc",
    childRoutes: [
      {
        path: "/rawDataIntroduce",
        name: "分析介绍",
        key: "rawDataIntroduce",
        selected: false
      },
      {
        path: "/rawSummary",
        name: "数据整理",
        key: "rawSummary",
        selected: false
      },
      {
        path: "/cleanSummary",
        name: "数据过滤",
        key: "cleanSummary",
        selected: false
      },
      {
        path: "/perBaseQuality",
        name: "碱基质量分布",
        key: "perBaseQuality",
        selected: false
      },
      {
        path: "/perBaseSeqContent",
        name: "碱基含量分布",
        key: "perBaseSeqContent",
        selected: false
      },
      {
        path: "/perSeqQuality",
        name: "Reads平均质量分布",
        key: "perSeqQuality",
        selected: false
      }
    ]
  },
  {
    path: "/mapStat",
    name: "比对分析",
    key: "mapStat",
    icon: "icon-comparison",
    childRoutes: [
      {
        path: "/mapStatIntroduce",
        name: "分析介绍",
        key: "mapStatIntroduce",
        selected: false
      },
      {
        path: "/mapSummary",
        name: "比对结果统计",
        key: "mapSummary",
        selected: false
      }
    ]
  },
  {
    path: "/mapQC",
    name: "比对结果质控",
    key: "mapQC",
    icon: "icon-result1",
    childRoutes: [
      {
        path: "/mapQCIntroduce",
        name: "分析介绍",
        key: "mapQCIntroduce",
        selected: false
      },
      {
        path: "/geneBodyCoverage",
        name: "基因覆盖均一度",
        key: "geneBodyCoverage",
        selected: false
      },
      {
        path: "/saturation",
        name: "饱和度分析",
        key: "saturation",
        selected: false
      },
      {
        path: "/readDistribution",
        name: "比对区域分布统计",
        key: "readDistribution",
        selected: false
      }
    ]
  },
  {
    path: "/expressionAnalysis",
    name: "表达量分析",
    key: "expressionAnalysis",
    icon: "icon-expression_level",
    childRoutes: [
      {
        path: "/expressionIntroduce",
        name: "分析介绍",
        key: "expressionIntroduce",
        selected: false
      },
      {
        path: "/expression",
        name: "表达量分析",
        key: "expression",
        selected: false
      },
      {
        path: "/fpkmDistribution",
        name: "表达量区间统计",
        key: "fpkmDistribution",
        selected: false
      },
      {
        path: "/geneBiotypeStat",
        name: "样本已知基因类型分布",
        key: "geneBiotypeStat",
        selected: false
      },
      {
        path: "/fpkmDensity",
        name: "FPKM密度分布",
        key: "fpkmDensity",
        selected: false
      },
      {
        path: "/fpkmDensityViolin",
        name: "FPKM密度小提琴图",
        key: "fpkmDensityViolin",
        selected: false
      },
      {
        path: "/correlation",
        name: "相关性分析",
        key: "correlation",
        selected: false
      },
      {
        path: "/PCA",
        name: "PCA分析",
        key: "PCA",
        selected: false
      }
    ]
  },
  {
    path: "/diffExpAnalysis",
    name: "表达差异分析",
    key: "diffExpAnalysis",
    icon: "icon-difference1",
    childRoutes: [
      {
        path: "/diffExpIntroduce",
        name: "分析介绍",
        key: "diffExpIntroduce",
        selected: false
      },
      {
        path: "/diffExp",
        name: "差异表达分析",
        key: "diffExp",
        selected: false
      },
      {
        path: "/diffStats",
        name: "差异表达结果统计",
        key: "diffStats",
        selected: false
      },
      {
        path: "/volcano",
        name: "火山图",
        key: "volcano",
        selected: false
      },
      {
        path: "/heatmap",
        name: "聚类分析",
        key: "heatmap",
        selected: false
      },
      {
        path: "/heatmapAnalysis",
        name: "聚类分析(优化版)",
        key: "heatmapAnalysis",
        selected: false
      },
      {
        path: "/trend",
        name: "趋势分析",
        key: "trend",
        selected: false
      },
      {
        path: "/groupDiffVeen",
        name: "差异基因韦恩图",
        key: "groupDiffVeen",
        selected: false
      },
      {
        path: "/genomeCircos",
        name: "基因组圈图",
        key: "genomeCircos",
        selected: false
      },
      {
        path: "/PPI",
        name: "蛋白网络互作分析",
        key: "PPI",
        selected: false
      },
      {
        path: "/exonDEXSeq",
        name: "外显子差异分析",
        key: "exonDEXSeq",
        selected: false
      }
    ]
  },
  {
    path: "/enrichment",
    name: "富集分析",
    key: "enrichment",
    icon: "icon-enrichment",
    childRoutes: [
      {
        path: "/enrichmentIntroduce",
        name: "分析介绍",
        key: "enrichmentIntroduce",
        selected: false
      },
      {
        path: "/goEnrichment",
        name: "GO富集分析",
        key: "goEnrichment",
        selected: false
      },
      {
        path: "/keggEnrichment",
        name: "KEGG富集分析",
        key: "keggEnrichment",
        selected: false
      }
    ]
  },
  {
    path: "/structure",
    name: "结构分析",
    key: "structure",
    icon: "icon-structural_analysis",
    childRoutes: [
      {
        path: "/structureIntroduce",
        name: "分析介绍",
        key: "structureIntroduce",
        selected: false
      },
      {
        path: "/transcript",
        name: "转录本拼接",
        key: "transcript",
        selected: false
      },
      {
        path: "/newTranscript",
        name: "新转录本分析",
        key: "newTranscript",
        selected: false
      },
      {
        path: "/UTR",
        name: "UTR优化分析",
        key: "UTR",
        selected: false
      },
      {
        path: "/diffAS",
        name: "差异可变剪切分析",
        key: "diffAS",
        selected: false
      }
    ]
  },
  {
    path: "/variantions",
    name: "变异检测",
    key: "variantions",
    icon: "icon-testing",
    childRoutes: [
      {
        path: "/variantionsIntroduce",
        name: "分析介绍",
        key: "variantionsIntroduce",
        selected: false
      },
      {
        path: "/SNP",
        name: "SNP",
        key: "SNP",
        selected: false
      },
      {
        path: "/InDel",
        name: "InDel",
        key: "InDel",
        selected: false
      },
      {
        path: "/annovar",
        name: "Annovar注释",
        key: "annovar",
        selected: false
      },
      {
        path: "/variantionStat",
        name: "突变类型统计",
        key: "variantionStat",
        selected: false
      }
    ]
  },
  {
    path: "/tf",
    name: "转录因子分析",
    key: "tf",
    icon: "icon-transcription1",
    childRoutes: [
      {
        path: "/tfIntroduce",
        name: "分析介绍",
        key: "tfIntroduce",
        selected: false
      },
      {
        path: "/tfDistribution",
        name: "转录因子家族分布",
        key: "tfDistribution",
        selected: false
      },
      {
        path: "/diffExpTf",
        name: "差异表达转录因子分布",
        key: "diffExpTf",
        selected: false
      }
    ]
  }
];

const projectManageRoutes = [
  {
    path: "/overview",
    name: "项目概况",
    key: "overview",
    icon: "icon-application",
    selected: true
  },
  {
    path: "/projectList",
    name: "项目列表",
    key: "projectList",
    icon: "icon-Item_list",
    childRoutes: [
      {
        path: "/listCloud",
        name: "云图汇",
        key: "listCloud",
        selected: false
      },
      {
        path: "/listAnalysis",
        name: "云分析",
        key: "listAnalysis",
        selected: false
      }
    ]
  },
  {
    path: "/projectData",
    name: "项目数据",
    key: "projectData",
    icon: "icon-project",
    childRoutes: [
      {
        path: "/dataCloud",
        name: "云图汇",
        key: "dataCloud",
        selected: false
      },
      {
        path: "/dataAnalysis",
        name: "云分析",
        key: "dataAnalysis",
        selected: false
      }
    ]
  }
];

const projectManageOperateRoutes = [
  ...JSON.parse(JSON.stringify(projectManageRoutes)),
  {
    path: "/projectManage",
    name: "项目管理",
    key: "projectManage",
    icon: "icon-project1",
    childRoutes: [
      {
        path: "/operate",
        name: "运营管理",
        key: "operate",
        selected: false
      }
    ]
  }
];
const projectManageTecRoutes = [
  ...JSON.parse(JSON.stringify(projectManageRoutes)),
  {
    path: "/projectManage",
    name: "项目管理",
    key: "projectManage",
    icon: "icon-project1",
    childRoutes: [
      {
        path: "/technique",
        name: "技术管理",
        key: "technique",
        selected: false
      }
    ]
  }
];

const videoRoutes = [
  {
    path: "/history",
    name: "观看历史",
    key: "history",
    icon: "icon-g_watch_history",
    selected: false
  },
  {
    path: "/collection",
    name: "我的收藏",
    key: "collection",
    icon: "icon-g_collect",
    selected: false
  },
  {
    path: "/upload",
    name: "上传视频",
    key: "upload",
    icon: "icon-g_upload",
    selected: false
  },
  {
    path: "/manage",
    name: "视频管理",
    key: "manage",
    icon: "icon-g_management",
    selected: false
  }
];

export {
  backendRoutesAdminSource,
  backendRoutesAdmin,
  backendRoutes,
  AnalysisRoutes,
  AnalysisProcessRoutes,
  TranscriptomeProcessRoutes,
  backendRoutesManage,
  projectManageRoutes,
  projectManageOperateRoutes,
  projectManageTecRoutes,
  videoRoutes,
  BsaAnalysisProcessRouters
};
