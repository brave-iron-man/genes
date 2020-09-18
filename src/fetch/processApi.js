export default {
  projectOverviewApi: "micdiv/project_info/", //项目概况
  sequentialDenoisingApi: "micdiv/dada2_vesearch/", //序列处理分析 / 序列去噪或聚类
  denoise: "imdiv/denoise/", //  序列去噪或聚类表格数据
  tree: "imdiv/tree/", // 构建系统发育树
  speciesClassificationApi: "micdiv/specis_taxonomy/", //物种分类学注释
  constructionTreesApi: "micdiv/build_tree/", //构建系统发育树
  asvOtuApi: "micdiv/otutable/", //ASV/OTU表抽平
  abund_table: "imdiv/abund_table/", // /ASV/OTU表抽平表格和下载文件
  downOtu: "micdiv/down_otu/", //下载更多表 otu部分的
  classifiedStatisticsApi: "micdiv/taxa/", //分类单元统计
  downTaxa: "micdiv/down_taxa/", //分类单元统计下载更多表格
  taxaSummarySet: "micdiv/taxa_summary_set/", //分析设置 分组学统计分析
  taxTree: "micdiv/tax_tree/", //分类等级树图
  graphlanApi: "micdiv/graphlan/", //GraPhlan树图
  kronaApi: "micdiv/krona/", ///micdiv/krona/
  alphaIndexApi: "micdiv/alpha/", ///micdiv/alpha/多样性指数
  specaccumApi: "micdiv/specaccum/", //物种累积曲线
  rabundApi: "micdiv/rabund/", //丰度等级曲线
  bdivApi: "micdiv/bdiv/", //距离矩阵与PCoA分析
  nmdsApi: "micdiv/nmds/", //nmdsApi
  upgmaApi: "micdiv/upgma/", //upgmaApi
  arareApi: "micdiv/arare/", //稀疏曲线
  group_significanceApi: "micdiv/group_significance/", // 组件差异显著性分析
  sampleList: "micdiv/sample_list/", //获取样本列表
  adonisApi: "micdiv/adonis/", ///micdiv/adonis/接口
  vennApi: "micdiv/venn/", //veenapi
  heatmapApi: "micdiv/heatmap/", //heatMapApi
  pcaApi: "micdiv/pca/", //pcaApi
  vslistApi: "micdiv/vs_list/", //vs_list
  metaSeqApi: "micdiv/meta_seq/", ///micdiv/meta_seq/
  LEfSeApi: "micdiv/lefse/", //LEfSe的api
  OPLSDAApi: "micdiv/oplsda/", //OPLS-DA api
  stochasticAnalysisApi: "micdiv/random_forest/", //stochasticAnalysis api
  constructionNetworkApi: "micdiv/network/", //  constructionNetworkApi
  topologicalIndexApi: "micdiv/topo/", //topologicalIndexApi
  dominantSpeciesApi: "micdiv/subnetwork/",
  PICRUSt2Api: "", //暂时没有
  functionalUnit: "micdiv/funPCoA/", //功能单元PCoA分析
  metabolicPathwayApi: "micdiv/path_stats/",
  compare_group: "micdiv/compare_group/",
  metabolicPathwayAnalysisApi: "micdiv/path_difference/",
  difference_list: "micdiv/difference_list/",
  DifferentialPathwayApi: "micdiv/path2_taxa/",
  PICRUSt2Api: "micdiv/normal_data/", //PICRUSt2
  sequence: "imdiv/sequence/", // 交互柱状图绘图
  treat_link: "imdiv/treat_link/", // 下载分组文件
  group_list: "imdiv/group_list/", // 分组方案获取
  group_detail: "imdiv/group_detail/", // 分组详情获取
  asequences: "imdiv/asequences/", // 运行序列长度分析
  record_list: "imdiv/record_list/", // 分析记录下拉列表
  sample_list_group: "imdiv/sample_list/", // 新建分组样品列表获取
  new_treat: "imdiv/new_treat/", // 新建分组
  del_record: "imdiv/del_record/", // 删除分析记录
  annotate: "imdiv/annotate/", // 序列物种分类学注释分析
  annotate_plot: "imdiv/annotate_plot/", // 序列物种分类学注释绘图
  taxa_stats: "imdiv/taxa_stats/", // 分类单元数统计分析
  taxa_stats_plot: "imdiv/taxa_stats_plot/", // 分类单元数统计分析绘图
  new_specaccum: "imdiv/specaccum/", // 物种累积曲线分析
  specaccum_plot: "imdiv/specaccum_plot/", // 物种累积曲线绘图
  pcoa: "imdiv/pcoa/", // 距离矩阵与PCoA分析运行
  pcoa_plot: "imdiv/pcoa_plot/", // 距离矩阵与PCoA分析获取数据
  pic_rlist: "imdiv/pic2_rlist/", // 基于7.1章节分析记录的分组信息获取
  fun_plot: "imdiv/fun_plot/", // 功能单元PCoA分析获取数据
  fun_pcoa: "imdiv/fun_pcoa/", // 功能单元PCoA分析运行
  nmds_run: "imdiv/nmds/", // NMDS分析 运行
  nmds_plot: "imdiv/nmds_plot/", // NMDS分析 获取数据
  pca_run: "imdiv/pca/", // PCA分析 运行
  pca_plot: "imdiv/pca_plot/", // PCA分析 获取数据
  oplsda_run: "imdiv/oplsda/", // OPLS-DA分析 运行
  oplsda_plot: "imdiv/oplsda_plot/", // OPLS-DA分析 获取数据
  venn_run: "imdiv/venn/", // ASV/OTU韦恩图运行
  venn_plot: "imdiv/venn_plot/", // ASV/OTU韦恩图 获取数据
  taxa_tree: "imdiv/taxa_tree/", // 分类等级树图运行
  taxa_plot: "imdiv/taxa_plot/", // 分类等级树图更新
  taxa_record: "imdiv/taxa_record/", // 分类等级树图 获取数据
  hclust: "imdiv/hclust/", // 层次聚类分析 运行
  hclust_plot: "imdiv/hclust_plot/", // 层次聚类分析更新
  hclust_record: "imdiv/hclust_record/", // 层次聚类分析 获取数据
  phy_tree: "imdiv/phy_tree/", // 进化树分析运行
  phytree_plot: "imdiv/phytree_plot/", // 进化树分析更新
  phytree_record: "imdiv/phytree_record/", // 进化树分析获取数据
  phytree_marker: "imdiv/phytree_marker/", // 标记顶点物种名下拉框获取
  level_table: "imdiv/level_table/", // 1.3节添加分类水平总表下载链接
  inner_project: "micdiv/inner_project/", // 用户单个内部项目信息获取
  del_treat: "imdiv/del_treat/", // 删除treat
  shared_project: "imdiv/shared_project/", // 用户获取单个分享项目信息
  record_count: "imdiv/record_count/", // 统计分组分析个数

  /*




  这是分界线



*/
  sequencesApi: "mdplots/sequences/", //序列去噪更新绘图
  pollApi: "mdplots/poll/", //轮询接口
  taxonomyApi: "mdplots/taxonomy/", //物种分类学注释
  taxaApi: "mdplots/taxa/", //分类单元数统计
  taxa_summaryApi: "mdplots/taxa_summary/" //分类学组成分析
};
