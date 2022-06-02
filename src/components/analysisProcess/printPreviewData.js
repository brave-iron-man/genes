import React from "react";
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
    contents: ""
  },
  {
    key: "3",
    name: "Shannon多样性指数(Shannon diversity index, Shannon-Wiener diversity index H`)",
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

const referenceList = [
  {
    key: "1",
    detail:
      "[1] Anderson, M.J., and Willis, T.J. (2003). Canonical analysis of principal coordinates: a useful method of constrained ordination for ecology. Ecology 84, 511-525."
  },
  {
    key: "2",
    detail:
      "[2] Anderson, M.J., Ellingsen, K.E. and McArdle, B.H. (2006) Multivariate dispersion as a measure of beta diversity. Ecology Letters 9, 683-693."
  },
  {
    key: "3",
    detail:
      "[3] Anderson, M.J., Walsh, D.C.I. (2013) Permanova, anosim, and the mantel test in the face of heterogeneous dispersions: what null hypothesis are you testing? Ecological Monographs 83(4), 557-574."
  },
  {
    key: "4",
    detail:
      "[4] Asnicar, F., Weingart, G., Tickle, T.L., Huttenhower, C., and Segata, N. (2015). Compact graphical representation of phylogenetic data and metadata with GraPhlAn. Peerj 3."
  },
  {
    key: "5",
    detail:
      "[5] Bastian M., Heymann S., Jacomy M. (2009). Gephi: an open source software for exploring and manipulating networks. International AAAI Conference on Weblogs and Social Media."
  },
  {
    key: "6",
    detail:
      "[6] Benjamini, Y., & Hochberg, Y. (1995). Controlling the false discovery rate: a practical and powerful approach to multiple testing. Journal of the Royal Statistical Society Series B (Methodological), 57(1), 289-300."
  },
  {
    key: "7",
    detail:
      "[7] Blaxter, M., Mann, J., Chapman, T., Thomas, F., Whitton, C., Floyd, R., and Abebe, E. (2005). Defining operational taxonomic units using DNA barcode data. Philos Trans R Soc B-Biol Sci 360, 1935-1943."
  },
  {
    key: "8",
    detail:
      "[8] Bokulich, N.A., Subramanian, S., Faith, J.J., Gevers, D., Gordon, J.I., Knight, R., Mills, D.A., and Caporaso, J.G. (2013). Quality-filtering vastly improves diversity estimates from Illumina amplicon sequencing. Nat Methods 10, 57-U11."
  },
  {
    key: "9",
    detail:
      "[9] Bokulich, N. A. , Kaehler, B. D. , Ram, R. J. , Matthew, D. , Evan, B. , & Rob, K. , et al. (2018). Optimizing taxonomic classification of marker-gene amplicon sequences with qiime 2’s q2-feature-classifier plugin. Microbiome, 6(1), 90-."
  },
  {
    key: "10",
    detail:
      "[10] Bray, J. R., & Curtis, J. T. (1957). An ordination of the upland forest communities of southern wisconsin. Ecological Monographs, 27."
  },
  {
    key: "11",
    detail: "[11] Breiman, L. (2001). Random forests. Mach Learn 45, 5-32."
  },
  {
    key: "12",
    detail:
      "[12] Callahan, B. J., Mcmurdie, P. J., Rosen, M. J., Han, A. W., Johnson, A. J., & Holmes, S. P. (2016). Dada2: high-resolution sample inference from illumina amplicon data. Nature Methods, 13(7), 581-583."
  },
  {
    key: "13",
    detail:
      "[13] Caporaso, J.G., Kuczynski, J., Stombaugh, J., Bittinger, K., Bushman, F.D., Costello, E.K., Fierer, N., Pena, A.G., Goodrich, J.K., Gordon, J.I., et al. (2010). QIIME allows analysis of high-throughput community sequencing data. Nat Methods 7, 335-336."
  },
  {
    key: "14",
    detail:
      "[14] Caspi, R., Altman, T., Billington, R., Dreher, K., Foerster, H., & Fulcher, C. A., et al. (2008). The metacyc database of metabolic pathways and enzymes and the biocyc collection of pathway/genome databases. Nucleic Acids Research 40(Database issue), D742."
  },
  {
    key: "15",
    detail:
      "[15] Chao, A. (1984). Nonparametric Estimation of the Number of Classes in a Population. Scandinavian Journal of Statistics 11, 265-270."
  },
  {
    key: "16",
    detail:
      "[16] Chao, A., and Shen, T.J. (2004). Nonparametric prediction in species sampling. J Agric Biol Environ Stat 9, 253-269."
  },
  {
    key: "17",
    detail:
      "[17] Chao, A., and Yang, M.C.K. (1993). Stopping rules and estimation for recapture debugging with unequal failure rates. Biometrika 80, 193-201."
  },
  {
    key: "18",
    detail:
      "[18] Clarke, K.R. (1993). Non-parametric multivariate analyses of changes in community structure. Australian Journal of Ecology 18, 117-143."
  },
  {
    key: "19",
    detail:
      "[19] Cole, J.R., Wang, Q., Cardenas, E., Fish, J., Chai, B., Farris, R.J., Kulam-Syed-Mohideen, A.S., McGarrell, D.M., Marsh, T., Garrity, G.M., et al. (2009). The Ribosomal Database Project: improved alignments and new tools for rRNA analysis. Nucleic Acids Res 37, D141-D145."
  },
  {
    key: "20",
    detail:
      "[20] Deng, Y., Jiang, Y. H., Yang, Y., He, Z., Luo, F., and Zhou, J. (2012). Molecular ecological network analyses. BMC Bioinformatics 13(1), 113-."
  },
  {
    key: "21",
    detail:
      "[21] DeSantis, T.Z., Hugenholtz, P., Larsen, N., Rojas, M., Brodie, E.L., Keller, K., Huber, T., Dalevi, D., Hu, P., and Andersen, G.L. (2006). Greengenes, a chimera-checked 16S rRNA gene database and workbench compatible with ARB. Appl Environ Microbiol 72, 5069-5072."
  },
  {
    key: "22",
    detail:
      "[22] Edgar, R.C. (2010). Search and clustering orders of magnitude faster than BLAST. Bioinformatics 26, 2460-2461."
  },
  {
    key: "23",
    detail:
      "[23] Edgar, R.C., Haas, B.J., Clemente, J.C., Quince, C., and Knight, R. (2011). UCHIME improves sensitivity and speed of chimera detection. Bioinformatics 27, 2194-2200."
  },
  {
    key: "24",
    detail:
      "[24] Franzosa, E.A., McIver, L.J., Rahnavard G., Thompson, L.R. Schirmer, M., Weingart, G., Lipson, K.S., Knight, R., Caporaso,J.G., Segata, N. & Huttenhower C. (2018). Species-level functional profiling of metagenomes and metatranscriptomes. Nature Methods 15, 962–968."
  },
  {
    key: "25",
    detail:
      "[25] Faith, D. P. (1992). Conservation evaluation and phylogenetic diversity. Biological Conservation 61, 1-10."
  },
  {
    key: "26",
    detail:
      "[26] Faust, K., and Raes, J. (2012). Microbial interactions: from networks to models. Nat Rev Microbiol 10, 538-550."
  },
  {
    key: "27",
    detail:
      "[27] Douglas, G.M., Maffei, V.J., Zaneveld, J.R., Yurgel, S.N., Brown, J.R., Taylor, C.M., Huttenhower, C. & Langille, M.G.I. (2020). PICRUSt2 for prediction of metagenome functions. Nature Biotechnology 38, 685–688."
  },
  {
    key: "28",
    detail:
      "[28] Good, I. J. (1953). The population frequency of species and the estimation of the population parameters. Biometrics 40, 237-246."
  },
  {
    key: "29",
    detail:
      "[29] Hamilton, N. (2016). ggtern: An Extension to 'ggplot2', for the Creation of Ternary Diagrams."
  },
  {
    key: "30",
    detail:
      "[30] Heck, K.L., van Belle, G., and Simberloff, D. (1975). Explicit Calculation of the Rarefaction Diversity Measurement and the Determination of Sufficient Sample Size. Ecology 56, 1459-1461."
  },
  {
    key: "31",
    detail:
      "[31] Huson, D.H., Mitra, S., Ruscheweyh, H.-J., Weber, N., and Schuster, S.C. (2011). Integrative analysis of environmental sequences using MEGAN4. Genome Res 21, 1552-1560."
  },
  {
    key: "32",
    detail:
      "[32] Jaccard, P. (1908). Nouvelles recherches sur la distribution florale. Bulletin de la Societe Vaudoise des Sciences Naturelles 44, 223-270."
  },
  {
    key: "33",
    detail:
      "[33] Katoh, & K. (2002). Mafft: a novel method for rapid multiple sequence alignment based on fast fourier transform. Nucleic Acids Research, 30(14), 3059-3066."
  },
  {
    key: "34",
    detail:
      "[34] Kemp, P.F., and Aller, J.Y. (2004). Bacterial diversity in aquatic and other environments: what 16S rDNA libraries can tell us. FEMS Microbiol Ecol 47, 161-177."
  },
  {
    key: "35",
    detail:
      "[35] Koljalg, U., Nilsson, R.H., Abarenkov, K., Tedersoo, L., Taylor, A.F.S., Bahram, M., Bates, S.T., Bruns, T.D., Bengtsson-Palme, J., Callaghan, T.M., et al. (2013). Towards a unified paradigm for sequence-based identification of fungi. Molecular Ecology 22, 5271-5277."
  },
  {
    key: "36",
    detail:
      "[36] Langille, M.G.I., Zaneveld, J., Caporaso, J.G., McDonald, D., Knights, D., Reyes, J.A., Clemente, J.C., Burkepile, D.E., Thurber, R.L.V., Knight, R., et al. (2013). Predictive functional profiling of microbial communities using 16S rRNA marker gene sequences. Nature Biotechnology 31, 814-+."
  },
  {
    key: "37",
    detail:
      "[37] Legendre, P. & Legendre, L. (1998). Numerical ecology (second edition)."
  },
  {
    key: "38",
    detail:
      "[38] Ley, R.E., Hamady, M., Lozupone, C., Turnbaugh, P.J., Ramey, R.R., Bircher, J.S., Schlegel, M.L., Tucker, T.A., Schrenzel, M.D., Knight, R., et al. (2008a). Evolution of mammals and their gut microbes. Science 320, 1647-1651."
  },
  {
    key: "39",
    detail:
      "[39] Ley, R.E., Lozupone, C.A., Hamady, M., Knight, R., and Gordon, J.I. (2008b). Worlds within worlds: evolution of the vertebrate gut microbiota. Nat Rev Microbiol 6, 776-788."
  },
  {
    key: "40",
    detail:
      "[40] Li H.Y., (2019). The Biodiversity of Paddy Soil Microbial Community and its Correlations with the Chemodiversity of Dissolved Organic Matter across Typical Regions in China. Ph.D. Dissertation. Zhejiang: Zhejiang University."
  },
  {
    key: "41",
    detail:
      "[41] Liaw, A., and Wiener, M. (2002). Classification and regression by randomForest. R News 2, 18-22."
  },
  {
    key: "42",
    detail:
      "[42] Stilianos L., and Michael D., (2018). Efficient comparative phylogenetics on large trees. Bioinformatics, 34, Issue 6(34), 1053–1055."
  },
  {
    key: "43",
    detail:
      "[43] Lozupone, C., & Knight, R. (2005). UniFrac: a new phylogenetic method for comparing microbial communities. Applied and Environmental Microbiology, 71(12), 8228-8235."
  },
  {
    key: "44",
    detail:
      "[44] Lozupone, C.A., Hamady, M., Kelley, S.T., and Knight, R. (2007). Quantitative and qualitative beta diversity measures lead to different insights into factors that structure microbial communities. Appl Environ Microbiol 73, 1576-1585."
  },
  {
    key: "45",
    detail:
      "[45] Magoc, T., and Salzberg, S.L. (2011). FLASH: fast length adjustment of short reads to improve genome assemblies. Bioinformatics 27, 2957-2963."
  },
  {
    key: "46",
    detail:
      "[46] Mahadevan, S., Shah, S.L., Marrie, T.J., and Slupsky, C.M. (2008). Analysis of metabolomic data using support vector machines. Analytical Chemistry 80(19), 7562-7570."
  },
  {
    key: "47",
    detail:
      "[47] McArdle, B.H., and Anderson, M.J. (2001). Fitting multivariate models to community data: a comment on distance-based redundancy analysis. Ecology 82, 290-297."
  },
  {
    key: "48",
    detail:
      "[48] Muegge, B.D., Kuczynski, J., Knights, D., Clemente, J.C., Gonzalez, A., Fontana, L., Henrissat, B., Knight, R., and Gordon, J.I. (2011). Diet drives convergence in gut microbiome functions across mammalian phylogeny and within humans. Science 332, 970-974."
  },
  {
    key: "49",
    detail:
      "[49] Nilsson, R. H. , Ryberg, M. , Kristiansson, E. , Abarenkov, K. , Larsson, K. H. , & Urmas Kõljalg. (2006). Taxonomic reliability of DNA sequences in public sequence databases: a fungal perspective. PLOS ONE, 1."
  },
  {
    key: "50",
    detail:
      "[50] Ondov, B.D., Bergman, N.H., and Phillippy, A.M. (2011). Interactive metagenomic visualization in a Web browser. Bmc Bioinformatics 12."
  },
  {
    key: "51",
    detail:
      "[51] Pielou, E. C. (1966). The measurement of diversity in different types of biological collections. Journal of Theoretical Biology 13, 131-144."
  },
  {
    key: "52",
    detail:
      "[52] Price, M.N., Dehal, P.S., and Arkin, A.P. (2009). FastTree: computing large minimum evolution trees with profiles instead of a distance matrix. Mol Biol Evol 26, 1641-1650."
  },
  {
    key: "53",
    detail:
      "[53] Quast, C., Pruesse, E., Yilmaz, P., Gerken, J., Schweer, T., Yarza, P., Peplies, J., and Gloeckner, F.O. (2013). The SILVA ribosomal RNA gene database project: improved data processing and web-based tools. Nucleic Acids Res 41, D590-D596."
  },
  {
    key: "54",
    detail:
      "[54] Ramette, A. (2007). Multivariate analyses in microbial ecology. FEMS Microbiol Ecol 62, 142-160"
  },
  {
    key: "55",
    detail:
      "[55] Rognes, T., Flouri, T., Nichols, B., Quince, C., & Mahé, F. (2016). Vsearch: a versatile open source tool for metagenomics. Peerj, 4(10)."
  },
  {
    key: "56",
    detail:
      "[56] Schloss, P.D., Westcott, S.L., Ryabin, T., Hall, J.R., Hartmann, M., Hollister, E.B., Lesniewski, R.A., Oakley, B.B., Parks, D.H., Robinson, C.J., et al. (2009). Introducing mothur: Open-Source, Platform-Independent, Community-Supported Software for Describing and Comparing Microbial Communities. Appl Environ Microbiol 75, 7537-7541."
  },
  {
    key: "57",
    detail:
      "[57] Segata, N., Izard, J., Waldron, L., Gevers, D., Miropolsky, L., Garrett, W.S., and Huttenhower, C. (2011). Metagenomic biomarker discovery and explanation. Genome Biol 12."
  },
  {
    key: "58",
    detail:
      "[58] Shannon, C.E. (1948a). A mathematical theory of communication. The Bell System Technical Journal 27, 379-423."
  },
  {
    key: "59",
    detail:
      "[59] Shannon, C.E. (1948b). A mathematical theory of communication. The Bell System Technical Journal 27, 623-656. "
  },
  {
    key: "60",
    detail:
      "[60] Shannon, P., Markiel, A., Ozier, O., Baliga, N.S., Wang, J.T., Ramage, D., Amin, N., Schwikowski, B., and Ideker, T. (2003). Cytoscape: A Software Environment for Integrated Models of Biomolecular Interaction Networks. Genome Res 13, 2498-2504. "
  },
  {
    key: "61",
    detail:
      "[61] Simpson, E.H. (1949). Measurement of Diversity. Nature 163, 688."
  },
  {
    key: "62",
    detail:
      "[62] Warton, D.I., Wright, S.T., and Wang, Y. (2012). Distance-based multivariate analyses confound location and dispersion effects. Methods in Ecology and Evolution 3, 89-101."
  },
  {
    key: "63",
    detail:
      "[63] White, J.R., Nagarajan, N., and Pop, M. (2009). Statistical Methods for Detecting Differentially Abundant Features in Clinical Metagenomic Samples. PLoS Comput Biol 5."
  },
  {
    key: "64",
    detail:
      "[64] Whittaker, R. H. (1960). Vegetation of the siskiyou mountains, oregon and california. Ecological Monographs, 30(4), 279-338."
  },
  {
    key: "65",
    detail:
      "[65] Whittaker, R. H. (1972). Evolution and measurement of species diversity. Taxon, 21(2-3), 213-251."
  },
  {
    key: "66",
    detail:
      "[66] Yatsunenko, T., Rey, F.E., Manary, M.J., Trehan, I., Dominguez-Bello, M.G., Contreras, M., Magris, M., Hidalgo, G., Baldassano, R.N., Anokhin, A.P., et al. (2012). Human gut microbiome viewed across age and geography. Nature 486, 222-227."
  },
  {
    key: "67",
    detail:
      "[67] Ye, Y., and Doak, T.G. (2009). A parsimony approach to biological pathway reconstruction/inference for genomes and metagenomes. Plos Computational Biology 5(8), e1000465."
  },
  {
    key: "68",
    detail:
      "[68] Zgadzaj, R., Garridooter, R., Jensen, D. B., Koprivova, A., Schulzelefert, P., & Radutoiu, S. (2016). Root nodule symbiosis in lotus japonicus drives the establishment of distinctive rhizosphere, root, and nodule bacterial communities. Proc Natl Acad Sci USA, 113(49)."
  }
];

const titleData = [
  {
    title: "2.1 序列处理分析",
    key: "first_node",
    children: [
      {
        title: "序列去噪或聚类",
        key: "first_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "序列长度分布",
        key: "first_node_one_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "物种分类学注释",
        key: "first_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "构建系统发育树",
        key: "first_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "ASV/OTU表抽平",
        key: "first_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.2 物种组成分析",
    key: "second_node",
    children: [
      {
        title: "分类单元数统计",
        key: "second_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "分类学组成分析",
        key: "second_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "分类等级树图",
        key: "second_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "进化树图",
        key: "second_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "Krona物种组成图",
        key: "second_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.3 Alpha多样性分析",
    key: "third_node",
    children: [
      {
        title: "Alpha多样性指数",
        key: "third_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "稀疏曲线",
        key: "third_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "物种积累曲线",
        key: "third_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "丰度等级曲线",
        key: "third_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.4 Beta多样性分析",
    key: "fourth_node",
    children: [
      {
        title: "距离矩阵与PCoA分析",
        key: "fourth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "NMDS分析",
        key: "fourth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "层次聚类分析",
        key: "fourth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "组间差异分析",
        key: "fourth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.5 物种差异分析与标志物种",
    key: "fifth_node",
    children: [
      {
        title: "ASV/OTU韦恩图",
        key: "fifth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "物种组成热图",
        key: "fifth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "PCA分析",
        key: "fifth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "MetagenomeSeq分析",
        key: "fifth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "LEfSe分析",
        key: "fifth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "OPLS-DA分析",
        key: "fifth_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: " 随机森林分析",
        key: "fifth_node_seven",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.6 关联网络分析",
    key: "sixth_node",
    children: [
      {
        title: "关联网络的构建",
        key: "sixth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "关联网络的绘制",
        key: "sixth_node_one_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "拓扑指数",
        key: "sixth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "度分布",
        key: "sixth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "ZIPI图",
        key: "sixth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.7 功能潜能预测",
    key: "seventh_node",
    children: [
      {
        title: "PICRUSt2分析",
        key: "seventh_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "功能单元PCoA分析",
        key: "seventh_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "代谢通路统计",
        key: "seventh_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "代谢通路差异分析",
        key: "seventh_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "代谢通路的物种组成",
        key: "seventh_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.8 附录",
    key: "eighth_node",
    children: [
      // {
      //   title: "文档结构",
      //   key: "eighth_node_one",
      //   color: "rgba(0, 0, 0, 0.6)"
      // },
      {
        title: "附表",
        key: "eighth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "参考文献",
        key: "eighth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  }
];

const first_data = [
  {
    name: "项目编号",
    detail: ""
  },
  {
    name: "合同号",
    detail: ""
  },
  {
    name: "开题单号",
    detail: ""
  },
  {
    name: "项目名称",
    detail: ""
  },
  {
    name: "项目类别",
    detail: ""
  },
  // {
  //   name: "项目描述",
  //   detail: ""
  // },
  {
    name: "项目类型",
    detail: ""
  },
  {
    name: "完成日期",
    detail: ""
  }
];

const projectColumns = [
  {
    title: "name",
    dataIndex: "name"
  },
  {
    title: "detail",
    dataIndex: "detail",
    render: (text, record) => {
      if (record.other) {
        if (record.detail.methods) {
          return (
            <div className="render-tip" style={{ width: "100px" }}>
              <div>{record.detail.methods}</div>
            </div>
          );
        } else {
          return <span></span>;
        }
      } else {
        return <span>{text}</span>;
      }
    }
  }
];

const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "99%"
};

const icon_style = {
  fontSize: "15px",
  color: "#ffffff",
  marginRight: "5px"
};

const icon_style_title = {
  fontSize: "15px",
  color: "#44535B",
  marginLeft: "10px",
  cursor: "pointer"
};

const router_obj = {
  sequenceAnalysis: {
    parent: "sequenceAnalysis",
    child_first: "sequentialDenoising",
    child_second: "sequenceLengthDistr",
    child_third: "speciesClassification",
    child_fourth: "constructionTrees",
    child_fifth: "asvOtu"
  },
  compositionAnalysis: {
    parent: "compositionAnalysis",
    child_first: "classifiedStatistics",
    child_second: "classificationAnalysis",
    child_third: "taxonomicTree",
    child_fourth: "phyloTree",
    child_fifth: "krona"
  },
  alphaAnalysis: {
    parent: "alphaAnalysis",
    child_first: "alphaIndex",
    child_second: "arare",
    child_third: "specaccum",
    child_fourth: "rabund"
  },
  BetaAnalysis: {
    parent: "BetaAnalysis",
    child_first: "pcoaAnalysis",
    child_second: "NMDSAnalysis",
    child_third: "hclust",
    child_fourth: "differenceAnalysis"
  },
  differenceAnalysis: {
    parent: "differenceAnalysis",
    child_first: "venn",
    child_second: "heatMap",
    child_third: "PCA",
    child_fourth: "metagenomeSeq",
    child_fifth: "LEfSe",
    child_sixth: "OPLS-DA",
    child_seventh: "randomForest"
  },
  networkAnalysis: {
    parent: "networkAnalysis",
    child_first: "createNetwork",
    child_second: "visualizeNetwork",
    child_third: "topologicalIndex",
    child_fourth: "degreeDistr",
    child_fifth: "zipiPage"
  },
  potentialPrediction: {
    parent: "potentialPrediction",
    child_first: "PICRUSt2",
    child_second: "functionalBeta",
    child_third: "metabolicPathway",
    child_fourth: "metabolicPathwayAnalysis",
    child_fifth: "differentialPathway"
  }
};

const titleDataTrans = [
  {
    title: "2.1 原始数据处理与质控",
    key: "first_node",
    children: [
      {
        title: "数据整理",
        key: "first_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "数据过滤",
        key: "first_node_one_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "碱基质量分布",
        key: "first_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "碱基含量分布",
        key: "first_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "Reads平均质量分布",
        key: "first_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.2 物种组成分析",
    key: "second_node",
    children: [
      {
        title: "比对结果统计",
        key: "second_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.3 比对结果质控",
    key: "third_node",
    children: [
      {
        title: "基因覆盖均一度",
        key: "third_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "饱和度分析",
        key: "third_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "比对区域分布统计",
        key: "third_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.4 表达量分析",
    key: "fourth_node",
    children: [
      {
        title: "表达量分析",
        key: "fourth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "表达量区间统计",
        key: "fourth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "样本已知基因类型分布",
        key: "fourth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "FPKM密度分布",
        key: "fourth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "相关性分析",
        key: "fourth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "PCA分析",
        key: "fourth_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.5 表达差异分析",
    key: "fifth_node",
    children: [
      {
        title: "差异表达分析",
        key: "fifth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "差异表达结果统计",
        key: "fifth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "火山图",
        key: "fifth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "聚类分析",
        key: "fifth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "趋势分析",
        key: "fifth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "差异基因韦恩图",
        key: "fifth_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: " 基因组圈图",
        key: "fifth_node_seven",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: " 蛋白网络互作分析",
        key: "fifth_node_eight",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: " 外显子差异分析",
        key: "fifth_node_ninth",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.6 富集分析",
    key: "sixth_node",
    children: [
      {
        title: "GO富集分析",
        key: "sixth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "KEGG富集分析",
        key: "sixth_node_one_one",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.7 功能潜能预测",
    key: "seventh_node",
    children: [
      {
        title: "转录本拼接",
        key: "seventh_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "新转录本分析",
        key: "seventh_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "UTR优化分析",
        key: "seventh_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "差异可变剪切分析",
        key: "seventh_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.8 变异检测",
    key: "eighth_node",
    children: [
      {
        title: "SNP",
        key: "eighth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "InDel",
        key: "eighth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "Annovar注释",
        key: "eighth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "突变类型统计",
        key: "eighth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.9 转录因子分析",
    key: "ninth_node",
    children: [
      {
        title: "转录因子家族分布",
        key: "ninth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "差异表达转录因子分布",
        key: "ninth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.10 附录",
    key: "tenth_node",
    children: [
      {
        title: "数据库介绍",
        key: "tenth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "所用软件介绍",
        key: "tenth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "名词解释",
        key: "tenth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "常用术语",
        key: "tenth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "常见问题",
        key: "tenth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "参考文献",
        key: "tenth_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  }
];

const router_obj_trans = {
  rawDataQC: {
    parent: "rawDataQC",
    child_first: "rawSummary",
    child_second: "cleanSummary",
    child_third: "perBaseQuality",
    child_fourth: "perBaseSeqContent",
    child_fifth: "perSeqQuality"
  },
  mapStat: {
    parent: "mapStat",
    child_first: "mapSummary"
  },
  mapQC: {
    parent: "mapQC",
    child_first: "geneBodyCoverage",
    child_second: "saturation",
    child_third: "readDistribution"
  },
  expressionAnalysis: {
    parent: "expressionAnalysis",
    child_first: "expression",
    child_second: "fpkmDistribution",
    child_third: "geneBiotypeStat",
    child_fourth: "fpkmDensity",
    child_fifth: "correlation",
    child_sixth: "PCA"
  },
  diffExpAnalysis: {
    parent: "diffExpAnalysis",
    child_first: "diffExp",
    child_second: "diffStats",
    child_third: "volcano",
    child_fourth: "heatmapAnalysis",
    child_fifth: "trend",
    child_sixth: "groupDiffVeen",
    child_seventh: "genomeCircos",
    child_eighth: "PPI",
    child_ninth: "exonDEXSeq"
  },
  enrichment: {
    parent: "enrichment",
    child_first: "goEnrichment",
    child_second: "keggEnrichment"
  },
  structure: {
    parent: "structure",
    child_first: "transcript",
    child_second: "newTranscript",
    child_third: "UTR",
    child_fourth: "diffAS"
  },
  variantions: {
    parent: "variantions",
    child_first: "SNP",
    child_second: "InDel",
    child_third: "annovar",
    child_fourth: "variantionStat"
  },
  tf: {
    parent: "tf",
    child_first: "tfDistribution",
    child_second: "diffExpTf"
  }
};

const software_columns = [
  {
    title: "软件",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "功能",
    dataIndex: "code",
    key: "code",
    align: "center"
  },
  {
    title: "参数",
    dataIndex: "des",
    key: "des",
    align: "center"
  }
];

const bsa_software_columns = [
  {
    title: "软件",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "功能",
    dataIndex: "code",
    key: "code",
    align: "center"
  }
];
const software_data = [
  {
    key: "1",
    name: "Cutadapt",
    code: "数据过滤",
    des: "至少 10 bp Overlap（AGATCGGAAG），允许 20% 的碱基错误率"
  },
  {
    key: "2",
    name: "FastQC",
    code: "质量控制",
    des: "默认参数"
  },
  {
    key: "3",
    name: "Tophat2",
    code: "比对",
    des: "使用microexon-search和library-type=fr-firststrand"
  },
  {
    key: "4",
    name: "RSeQC",
    code: "RPKM饱和度分析",
    des: "默认参数"
  },
  {
    key: "5",
    name: "HTSeq",
    code: "表达定量",
    des: "使用union方案"
  },
  {
    key: "6",
    name: "ggplot2",
    code: "绘制火山图、MA图",
    des: "默认参数"
  },
  {
    key: "7",
    name: "Pheatmap",
    code: "聚类分析",
    des: "默认参数"
  },
  {
    key: "8",
    name: "topGO",
    code: "GO映射到DAG",
    des: "默认参数"
  },
  {
    key: "9",
    name: "Sringtie",
    code: "组装转录本和LncRNA表达定量",
    des: "默认参数"
  },
  {
    key: "10",
    name: "ASprofile",
    code: "可变剪切事件统计",
    des: "默认参数"
  },
  {
    key: "11",
    name: "Varscan",
    code: "SNP和Indel检测",
    des: "-p-value 0.01 --min-avg-qual 20"
  },
  {
    key: "12",
    name: "bowtie",
    code: "nchor Reads 重新比对",
    des: "默认参数"
  },
  {
    key: "13",
    name: "DESeq",
    code: "差异分析",
    des: "log2foldchang|>1 和 pvalue<0.05"
  },
  {
    key: "14",
    name: "Bowtie2",
    code: "eads 与转录本/基因序列比对",
    des: "默认参数"
  },
  {
    key: "15",
    name: "Diamond",
    code: "序列比对",
    des: " -evalue 1e-5 -max_target_seqs 5"
  },
  {
    key: "16",
    name: "Blast2go",
    code: "GO 注释",
    des: "默认参数"
  },
  {
    key: "17",
    name: "KAAS",
    code: "KEGG 注释",
    des: "Bi-directional Best Hit (BBH)"
  }
];

const bsa_software_data = [
  {
    key: "1",
    name: "fastqc",
    code: "数据质量评估"
  },
  {
    key: "2",
    name: "fastp",
    code: "去接头、低质量数据"
  },
  {
    key: "3",
    name: "BWA",
    code: "序列比对"
  },
  {
    key: "4",
    name: "Picard-tools",
    code: "格式转化"
  },
  {
    key: "5",
    name: "GATK",
    code: "变异检测"
  },
  {
    key: "6",
    name: "ANNOVAR",
    code: "变异注释"
  },
  {
    key: "7",
    name: "CNVnator",
    code: "鉴定CNV"
  },
  {
    key: "8",
    name: "BreakDancer",
    code: "BreakDancer"
  }
];

const commonTerm_columns = [
  {
    title: "测序错误率",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Q值",
    dataIndex: "code",
    key: "code",
    align: "center"
  }
];
const commonTerm_data = [
  {
    key: "1",
    name: "5%",
    code: "13"
  },
  {
    key: "2",
    name: "1%",
    code: "20"
  },
  {
    key: "3",
    name: "0.1%",
    code: "30"
  },
  {
    key: "4",
    name: "0.01%",
    code: "40"
  }
];

const commonTerms_columns1 = [
  {
    title: "测序错误率",
    dataIndex: "name",
    key: "name",
    align: "center",
    colSpan: 0
  },
  {
    title: "Q值",
    dataIndex: "code",
    key: "code",
    align: "center",
    colSpan: 0
  },
  {
    title: "des",
    dataIndex: "des",
    key: "des",
    align: "center",
    colSpan: 0
  }
];

const commonTerms_data1 = [
  {
    key: "1",
    name: "ctg123",
    code: "PFAM gene",
    des: "1000 5000 . + . ID=gene001;Name=EDEN"
  },
  {
    key: "2",
    name: "ctg123",
    code: "PFAM TF_binding_site",
    des: "1000 1012 . + . Parent=gene001"
  },
  {
    key: "3",
    name: "ctg123",
    code: "PFAM mRNA",
    des: "1050 5000 . + . ID=mRNA001;Parent=gene001"
  },
  {
    key: "4",
    name: "ctg123",
    code: "PFAM mRNA",
    des: "1050 5000 . + . ID=mRNA002;Parent=gene001"
  },
  {
    key: "5",
    name: "ctg123",
    code: "PFAM exon",
    des: "1300 1500 . + . Parent=mRNA001"
  },
  {
    key: "6",
    name: "ctg123",
    code: "PFAM exon",
    des: "1050 1500 . + . Parent=mRNA001,mRNA002"
  },
  {
    key: "7",
    name: "ctg123 ",
    code: "PFAM CDS",
    des: "1201 3902 . + 0 ID=cds001;Parent=mRNA001"
  },
  {
    key: "8",
    name: "ctg123",
    code: "PFAM CDS",
    des: "3000 4600 . + 2 ID=cds001;Parent=mRNA001"
  },
  {
    key: "9",
    name: "ctg123",
    code: "PFAM CDS",
    des: "1201 1500 . + 1 ID=cds002;Parent=mRNA002"
  }
];

const commonTerms_columns3 = [
  {
    title: "优先级",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Code",
    dataIndex: "code",
    key: "code",
    align: "center"
  },
  {
    title: "描述",
    dataIndex: "des",
    key: "des",
    align: "center"
  }
];

const commonTerms_data3 = [
  {
    key: "1",
    name: "1",
    code: "=",
    des: "内含子链完全匹配"
  },
  {
    key: "2",
    name: "2",
    code: "c",
    des: "包含"
  },
  {
    key: "3",
    name: "3",
    code: "j",
    des: "潜在的新转录本：至少有一个与已知转录本共享的可变剪切位点"
  },
  {
    key: "4",
    name: "4",
    code: "e",
    des: "一个外显子片段覆盖了一个已知外显子和至少10bp的已知内含子，可能是 mRNA 前体片段"
  },
  {
    key: "5",
    name: "5",
    code: "i",
    des: "转录本片段完全在一个已知内含子中"
  },
  {
    key: "6",
    name: "6",
    code: "o",
    des: "在外显子水平上基本覆盖一个已知转录本"
  },
  {
    key: "7",
    name: "7",
    code: "p",
    des: "可能是聚合酶产生的片段（包含在一个已知转录本的2k bases以内）"
  },
  {
    key: "8",
    name: "8",
    code: "r",
    des: "重复片段，当参考基因组序列有soft-masked碱基，并且转录本50%的碱基是小写时"
  },
  {
    key: "9",
    name: "9",
    code: "u",
    des: "未知片段，处在基因间区的转录本"
  },
  {
    key: "10",
    name: "10",
    code: "x",
    des: "外显子覆盖到已知基因的反链上"
  },
  {
    key: "11",
    name: "11",
    code: "s",
    des: "转录本的一个内含子覆盖到一个已知内含子的反链上，可能是比对错误导致的"
  },
  {
    key: "12",
    name: "12",
    code: "",
    des: "包含多种情况"
  }
];

const transReferenceList = [
  {
    key: "1",
    detail:
      "[1] Tatusov RL, Fedorova ND, Jackson JD, Jacobs AR, Kiryutin B, Koonin EV, Krylov DM, Mazumder R, Mekhedov SL, Nikolskaya AN, Rao BS, Smirnov S, Sverdlov AV, Vasudevan S, Wolf YI, Yin JJ, Natale DA. The COG database: an updated version includes eukaryotes[J]. BMC Bioinformatics. 2003 Sep 11,4:41. "
  },
  {
    key: "2",
    detail:
      "[2] Powell S, Szklarczyk D, Trachana K, Roth A, Kuhn M, Muller J, Arnold R, Rattei T, Letunic I, Doerks T, Jensen LJ, von Mering C, Bork P. eggNOG v3.0: orthologous groups covering 1133 organisms at 41 different taxonomic ranges[J]. Nucleic Acids Res. Epub 2011 Nov 16; PubMed 22096231. "
  },
  {
    key: "3",
    detail:
      "[3] The Gene Ontology Consortium, Michael Ashburner, Catherine A. Ball, Judith A. Blake, David Botstein, Heather Butler, J. Michael Cherry, Allan P. Davis, Kara Dolinski, Selina S. Dwight, Janan T. Eppig, Midori A. Harris, David P. Hill, Laurie Issel-Tarver, Andrew Kasarskis, Suzanna Lewis, John C. Matese, Joel E. Richardson, Martin Ringwald, Gerald M. Rubin, and Gavin Sherlock. Gene Ontology: tool for the unification of biology[J]. Nat Genet. 2000 May, 25（1）: 25–29."
  },
  {
    key: "4",
    detail:
      "[4] Minoru Kanehisa,* Susumu Goto, Shuichi Kawashima, Yasushi Okuno, and Masahiro Hattori. The KEGG resource for deciphering the genome[J]. Nucleic Acids Res. 2004 January 1; 32（Database issue）: D277–D280. "
  },
  {
    key: "5",
    detail:
      "[5] Zhou L., Chen J., Li Z., Li X., Hu X., et al. (2010). Integrated profiling of microRNAs and mRNAs: microRNAs located on Xq27.3 associate with clear cell renal cell carcinoma. PLoS One 5: e15224."
  },
  {
    key: "6",
    detail:
      "[6] Michael I Love,Wolfgang Huber,Simon Anders.(2014).Moderated estimation of fold change and dispersion for RNA-seq data with DESeq2.Genome Biology."
  },
  {
    key: "7",
    detail:
      "[7] Wang L., Feng Z., Wang X., Wang X., Zhang X. (2010). DEGseq: an R package for identifying differentially expressed genes from RNA-seq data. Bioinformatics 26, 136-8. "
  },
  {
    key: "8",
    detail:
      "[8] Kanehisa M, Araki M, Goto S, Hattori M, Hirakawa M, et al. (2008). KEGG for linking genomes to life and the environment. Nucleic Acids researpartA_ch16:D480–484."
  },
  {
    key: "9",
    detail:
      "[9] Trapnell C, Hendrickson DG, Sauvageau M, Goff L, Rinn JL, Pachter L: Differential analysis of gene regulation at transcript resolution with RNA-seq. Nature biotechnology 2013, 31(1):46-53. "
  },
  {
    key: "10",
    detail:
      "[10] Gotz S, Garcia-Gomez JM, Terol J, Williams TD, Nagaraj SH, Nueda MJ, Robles M, Talon M, Dopazo J, Conesa A: High-throughput functional annotation and data mining with the Blast2GO suite. Nucleic acids research 2008, 36(10):3420-3435. "
  },
  {
    key: "11",
    detail:
      "[11] Moriya Y, Itoh M, Okuda S, Yoshizawa AC, Kanehisa M: KAAS: an automatic genome annotation and pathway reconstruction server. Nucleic acids research 2007, 35(Web Server issue):W182-185."
  },
  {
    key: "12",
    detail:
      "[12] Rogers MF, Thomas J, Reddy AS, Ben-Hur A: SpliceGrapher: detecting patterns of alternative splicing from RNA-Seq data in the context of gene models and EST data. Genome Biol. 2012, 13(1):R4."
  }
];

const bsaReferenceList = [
  {
    key: "1",
    detail:
      "[[1]McKenna A, Hanna M, Banks E. The Genome Analysis Toolkit: a MapReduce framework for analyzing next-generation DNA sequencing data. 2010 GENOME RESEARCH 20:1297-303."
  },
  {
    key: "2",
    detail:
      "[2] Wang K, Li M, Hakonarson H. ANNOVAR: Functional annotation of genetic variants from next-generation sequencing data, Nucleic Acids Research, 38:e164, 2010. "
  },
  {
    key: "3",
    detail:
      "[3] Kumar P, Henikoff S, Ng PC. Predicting the effects of coding non-synonymous variants on protein function using the SIFT algorithm[J]. Nat Protoc. 2009;4(7):1073-81."
  },
  {
    key: "4",
    detail:
      "[4] Adzhubei IA, Schmidt S, Peshkin L, Ramensky VE, Gerasimova A, Bork P, Kondrashov AS, Sunyaev SR[J]. Nat Methods  2010 7(4):248-249."
  },
  {
    key: "5",
    detail:
      "[5] Schwarz JM, Cooper DN, Schuelke M, Seelow D.  MutationTaster2: mutation prediction for the deep-sequencing age.    Nat Methods. 2014 Apr;11(4):361-2."
  },
  {
    key: "6",
    detail:
      "[6] Hiroki Takagi1, Akira Abe, Kentaro Yoshida. QTL-seq: rapid mapping of quantitative trait loci in rice by whole genome resequencing of DNA from two bulked populations.  The Plant Journal 2013 74, 174–183."
  },
  {
    key: "7",
    detail:
      "[7] Akira Abe, Shunichi Kosugi, Kentaro Yoshida.  Genome sequencing reveals agronomically important loci in rice using MutMap. nature biotechnology  2012 , 30 (2) :174."
  }
];

const router_obj_bsa = {
  dataProcessing: {
    parent: "dataProcessing",
    child_first: "dataSorting",
    child_second: "dataFiltering",
    child_third: "baseMassDistribution",
    child_fourth: "baseErrorRateDistribution",
    child_fifth: "baseContentDistribution"
  },
  comparativeAnalysis: {
    parent: "comparativeAnalysis",
    child_first: "genomeSorting",
    child_second: "comparisonResultStatistics",
    child_third: "comparisonDepth"
  },
  snpDetection: {
    parent: "snpDetection",
    child_first: "SNPdetectionAndStatistics",
    child_second: "SNPcolorBody",
    child_third: "basePreference",
    child_fourth: "mutationSpectrum",
    child_fifth: "SNPnotes"
  },
  inDelDetection: {
    parent: "inDelDetection",
    child_first: "inDelDetectionAndStatistics",
    child_second: "inDelLengthDistribution",
    child_third: "inDelnotes"
  },
  snpIndexAnalysis: {
    parent: "snpIndexAnalysis",
    child_first: "snpIndexCalculation",
    child_second: "snpIndexDistribution",
    child_third: "regionalAnalysisOfTargetTraits",
    child_fourth: "targetRegionGeneGo",
    child_fifth: "targetRegionGeneKegg"
  },
  edAnalysis: {
    parent: "edAnalysis",
    child_first: "edCalculation",
    child_second: "edDistribution",
    child_third: "edTarget",
    child_fourth: "edTargetGo",
    child_fifth: "edTargetKegg"
  },
  gpsAnalysis: {
    parent: "gpsAnalysis",
    child_first: "gpsCalculation",
    child_second: "gpsDistribution",
    child_third: "gpsRegionalAnalysisOfTargetTraits",
    child_fourth: "gpsTargetRegionGeneGo",
    child_fifth: "gpsTargetRegionGeneKegg"
  },
  mutMapAnalysis: {
    parent: "mutMapAnalysis",
    child_first: "mutMapCalculation",
    child_second: "mutMapDistribution",
    child_third: "mutMapTarget",
    child_fourth: "mutMapTargetGo",
    child_fifth: "mutMapTargetKegg"
  },
  customCandidateArea: {
    parent: "customCandidateArea",
    child_first: "customCandidateArea",
    child_second: "customCandidateGo",
    child_third: "customCandidateKegg",
    child_fourth: "targetSitePrimer",
    child_fifth: "targetSequence"
  }
};

const titleDataBsa = [
  {
    title: "2.1 数据处理与质控",
    key: "first_node",
    children: [
      {
        title: "数据整理",
        key: "first_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "数据过滤",
        key: "first_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "碱基平均质量分布",
        key: "first_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "碱基平均错误率分布",
        key: "first_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "碱基含量分布",
        key: "first_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.2 比对分析",
    key: "second_node",
    children: [
      {
        title: "参考基因组整理",
        key: "second_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "比对结果统计",
        key: "second_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: " 比对深度和覆盖度结果统计",
        key: "second_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.3 SNP检测",
    key: "third_node",
    children: [
      {
        title: "SNP检测及统计",
        key: "third_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "SNP染色体上的分布",
        key: "third_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "SNP突变碱基偏好性分析",
        key: "third_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "SNP突变频谱分析",
        key: "third_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "SNP注释及结果统计",
        key: "third_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.4 InDel检测",
    key: "fourth_node",
    children: [
      {
        title: "InDel检测及统计",
        key: "fourth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "InDel长度分布",
        key: "fourth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "InDel注释及结果统计",
        key: "fourth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.5 SNPindex分析",
    key: "fifth_node",
    children: [
      {
        title: "SNPindex计算",
        key: "fifth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "SNPindex分布",
        key: "fifth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标性状区域分析",
        key: "fifth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域GO富集分析",
        key: "fifth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域KEGG富集分析",
        key: "fifth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.6 ED分析",
    key: "sixth_node",
    children: [
      {
        title: "ED计算",
        key: "sixth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "ED分布",
        key: "sixth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标性状区域分析",
        key: "sixth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域GO富集分析",
        key: "sixth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域KEGG富集分析",
        key: "sixth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.7 GPS分析",
    key: "seventh_node",
    children: [
      {
        title: "GPS计算",
        key: "seventh_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "GPS分布",
        key: "seventh_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标性状区域分析",
        key: "seventh_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域GO富集分析",
        key: "seventh_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域KEGG富集分析",
        key: "seventh_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.8 MutMap分析",
    key: "eighth_node",
    children: [
      {
        title: "MutMap计算",
        key: "eighth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "MutMap分布",
        key: "eighth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标性状区域分析",
        key: "eighth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域GO富集分析",
        key: "eighth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "目标区域KEGG富集分析",
        key: "eighth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.9 候选区域分析",
    key: "ninth_node",
    children: [
      {
        title: "自定义候选区域",
        key: "ninth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "自定义区域GO富集分析",
        key: "ninth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "自定义区域KEGG富集分析",
        key: "ninth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "自定义候选区域引物设计",
        key: "ninth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "自定义候选区域序列提取",
        key: "ninth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  },
  {
    title: "2.10 附录",
    key: "tenth_node",
    children: [
      {
        title: "数据库介绍",
        key: "tenth_node_one",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "所用软件介绍",
        key: "tenth_node_two",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "名词解释",
        key: "tenth_node_three",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "结果文件查看说明",
        key: "tenth_node_four",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "常见问题",
        key: "tenth_node_five",
        color: "rgba(0, 0, 0, 0.6)"
      },
      {
        title: "参考文献",
        key: "tenth_node_six",
        color: "rgba(0, 0, 0, 0.6)"
      }
    ]
  }
];

const analysis_data = [
  {
    key: "1",
    orderId: 1,
    item: "原始数据整理及质量评估",
    type: "A",
    analysis: "✅"
  },
  {
    key: "2",
    orderId: 2,
    item: "原始数据质控",
    type: "A",
    analysis: "✅"
  },
  {
    key: "3",
    orderId: 3,
    item: "高质量数据获取",
    type: "A",
    analysis: "✅"
  },
  {
    key: "4",
    orderId: 4,
    item: "参考基因组整理",
    type: "A",
    analysis: "✅"
  },
  {
    key: "5",
    orderId: 5,
    item: "序列比对",
    type: "A",
    analysis: "✅"
  },
  {
    key: "6",
    orderId: 6,
    item: "序列比对结果统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "7",
    orderId: 7,
    item: "测序深度和覆盖度统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "8",
    orderId: 8,
    item: "群体SNP检测与统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "9",
    orderId: 9,
    item: "SNP在染色体上的分布",
    type: "A",
    analysis: "✅"
  },
  {
    key: "10",
    orderId: 10,
    item: "SNP的碱基偏好性分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "11",
    orderId: 11,
    item: "SNP的突变频谱分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "12",
    orderId: 12,
    item: "SNP的注释与统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "13",
    orderId: 13,
    item: "群体InDel检测与统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "14",
    orderId: 14,
    item: "群体InDel的长度分布分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "15",
    orderId: 15,
    item: "InDel的注释与统计",
    type: "A",
    analysis: "✅"
  },
  {
    key: "16",
    orderId: 16,
    item: "SNPindex计算及分布",
    type: "A",
    analysis: "✅"
  },
  {
    key: "17",
    orderId: 17,
    item: "SNPindex法定位区域分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "18",
    orderId: 18,
    item: "SNPindex法目标区域GO富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "19",
    orderId: 19,
    item: "SNPindex法目标区域KEGG富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "20",
    orderId: 20,
    item: "ED值计算及分布",
    type: "A",
    analysis: "✅"
  },
  {
    key: "21",
    orderId: 21,
    item: "ED值法定位区域分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "22",
    orderId: 22,
    item: "ED值法目标区域GO富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "23",
    orderId: 23,
    item: "ED值法目标区域KEGG富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "24",
    orderId: 24,
    item: "GPS计算及分布",
    type: "A",
    analysis: "✅"
  },
  {
    key: "25",
    orderId: 25,
    item: "GPS法定位区域分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "26",
    orderId: 26,
    item: "GPS法目标区域GO富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "27",
    orderId: 27,
    item: "GPS法目标区域KEGG富集分析",
    type: "A",
    analysis: "✅"
  },
  {
    key: "28",
    orderId: 28,
    item: "Mutmap计算及分布",
    type: "A",
    analysis: "✓"
  },
  {
    key: "29",
    orderId: 29,
    item: "Mutmap法定位区域分析",
    type: "A",
    analysis: "✔️"
  },
  {
    key: "30",
    orderId: 30,
    item: "Mutmap法目标区域GO富集分析",
    type: "A",
    analysis: "√"
  },
  {
    key: "31",
    orderId: 31,
    item: "Mutmap法目标区域KEGG富集分析",
    type: "A",
    analysis: "✔"
  },
  {
    key: "32",
    orderId: 32,
    item: "定位基因结构图",
    type: "B",
    analysis: ""
  }
];

const analysis_columns = [
  {
    title: "序号",
    dataIndex: "orderId"
  },
  {
    title: "分析项目",
    dataIndex: "item"
  },
  {
    title: "类型",
    dataIndex: "type"
  },
  {
    title: "分析",
    dataIndex: "analysis"
  }
];

export {
  columns1,
  columns2,
  columns3,
  dataSource1,
  dataSource2,
  dataSource3,
  projectColumns,
  referenceList,
  titleData,
  first_data,
  customPanelStyle,
  icon_style,
  icon_style_title,
  router_obj,
  titleDataTrans,
  router_obj_trans,
  software_columns,
  software_data,
  commonTerm_data,
  commonTerm_columns,
  commonTerms_columns1,
  commonTerms_data1,
  commonTerms_columns3,
  commonTerms_data3,
  transReferenceList,
  router_obj_bsa,
  titleDataBsa,
  bsa_software_data,
  bsa_software_columns,
  bsaReferenceList,
  analysis_data,
  analysis_columns
};
