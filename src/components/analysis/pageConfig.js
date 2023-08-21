const footer_data = {
  diversityAnalysis: {
    platformFeatures: [
      {
        title: "基于QIIME2 突破QIIME2",
        children: [
          "本可视化系统以QIIME2为内核，支持目前前沿的微生物组分析方法，共包含序列处理分析、物种组成分析、Alpha/Beta多样性分析、网络分析和功能预测等7大模块，数十种前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并实现在线交互分析，使分析结果呈现更形象、直观！QIIME2交互分析流程，给您不一样的酷炫体验！"
        ]
      },
      {
        title: "分组方案 任意调整",
        children: [
          "本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数，在派森诺基因云做分析就是这么任性！"
        ]
      },
      {
        title: "图表丰富 交互炫酷",
        children: [
          "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！",
          "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
        ]
      },
      {
        title: "样品名修改 实时响应",
        children: [
          "本平台分析系统交互分析图中，样品名可以实时修改，让您的结果图片调整更加灵活。"
        ]
      }
    ],
    exampleOfResults: [
      {
        title: "分类等级树",
        img: require("./../../image/classification_tree.jpg")
      },
      {
        title: "进化树分析",
        img: require("./../../image/evo_tree_analysis.jpg")
      },
      {
        title: "Beta多样性层次聚类分析",
        img: require("./../../image/clustering_analysis.jpg")
      },
      {
        title: "随机森林分析",
        img: require("./../../image/forest_analysis.jpg")
      },
      {
        title: "关联网络的模块化分析",
        img: require("./../../image/modular_analysis.jpg")
      },
      {
        title: "PICRUSt2预测代谢通路的物种组成分析",
        img: require("./../../image/spe_composition_analysis.jpg")
      }
    ],
    alanysisProcess: {
      content: "",
      image: require("../../image/analysis-process.png")
    }
  },
  transcriptome: {
    platformFeatures: [
      {
        title: "分组方案 任意调整",
        children: [
          "本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数，在派森诺基因云做分析就是这么任性！"
        ]
      },
      {
        title: "图表丰富 交互炫酷",
        children: [
          "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！",
          "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
        ]
      },
      {
        title: "样品名修改 实时响应",
        children: [
          "本平台分析系统交互分析图中，样品名可以实时修改，让您的结果图片调整更加灵活。"
        ]
      }
    ],
    exampleOfResults: [
      {
        title: "PCA分析",
        img: require("./../../image/transcriptome_pca.png")
      },
      {
        title: "火山图",
        img: require("./../../image/transcriptome_volcano.png")
      },
      {
        title: "聚类热图",
        img: require("./../../image/transcriptome_heatmap.png")
      },
      {
        title: "趋势分析图",
        img: require("./../../image/transcriptome_trend.png")
      },
      {
        title: "富集分析气泡图",
        img: require("./../../image/transcriptome_ enrichment.png")
      },
      {
        title: "蛋白互作网络图",
        img: require("./../../image/transcriptome_ppi.png")
      }
    ],
    alanysisProcess: {
      content:
        "首先对原始下机数据（Raw Data）进行过滤，将过滤后得到的高质量序列(Clean Data)比对到该物种的参考基因组上。根据比对结果，计算每个基因的表达量。在此基础上，进一步对样品进行表达差异分析、富集分析和聚类分析。对比对上的Reads 进行拼接，还原出转录本序列。",
      image: require("../../image/transcriptome_process.png")
    }
  },
  bsaAnalysis: {
    platformFeatures: [
      {
        title: "内容全面，分析方法多，阈值线任意调整",
        children: [
          "BSA云平台可视化系统主要包括九个模块：测序数据整理与质控、比对分析、SNP检测、Indel检测、SNP-index分析、ED分析、GPS分析、Mutmap分析以及自定义候选区域分析。全面覆盖了BSA生信分析内容。",
          "每一个项目采用4种分析方法（分别是QTL-seq分析即SNPindex分析法、ED值分析、GPS（Graded Pool-seq）分析、Mutmap分析）。每一种分析方法灵活设置分析参数，比如深度参数，不同分析方法的定位结果的阈值线也可以根据需要进行任意调整，在派森诺基因云做分析就是这么任性！",
          "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
        ]
      },
      {
        title: "一键组合取多种分析方法定位结果的交集，候选区域尽情自定义",
        children: [
          "不同分析方法有不同的定位区间，为了缩小定位区间找到更加精确的结果，需要对不同分析方法的定位结果取交集，所以该可视化系统中专门开发了”候选区域分析”章节，一键选择随意组合不同分析方法取定位结果的交集。该系统也支持用户自定义候选区间，进而对自定义候选区域进行基因注释、引物设计、序列提取等操作。"
        ]
      },
      {
        title: "图表丰富 交互炫酷",
        children: [
          "本可视化系统包含条形图、散点图、饼状图、Circos圈图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！"
        ]
      }
    ],
    exampleOfResults: [
      {
        title: "SNP碱基偏好性分布图",
        img: require("./../../image/snp_image.png")
      },
      {
        title: "SNP在染色体上的分布图",
        img: require("./../../image/snpColorBody_image.png")
      },
      {
        title: "SNP碱基突变频谱图",
        img: require("./../../image/snp_image2.png")
      },
      {
        title: "SNPindex定位结果染色体分布图",
        img: require("./../../image/snpIndex_image.png")
      },
      {
        title: "SNPindex定位结果Circos图",
        img: require("./../../image/circos_image.png")
      },
      {
        title: "ED值法定位结果图",
        img: require("./../../image/ed_image.png")
      },
      {
        title: "GPS法定位结果图",
        img: require("./../../image/gps_image2.png")
      },
      {
        title: "Mutmap SNPindex定位结果图",
        img: require("./../../image/mutmap_image.png")
      }
    ],
    alanysisProcess: {
      content:
        "首先对高通量测序的原始下机数据根据序列质量进行初步评估与过滤，获得高质量数据。将高质量数据比对到参考基因组，统计比对信息。鉴定变异位点，统计变异的信息，绘制具备论文发表水准的变异位点分布图，全方位、客观地呈现以上分析结果。对变异的信息做注释，并以图表的形式展示相应的注释结果。定位控制性状的候选区间，对候选位点做注释，对相应的候选基因做GO、KEGG注释。并在候选区间内开发分子标记，设计引物。",
      image: require("../../image/bsaPrint_img.png")
    }
  },
  unicellularAnalysis: {
    platformFeatures: [
      {
        title: "分群一键可视化",
        children: []
      },
      {
        title: "图形个性化展示",
        children: []
      },
      {
        title: "marker基因随心筛选",
        children: []
      },
      {
        title: "表达数据一目了然",
        children: []
      }
    ],
    exampleOfResults: [
      {
        title: "分群图",
        img: require("./../../image/clustering.png")
      },
      {
        title: "气泡图",
        img: require("./../../image/bubble_img.png")
      }
    ],
    alanysisProcess: {
      content:
        "测序得到的原始数据我们称之为raw reads，之后我们会根据10x scRNA-Seq独特的文库结构，对reads的Barcode，UMI，插入片段部分进行拆分，之后插入片段部分将比对到参考基因组，然后统计比对到各个区域的比例，并进行表达量统计；基于表达量的结果，进行细胞聚类分析，以及marker基因的筛选鉴定等。具体分析流程见下图",
      image: require("../../image/unicellular_img.png")
    }
  },
  metagenome: {
    platformFeatures: [
      {
        title: "全面",
        children: ["涵盖14大主流功能数据库，多维度数据解析"]
      },
      {
        title: "专业",
        children: ["集成基于Reads集和Genes集数据，两种模式各取所长"]
      },
      {
        title: "高效",
        children: ["数据集个性化定制与分析，一键拥有"]
      },
      {
        title: "创新",
        children: [
          "GTDB数据库（细菌古菌微生物）+NCBI数据库（真核微生物）+RVDB数据库（病毒），创新整合物种注释数据库"
        ]
      },
      {
        title: "突破",
        children: ["可交互创建和展示物种与功能数据集，让数据看得见"]
      }
    ],
    exampleOfResults: [
      {
        title: "物种&功能组成Circos图",
        img: require("./../../image/TaxFuncCircos.png")
      },
      {
        title: "物种&功能差异分析",
        img: require("./../../image/taxFuncDiffStat.png")
      },
      {
        title: "随机森林分析",
        img: require("./../../image/taxRF.png")
      },
      {
        title: "关联网络分析",
        img: require("./../../image/visualizeNet.jpg")
      },
      {
        title: "物种-功能贡献度分析",
        img: require("./../../image/taxContribution.png")
      }
    ],
    alanysisProcess: {
      content: "",
      image: require("../../image/metageonme-process.png")
    }
  },
  untargeted: {
    platformFeatures: [
      {
        title: "分组方案 任意调整",
        children: [
          "本可视化系统可根据大家需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数。"
        ]
      },
      {
        title: "图表丰富 交互炫酷",
        children: [
          "单变量统计分析、多元统计分析随心切换。多种分析结果可呈现沉浸式交互体验，乐在其中！"
        ]
      },
      {
        title: "补充分析 无需等待",
        children: [
          "推出多种分析参数和图表调整功能，即时点击、即刻响应。所想所得，无需等待！"
        ]
      },
      {
        title: "高级分析 自由掌握",
        children: ["本平台分析系统新增ROC分析、机器学习分析等高级分析内容。"]
      }
    ],
    exampleOfResults: [
      {
        title: "火山图",
        img: require("./../../image/univariate.png")
      },
      {
        title: "PCA分析",
        img: require("./../../image/PCA.png")
      },
      {
        title: "PLS-DA分析",
        img: require("./../../image/PLSDA.png")
      },
      {
        title: "OPLS-DA分析",
        img: require("./../../image/OPLSDA.png")
      },
      {
        title: "差异代谢物相关性热图",
        img: require("./../../image/cor_pearson_DEM.png")
      },
      {
        title: "富集分析因子图",
        img: require("./../../image/keggEnrichment.png")
      },
      {
        title: "差异物质ROC分析",
        img: require("./../../image/ROC.png")
      },
      {
        title: "差异物质机器学习分析",
        img: require("./../../image/ML.png")
      }
    ],
    alanysisProcess: {
      content:
        "本项目是高分辨非靶向代谢组学分析项目，采用超高效液相色谱-串联飞行时间质谱联用仪或者串联Orbitrap质谱联用仪进行检测样本中的代谢物,通过与本地数据库中代谢物的保留时间、分子质量、二级碎裂谱图、碰撞能等信息进行匹配，对生物样本中的代谢物进行结构鉴定，并对鉴定结果进行严格的人工二次核对、确认。分析流程图如下：",
      image: require("../../image/analysis_flow.png")
    }
  },
  macrotrans: {
    platformFeatures: [
      {
        title: "全面",
        children: ["涵盖14大主流功能数据库，多维度数据解析"]
      },
      {
        title: "专业",
        children: ["集成基于Reads集和Genes集数据，两种模式各取所长"]
      },
      {
        title: "高效",
        children: ["数据集个性化定制与分析，一键拥有"]
      },
      {
        title: "创新",
        children: [
          "GTDB数据库（细菌古菌微生物）+NCBI数据库（真核微生物）+RVDB数据库（病毒），创新整合物种注释数据库"
        ]
      },
      {
        title: "突破",
        children: ["可交互创建和展示物种与功能数据集，让数据看得见"]
      }
    ],
    exampleOfResults: [
      {
        title: "物种&功能组成Circos图",
        img: require("./../../image/TaxFuncCircos.png")
      },
      {
        title: "物种&功能差异分析",
        img: require("./../../image/taxFuncDiffStat.png")
      },
      {
        title: "随机森林分析",
        img: require("./../../image/taxRF.png")
      },
      {
        title: "关联网络分析",
        img: require("./../../image/visualizeNet.jpg")
      },
      {
        title: "物种-功能贡献度分析",
        img: require("./../../image/taxContribution.png")
      }
    ],
    alanysisProcess: {
      content: "",
      image: require("../../image/metageonme-process.png")
    }
  },
  microbial: {
    platformFeatures: [
      {
        title: "基于QIIME2 突破QIIME2",
        children: [
          "本可视化系统以QIIME2为内核，支持目前前沿的微生物组分析方法，共包含序列处理分析、物种组成分析、Alpha/Beta多样性分析、网络分析和功能预测等7大模块，数十种前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并实现在线交互分析，使分析结果呈现更形象、直观！QIIME2交互分析流程，给您不一样的酷炫体验！"
        ]
      },
      {
        title: "分组方案 任意调整",
        children: [
          "本可视化系统可根据大家的需要，随心创建分组方案，自由选择分组样品，灵活设置分析参数，在派森诺基因云做分析就是这么任性！"
        ]
      },
      {
        title: "图表丰富 交互酷炫",
        children: [
          "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，多种图表样式还能自由切换哦！图形结果支持png、pdf等多种常见高清/无损图像格式导出，图片查看还支持全屏、缩放、360度旋转。您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！",
          "此外，我们还精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲！"
        ]
      },
      {
        title: "4.样品名修改 实时响应",
        children: [
          "本平台分析系统交互分析图中，样品名可以实时修改，让您的结果图片调整更加灵活。"
        ]
      }
    ],
    exampleOfResults: [],
    alanysisProcess: {
      content: "",
      image: ""
    }
  },
  functional: {
    platformFeatures: [
      {
        title: "1.灵活基因分析 内容全面丰富",
        children: [
          "采用vsearch进行灵活的功能基因序列处理分析和物种组成分析。接入QIIME2平台，支持目前前沿的微生物组分析方法，包含Alpha/Beta多样性分析、网络分析等数十种前沿的分析内容。同时，我们提供QIIME2原生的qzv文件在线下载，并实现在线交互分析，使分析结果呈现更形象、直观！"
        ]
      },
      {
        title: "交互图表丰富 名称分组任调",
        children: [
          "随心创建分组方案，自由选择分组样品，灵活设置分析参数，样品名称实时修改，让您的结果图片调整更加灵活。图表类型多样，图片导出格式多样，您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！"
        ]
      },
      {
        title: "界面布局美观 响应实时迅速",
        children: [
          "精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲；推出多种分析参数和图表调整功能，点击即刻响应，让您的分析不用等待。"
        ]
      }
    ],
    exampleOfResults: [],
    alanysisProcess: {
      content: "",
      image: ""
    }
  },
  longReadSequencing: {
    platformFeatures: [
      {
        title: "1.前沿权威性数据库 高物种分辨率到种",
        children: [
          "使用包含greengenes2等前沿权威数据库，使扩增子结果与宏基因组物种注释结果更加契合 ，提高注释注释精度的同时也保证了注释率。"
        ]
      },
      {
        title: "分析结果全面丰富 图表展示形式多样",
        children: [
          "本可视化系统包含条形图、韦恩图、热图、网络图等多种交互图表类型，图片导出格式多样，您还可以轻松享受Nature、Science等国际顶级期刊的专业配色方案、一键式快捷出图！我们还贴心地提供了数据排序、搜索、导出等多种功能，让您的分析眼中有图，心中有数！"
        ]
      },
      {
        title: "3.图表名称分组任调 实时响应自由切换",
        children: [
          "随心创建分组方案，自由选择分组样品，灵活设置分析参数，样品名称实时修改，让您的结果调整更加灵活。并且精心设计了三栏式布局：左侧导航栏可直达每个分析模块；中间的图表展示栏让您的结果在C位；右侧的参数设置栏，让您的分析调整随心所欲，无需等待。"
        ]
      }
    ],
    exampleOfResults: [],
    alanysisProcess: {
      content: "",
      image: ""
    }
  }
};

const analysisArr = [
  "diversityAnalysis",
  "transcriptome",
  "bsaAnalysis",
  "unicellularAnalysis",
  "metagenome",
  "untargeted",
  "macrotrans",
  "microbial",
  "functional",
  "longReadSequencing"
];

export { footer_data, analysisArr };
