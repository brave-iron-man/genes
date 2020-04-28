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
  // {
  //   path: "/itemWrap",
  //   name: "项目中心",
  //   key: "itemWrap",
  //   childRoutes: [
  //     {
  //       path: "/drawProjectWrap",
  //       name: "绘图项目",
  //       key: "drawProjectWrap",
  //       selected: false
  //     },
  //     {
  //       path: "/analyseProject",
  //       name: "分析项目",
  //       key: "analyseProject",
  //       selected: false
  //     },
  //     {
  //       path: "/projectData",
  //       name: "项目数据",
  //       key: "projectData",
  //       selected: false
  //     }
  //   ]
  // },
  {
    path: "/applyWrap",
    name: "应用中心",
    key: "applyWrap",
    childRoutes: [
      {
        path: "/drawTool",
        name: "云图汇",
        key: "drawTool",
        selected: false
      },
      {
        path: "/analysisProcess",
        name: "云分析",
        key: "analysisProcess",
        selected: false
      },
      {
        path: "/genecollege",
        name: "云学院",
        key: "genecollege",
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
      // {
      //   path: "/feedback",
      //   name: "反馈",
      //   key: "feedback",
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

// 这是管理员的backendRoutes
const backendRoutesAdmin = [...backendRoutes, center];
const backendRoutesManage = [...JSON.parse(JSON.stringify(backendRoutes))];
backendRoutesManage[2].childRoutes.push({
  path: "/projectManage",
  name: "项目管理",
  key: "projectManage",
  selected: false
});

const AnalysisRoutes = [
  // {
  //   path: "/analysisOverview",
  //   name: "总览",
  //   key: "analysisOverview",
  //   selected: false
  // },
  // {
  //   path: "/microbiologicalAnalysis",
  //   name: "微生物基因组分析",
  //   key: "microbiologicalAnalysis",
  //   icon: "icon-microbio",
  //   childRoutes: [
  //     {
  //       path: "/diversityAnalysis",
  //       name: "微生物多样性分析",
  //       key: "diversityAnalysis",
  //       selected: false
  //     }
  //   ]
  // },
  {
    path: "/diversityAnalysis",
    name: "微生物多样性分析",
    key: "diversityAnalysis",
    icon: "icon-microbio",
    selected: false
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
        path: "/classificationTree",
        name: "分类等级树图",
        key: "classificationTree",
        selected: false
      },
      {
        path: "/phyTree",
        // path: "/graPhlAn",
        name: "进化树图",
        key: "phyTree",
        // key: "graPhlAn",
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
        path: "/sparseCurve",
        name: "稀疏曲线",
        key: "sparseCurve",
        selected: false
      },
      {
        path: "/speciesAccumulationCurve",
        name: "物种累积曲线",
        key: "speciesAccumulationCurve",
        selected: false
      },
      {
        path: "/abundanceGradeCurve",
        name: "丰度等级曲线",
        key: "abundanceGradeCurve",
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
        // path: "/UPGMA",
        name: "层次聚类分析",
        key: "hclust",
        // key: "UPGMA",
        selected: false
      },
      {
        path: "/differenceAnalysis",
        name: "组间差异分析",
        key: "differenceAnalysis",
        selected: false
      }
      // {
      //   path: "/adonisAnalysis",
      //   name: "Adonis差异分析",
      //   key: "adonisAnalysis",
      //   selected: false
      // }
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
        path: "/veen",
        name: "ASV/OTU韦恩图",
        key: "veen",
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
        path: "/stochasticAnalysis",
        name: "随机森林分析",
        key: "stochasticAnalysis",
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
        path: "/constructionNetwork",
        name: "关联网络的绘制",
        key: "constructionNetwork",
        selected: false
      },
      {
        path: "/topologicalIndex",
        name: "拓扑指数",
        key: "topologicalIndex",
        selected: false
      },
      {
        path: "/dominantSpecies",
        name: "度分布",
        key: "dominantSpecies",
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
        path: "/functionalUnit",
        name: "功能单元PCoA分析",
        key: "functionalUnit",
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
        name: "差异通路的物种组成",
        key: "differentialPathway",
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
    path: "/appendixPage",
    name: "附录",
    key: "appendixPage",
    icon: "icon-supplement",
    selected: false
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

export {
  backendRoutesAdmin,
  backendRoutes,
  AnalysisRoutes,
  AnalysisProcessRoutes,
  backendRoutesManage,
  projectManageRoutes,
  projectManageOperateRoutes,
  projectManageTecRoutes
};
