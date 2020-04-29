export const sequentialDenoising_data = [
  {
    title: "功能简介",
    content:
      "主要使用DADA2方法或者Vsearch方法对序列进行去引物，质量过滤，去噪，拼接和去嵌合体等步骤。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "横坐标为序列的长度，纵坐标为序列的数目。",
      table_notes:
        "表中第一列为样本名；第二列为原始数据量；第三列为去除低质量序列后的数据量；第四列为去噪后的序列数据量，即有效序列量；第五列为拼接后的序列量，第六列为去除嵌合体后序列量，即为高质量序列量；第七列为去除singleton后的序列量。"
    }
  }
];

export const sequenceLength_data = [
  {
    title: "功能简介",
    content: "对样本中所包含的高质量序列的长度分布进行统计。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "对样本中所包含的高质量序列的长度分布进行统计。",
      table_notes: "表中第一列为序列长度；第二列为对应的序列数目/百分比。"
    }
  }
];

export const speciesClassification_data = [
  {
    title: "功能简介",
    content:
      "DADA2方法(Benjamin et al., 2016)主要进行去引物，质量过滤，去噪(denoise)，拼接和去嵌合体等步骤。它不再以相似度聚类，只进行去重(dereplication)或者说相当于以100%相似度聚类。使用DADA2质控后产生的每个去重的序列称为ASVs (amplicon sequence variants)，或称为特征序列(对应于OTU代表序列)，而这些序列在样本中的丰度表称为特征表(对应于OTU表)。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标依据样本名排列，纵坐标为各样本中，只能分类至门、纲、目、科、属、种各分类水平的ASV/OTU数；通过该图可以了解物种注释的分辨率，属、种水平的柱子越长，门水平柱子越短，表明注释的分辨率越高。",
      table_notes:
        "“Phylum”、 “Class”、 “Order”、 “Family”、 “Genus”、 “Species” 分别对应各样本中能分类至门、纲、目、科、属、种的OTU数；“Unclassified”指未能归属到任何已知分类单元的ASV/OTU数目。"
    }
  }
];

export const constructionTrees_data = [
  {
    title: "功能简介",
    content:
      "使用“qiime phylogeny align-to-tree-mafft-fasttree”的分析流程，调用mafft (Katoh, 2002)进行多序列对齐，并mask无系统发育信息的部分，再调用FastTree (Price et al., 2009)构建了系统发育树，生成树文件。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "树文件以Newick格式保存 (https://en.wikipedia.org/wiki/Newick_format)， 可使用MEGA (http://www.megasoftware.net/)， FigTree (http://tree.bio.ed.ac.uk/software/figtree/)或 TopiaryExplorer(http://topiaryexplorer.sourceforge.net/)等软件打开和编辑。",
      table_notes: "无"
    }
  }
];

export const asvOtu_data = [
  {
    title: "功能简介",
    content:
      "对该表格进行一定的转化处理。可采用稀疏(Rarefaction)的方法，它通过从每个样本中分别随机抽取一定数量的序列以到达统一的深度，从而预测各样本在该测序深度下，所能观测到的ASVs或OTUs及其相对丰度(Heck et al., 1975; Kemp and Aller, 2004)，因此，这一过程也称为抽平"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];

export const classifiedStatistics_data = [
  {
    title: "功能简介",
    content:
      "通过对抽平后的ASV/OTU表格进行统计，获得每个样本中的微生物群落在各分类水平的具体组成表，并直观地展示不同样本各分类水平的分类单元数量。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标依据样本名排列，纵坐标为门、纲、目、科、属、种六个水平各自含有的分类单元数。",
      table_notes: "无"
    }
  }
];

export const classificationAnalysis_data = [
  {
    title: "功能简介",
    content:
      "使用去除singleton后的特征表，实现各样本在门、纲、目、科、属、种六个分类水平上的组成分布的可视化，并以柱状图呈现分析结果。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标依据样本名排列，纵坐标为特定分类水平下各物种的分布。",
      table_notes: "无"
    }
  }
];

export const classificationTree_data = [
  {
    title: "功能简介",
    content:
      "绘制微生物分类等级树并将每个taxa节点的分组的丰度数据以饼图的形式添加到图中。由于一些样本中的分类单元极多，我们默认设置相对丰度0.1%，0.5%，0.05%为阈值，只展示同分类水平下相对丰度大于这些阈值的taxa节点。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "在分类等级树各分枝节点的饼图(阈值0.05%)，展示了该分类单元在各样本/分组中的组成比例，扇形面积越大，表明该分类单元在对应样本/分组中的丰度越高",
      table_notes: "无"
    }
  }
];

export const graPhlAn_data = [
  {
    title: "功能简介",
    content:
      "使用GraPhlAn工具(Asnicar et al., 2015)，展示样本总体中的各ASV/OTU在进化树中的位置，同时以不同颜色区分各分类单元，并通过热图和柱状图等反映它们的分布与丰度信息。默认只画出所有样本中相对丰度在0.01%以上的ASV/OTU"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "该图的中间圆形区域是该Treat下所有ASV/OTU代表序列的进化树，前10个门以不同颜色圆点指示；内环为热图，展示了每个ASV/OTU在样本中的分布情况，其相对丰度从高到低对应颜色从红到绿；其后几个环指示了各个ASV/OTU对应的相对丰度最高的组，而最后一个环颜色的有无则指示了ASV/OTU的丰度在该组(丰度最高)样本与其余样本之间差异的显著与否(使用wilcoxon秩和检验，取FDR校正的p值<0.05为显著)；外圈为丰度柱状图，柱子长度单位为log2(CPM/n)(CPM: copy per million；n：sample number)。FDR校正即为“BH”多重检验校正。",
      table_notes: "无"
    }
  }
];

export const krona_data = [
  {
    title: "功能简介",
    content:
      "Krona不仅可以对样本分类学组成进行可视化分析，更侧重于数据的交互展示。"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "圆圈从内到外依次代表门、纲、目、科、属，种六个分类水平，扇形的大小反映了不同分类单元的相对丰度高低，并给出具体数值。在每个分类水平，各分类单元以不同的颜色加以区分。网页左上方提供了图形的可视化选项，可通过点击相应按钮调整图形的尺寸和显示的分类水平深度等。点击图形中某一分类单元，将在网页右上方显示它在各分类层次中所占的比例。",
      table_notes: "无"
    }
  }
];

export const alphaIndex_data = [
  {
    title: "功能简介",
    content:
      "评估微生物群落的alpha多样，本流程以Chao1 、Observed species指数表征丰富度，以Shannon 、和Simpson指数表征多样性，以Faith’s PD指数表征基于进化的多样性，以Pielou’s evenness指数表征均匀度，以Good’s coverage指数表征覆盖度。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "每个panel对应一种alpha多样性指数,在其顶端灰色区域标识。每个panel中，横坐标为分组标签，纵坐标为相应alpha多样性指数的值。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大最小内围值(1.5倍的IQR)；在上下边缘的外部的点，表示异常值。多样性指数标签下的数字为Kruskal-Wallis检验的P值。",
      table_notes:
        "表中第一列为样本名，之后各列分别对应每个样本在相同测序深度下的alpha多样性指数计算结果。"
    }
  }
];

export const sparseCurve_data = [
  {
    title: "功能简介",
    content:
      "稀疏曲线是生态学领域的一种常用方法，通过从每个样本中随机抽取一定数量的序列，可以预测样本在一系列给定的测序深度下，所可能包含的物种总数及其中每个物种的相对丰度。因此，通过绘制稀疏曲线，还可以在相同的测序深度下，比较不同样本中ASV/OTU数的多少，从而在一定程度上衡量每个样本的多样性高低。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];

export const speciesAccumulationCurve_data = [
  {
    title: "功能简介",
    content:
      "物种累积曲线(Species accumulation curves)与稀疏曲线类似，用于衡量和预测群落中物种丰富度随样本量扩大而增加的幅度，被广泛用于判断样本量是否足够并估计群落丰富度(Chao and Shen, 2004)。一般而言，在样本量较少时，随着新样本的加入，将有较大可能性发现大量的新物种，此时曲线将呈现急剧上升的形态；当样本量已经较大时，此时群落中的ASV/OTU总数将不再随着新样本的加入而显著增加，曲线也将趋于平缓。因此，可以利用物种累积曲线判断样本量是否足够大：若曲线始终保持上升趋势，则表明样本量不足，需要扩大采样规模；反之，则表明样本量已足以反映群落的物种组成"
  },
  {
    title: "分析要求",
    content: "分组数≥1，总样本数≥5，建议样本数≥10"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为样本量，纵坐标为观测到的物种(ASV/OTU)数，蓝色阴影反映了曲线的置信区间。结果反映了在对样本总体抽样的过程中，持续扩大样本量时所观察到的新物种的增加速率。",
      table_notes: "用以作图的ASV/OTU表格"
    }
  }
];
export const abundanceGradeCurve_data = [
  {
    title: "功能简介",
    content:
      "与稀疏曲线不同，丰度等级曲线(Rank abundance curve)将每个样本中的ASV/OTU按其丰度大小沿横坐标依次排列，并以各自的丰度值为纵坐标，用折线或曲线将各ASV/OTU互相连接，从而反映各样本中ASV/OTU丰度的分布规律(详见https://en.wikipedia.org/wiki/Rank_abundance_curve)。对于微生物群落样本，该曲线可以直观地反映群落中高丰度和稀有ASV/OTU的数量。"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为按丰度大小排列的ASV/OTU的序号；纵坐标为每个ASV/OTU在该样本(组)中的丰度(均值)的log2对数值（Log10, 百分比, 无）；每条折线代表一个样本(组)，折线在横轴上的长度反映了该样本(组)在该丰度中的ASV/OTU数。折线的平缓程度，反映了群落组成的均匀度，折线越平缓，则群落中各ASV/OTU间的丰度差异越小，群落组成的均匀度越高，折线越陡峭，则均匀度越低。",
      table_notes: "用以作图的ASV/OTU表格"
    }
  }
];

export const pcoaAnalysis_data = [
  {
    title: "功能简介",
    content: [
      "1. Beta多样性指数聚焦于不同生境间多样性的比较，也就是样本间的差异。事实上，每一个物种(ASV/OTU)在两个样本之间差异，即是反映这两个样本间群落差异的一个维度。而由于群落中物种的数量往往非常巨大，样本间群落的差异往往是多维度的，难以进行直接比较。此时，就需要相关算法对这个多维数据进行降维。不同的Beta多样性距离，其实就是采用了不同的算法(利用样本中物种(ASV/OTU)的丰度信息，特征/代表序列间的进化关系等)，来将多维度的物种数据降成一维数据——样本差异距离，从而在不同的角度表征这两个样本间的群落差异。常用的beta多样性距离如Jaccard距离(Jaccard，1908)，Bray-Curtis距离(Bray and Curtis, 1957)，unweighted UniFrac距离(Lozupone and Knight, 2005)和weighted UniFrac距离(Lozupone and Knight, 2005)等。对这些距离的介绍可参见附表12。",
      "2. 每一对样本都可以计算这样的差异距离，便形成了样本差异距离矩阵(distance matrix)。随着样本数的增加，这个距离矩阵的维度也不断增大。这时就需要使用排序(ordination)的方法来将这些样本在一个可视的低维空间(通常是二维)重新排列，使得空间内样本点之间的距离能够最大程度地反映距离矩阵中的样本差异距离。常见的排序方法包括非约束排序和约束排序(典范排序)。",
      "3. 主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
    ]
  },
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3；建议样本数≥10"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的群落组成越相似。我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 得分表：ID表示样本名，Group表示所属的分组，PCo1~3表示第一到三得主坐标得分",
        "2. 矩阵表：行列分别代表样本名，其对应的数值为距离"
      ]
    }
  }
];

export const NMDSAnalysis_data = [
  {
    title: "功能简介",
    content:
      "非量度多维尺度分析(NMDS)与上述PCoA分析类似，也是通过对样本距离矩阵作降维分解，简化数据结构，从而在特定距离尺度下描述样本的分布特征。与PCoA分析不同，NMDS分析不依赖于特征根和特征向量的计算，而是通过对样本距离进行等级排序，使样本在低维空间中的排序尽可能符合彼此之间的相似距离的远近关系(而非确切的距离数值)。因此，NMDS分析不受样本距离的数值影响，仅考虑彼此之间的大小关系，对于结构复杂的数据，排序结果可能更稳定。NMDS结果的应力值(Stress)越小越好，一般认为当该值小于0.2时，NMDS分析的结果较可靠(Legendre, 1998)。"
  },
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥5；建议样本数≥10"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。由于NMDS采用等级排序，因此可近似认为两点之间的距离越近(远)，表明两个样本中微生物群落的差异越小(大)。我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 得分表：ID表示样本名，Group表示所属的分组，MDS1~3表示第一到三的维度得分",
        "2. 矩阵表：行列分别代表样本名，其对应的数值为距离"
      ]
    }
  }
];

export const UPGMA_data = [
  {
    title: "功能简介",
    content:
      "Beta多样性聚类分析中多采用层次聚类(Hierarchical clustering)的分析方法，以等级树的形式展示样本间的相似度，通过聚类树的分枝长度衡量聚类效果的好坏。与排序分析相同，聚类分析可以采用任何距离评价样本之间的相似度。常用的聚类分析方法包括非加权组平均法(Unweighted pair-group method with arithmetic means，UPGMA)、单一连接法(Single-linkage clustering)和完全连接法(Complete-linkage clustering)等等"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "样本根据彼此之间的相似度聚类，样本间的分枝长度越短，两样本越相似。",
      table_notes: "无"
    }
  }
];

export const differenceAnalysis_data = [
  {
    title: "功能简介",
    content: [
      "PCoA、NMDS等排序分析只是一种探索分析手段，并不是统计检验；对于排序图中呈现的分布规律，又或是聚类分析中所呈现的分组规律，我们需要使用检验手段进行验证。常用的有PERMANOVA，anosim和permdisp等，这里作简要介绍如下：",
      "1. PERMANOVA (Permutational multivariate analysis of variance)分析(McArdle and Anderson, 2001)是基于置换检验的多元方差分析，它假设组内的样本比与组间的样本更相似。换句话说，它测试每个组的组内样本距离是否与组间的样本距离不同。通常使用R语言vegan包的adonis函数或adnois2函数调用该算法，因此有时也直接称为adonis分析。",
      "2. Anosim (Analysis of similarities)分析(Clarke, 1993; Warton et al., 2012)。是一种判别两组或多组样本之间是否存在显著差异的非参数检验方法。该方法认为如果两组样本在物种组成上确实不同，那么这些组之间的组成差异应该大于组内的不同。检验统计量R取值在-1和1之间，小于0时表示组内差异大于组间差异，大于0时表示组间差异大于组内差异。该方法使用差异矩阵中不同差异值的排名顺序来检验组间的差异是否显著大于组内差异，因而在方法上与 NMDS 相对应，适合与NMDS搭配使用。",
      "3. 需要注意的是PERMANOVA分析(adnois)和anosim分析不仅对组间的分布的差异产生响应，它们也在一定程度上对离散效应产生响应，即该分析的显著性也可能来自组内样本距离的变化趋势在组间显著不同而导致(如需了解更多相关信息，请参考(Anderson and Walsh, 2013))。而相比之下adnois对离散效应更不敏感，更加稳健，因此是差异检验的首选。",
      "4. 一方面我们可以通过观察排序图来判断PERMANOVA和anosim分析的显著性是否来自样本的组间差异分布。另一方面，我们也可以使用Permdisp(Permutation test of multivariate homogeneity of groups dispersions)分析(Anderson et al., 2006)来检验分组离散性的多变量均质性。这个分析手段不关注样本组间的差异，而是检验不同样本组的组内方差之间是否存在显著差异，也就是组内样本的离散程度在不同组间是否有差异，因而可以作为以上两种方法的补充。"
    ]
  },
  {
    title: "分析要求",
    content: "分组数≥2，每组样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图形展示了所有可能的分组间样本距离的箱线图，图片名及x轴标签标识了计算距离的样本组对；图中的箱形图，其边框代表上下四分位数间距(Interquartile range，IQR)，横线代表中位值，上下触须分别代表上下四分位以外的1.5倍IQR范围，圆点表示超过范围的潜在异常值。",
      table_notes:
        "检验方法为“permanova”，“anosim”，“permdisp”，其表格Group1,Group2表示比较两个分组，Samplesize表示该比较的样本数目，Permutation表示置换检验的次数，pseudo-F表示F值，p-value表示置换检验的p值，q-value为多重检验矫正后的q值。检验方法为“adonis”，其对应表中“Df”表示自由度，“SumsOfSqs”和“Mean Sqs”分别表示离差平方和以及均方差，“F.Model”为F统计量检验值，“R2”表明分组解释的方差以及残差分别占总体方差的比例。“Pr(>F)”为通过置换检验获得的P值。"
    }
  }
];

export const adonisAnalysis_data = [
  {
    title: "功能简介",
    content:
      "adnois有专门的模块(qiime diversity adnois)，它可以同时接受多个变量同时进行检验；adonis分析除了可接受分类变量，还可连续变量进行检验，当使用连续变量进行分析时，其同时效果等同于使用非欧式距离的db-rda或capscale分析。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes:
        "表中“Df”表示自由度，“SumsOfSqs”和“Mean Sqs”分别表示离差平方和以及均方差，“F.Model”为F统计量检验值，“R2”表明分组解释的方差以及残差分别占总体方差的比例。“Pr(>F)”为通过置换检验获得的P值。"
    }
  }
];

export const veenComponent_data = [
  {
    title: "功能简介",
    content:
      "为研究不同的样本(组)间有哪些物种是共有的，哪些是独有的，使用韦恩图来进行群落分析。 使用ASV/OTU丰度表制作韦恩图，根据其在各样本(组)间的有无情况分别统计各个集合的成员数，也就是各个样本(组)独有的，以及样本间共有的ASV/OTU的个数(注意不是丰度值)。当样本(组)数小于等于5时，绘制韦恩图；当样本(组)数大于5时，绘制花瓣图。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "每个椭圆代表一个样本(组)，椭圆间的重叠区域指示样本(组)间的共有ASV/OTU，每个区块的数字指示该区块所包含的ASV/OTU的数目。",
      table_notes: "无"
    }
  }
];

export const heatMapComponent_data = [
  {
    title: "功能简介",
    content:
      "为了进一步比较样本间的物种组成差异，实现对各样本的物种丰度分布趋势的展示，可以使用热图进行物种组成分析。研究中，一般常使用属水平的分类单元组成作为分析对象，因此我们默认使用平均丰度前50位的属的丰度数据绘制热图。热图的横、纵坐标可以按照特定的顺序进行的排列，如按照分类群的平均丰度、样本的采集时间等进行排序；也可根据类群间或者样本间的相关性绘制聚类树排序，即绘制聚类热图。"
  },
  {
    title: "分析要求",
    content: "分组数≥1，总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，样本按照物种组成数据的欧式距离(euclidean distance)进行UPGMA聚类（可选择其他聚类算法），并根据聚类结果排列；否则则按照样本的分组或默认顺序排列。在对物种聚类的图中，默认物种按照其组成数据的Pearson 相关性系数矩阵进行UPGMA聚类（可选择其他聚类算法），并根据聚类结果排列；否则则按照物种的在样本中的平均丰度排序。",
      table_notes: "用以作图的分类单元表格"
    }
  }
];

export const PCAComponent_data = [
  {
    title: "功能简介",
    content: [
      "1. 在Beta多样性分析一章中，我们提到了PCoA相比于PCA更适合于生态数据的排序，这主要是由于微生物数据一般来说都非常复杂，物种(ASV/OTU)数远多于样本数，且常呈“长尾分布”，即高丰度物种较少，而大多数物种的丰度都极低；而PCA分析是基于物种丰度矩阵(欧式距离；PCoA分析则是基于样本距离矩阵)做降维处理的(Ramette, 2007)，因此，物种数越多(维度越高)，其损失的信息就越多(特别是那些低丰度物种的差异信息)。然而相比于样本中的ASV/OTU数目，在特定分类水平下(如属)的物种数就减少很多了；这时，对于物种组成相对简单的研究样本(不建议特别复杂的样本使用，如土壤等)，我们或许可以尝试使用PCA分析，这一最常见的排序分析方法来展示样本(组)间的物种丰度组成差异。",
      "2. PCA分析设法将样本间的众多物种差异特征重新做线性组合，导出少数几个相互无关的的综合指标，使其尽可能多地保留原本的信息；这些指标便称为主成分。将主成分对原始数据中样本差异的解释比例排序，便得到了第一、二、三……主成分。依据各样本在这些主成分指标上的得分对其进行排序，便可以量化展示样本间物种组成的差异程度。"
    ]
  },
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. 载荷图每个点代表一个物种(默认为属)，点的横坐标和纵坐标可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的物种丰度组成差异占总差异的比值；默认设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到坐标轴的距离之和呈正比，并以颜色从黄到红指示其数值从小到大。",
        "2. PCA图每个点代表一个样本，不同颜色的点指示不同样本(组)。此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。我们提供了三种样本排序图展示方式，其中带椭圆形虚线圈的为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。"
      ],
      table_notes: [
        "1. 得分表：ID表示样本名，Group表示所属的分组，PC1~3表示第一到三主成分得分",
        "2. 物种得分表：Name表示分类单元名，PC1~3表示第一到三得主成分得分"
      ]
    }
  }
];

export const MetagenomeSeq_data = [
  {
    title: "功能简介",
    content:
      "寻找样本组间在统计上具有显著差异的ASV/OTU，再尝试找出这些差异ASV/OTU在不同分类水平上是否具有富集的趋势。这里使用了metagenomeSeq方法对样本组进行两两比较(默认)。该方法避免了数据稀疏(Rarefaction)过程对结果准确性的影响，同时特别适用于具有稀疏性的微生物组成数据。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "在以上两图分别采用ASV/OTU在分组A或B出现频次大于等于0.5(默认值)作为条件，对metagenomeSeq分析结果进行过滤。图中，横坐标为ASV/OTU按照其英文分类学信息名称(从门到种的信息)的排序；纵坐标为-log10(adj-Pvalue)值，差异越显著，Y轴位置越高。坐标系内每个圆点或圈代表1个ASV/OTU，大小代表其相对丰度(以log2(CPM/n)为单位；CPM: copy per million；n：sample number)，虚线分隔了显著差异(以上)与不显著的ASV/OTU，显著差异的点用彩色圆点或圆环标志，不显著的用灰色圆环表示，该分组内显著上调的用彩色实心圆点显示。图中，圆点的颜色标识其门水平名称并标注于图底部(显著上调的点数前10的门)；对显著上调的点数排在前15的目(默认值)，添加灰度背景，且该目的名称标注于图顶部。通过上图，我们可以找出各分组显著上调的ASV/OTU,以及上调较多的门和目。",
      table_notes:
        "每个结果文件将给出相应两个分组间的ASV/OTU的倍数(fold change; FC)的log2值，该值标准误(standard error; se)以及P值(Pvalues)和“FDR”校正后的P值(adjPvalue)"
    }
  }
];

export const LEfSe_data = [
  {
    title: "功能简介",
    content:
      "LEfSe (LDA Effect Size)分析是一种将非参数的Kruskal-Wallis以及Wilcoxon秩和检验，与线性判别分析(Linear discriminant analysis，LDA)效应量(Effect size)相结合的分析手段。与metagenomeSeq分析类似，LEfSe分析也是一种差异分析方法；但LEfSe分析可以直接对所有分类水平同时进行差异分析；同时，LEfSe更强调寻找分组之间稳健的差异物种,即标志物种(biomarker)。它的一大特点是，不仅局限于对不同样本分组中的群落组成差异进行分析，更可以深入到不同的子分组(Subgroup)中，挑取在不同子分组中表现一致的标志微生物类群"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "LDA效应值柱状图：纵坐标为组间具有显著差异的分类单元，横坐标则以条形图直观地展示各分类单元的LDA分析对数得分值。分类单元按照得分值大小进行排序，以此描述它们在样本分组中的特异性。长度越长表明该分类单元的差异越显著，条形图的颜色指示了该分类单元所对应的丰度最高的样本分组。分类学分枝图：展示了样本群落中从门到属(从内圈到外圈)主要分类单元的分类等级关系。节点大小对应于该分类单元的平均相对丰度；空心节点代表组间差异不显著的分类单元，而其它颜色(如绿色和红色)的节点则表明这些分类单元体现出显著的组间差异，且在该色所代表分组样本中丰度较高。字母则标识了组间存在显著差异的分类单元的名称。相对丰度分布: 对于组间具有显著差异的分类单元，LEfSe还能展示其在不同样本分组(以“class”标识)中的相对丰度分布，并分别以实线和虚线标识该分类单元在每一分组中的相对丰度平均值和中位值，从而直观展示组间差异。",
      table_notes:
        "第一列为样本群落中从门到属的所有分类单元列表，LEfSe会逐一判断这些分类单元的组间差异是否具有统计学显著性。后四列分别为各分类单元的最高组内相对丰度均值(为对数转换值)，其对应的分组标签名、LDA效应量大小(默认要求> 2)以及P值(默认< 0.05)。然而，如果该分类单元未体现出显著的组间差异"
    }
  }
];

export const OPLSDA_data = [
  {
    title: "功能简介",
    content: [
      "1. 寻找标志物的过程，其实就是模式识别的过程。之前介绍的PCA、层次聚类等分析方法，其实就属于无监督的模式识别方法。这里我们再介绍有监督的模式识别方法，即通过某种已知的样本关系(比如样本的来源，实验的分组)，尽可能地按照它们的变化规律提取原始数据中与之相关的变化模式，而不关注其它无关的数据信息。比如在LEfSe分析中使用的LDA分析就是一种基于监督的模式识别方法。",
      "2. PLS-DA (Partial Least Squares Discriminant Analysis)分析是目前组学数据分析中最常使用的模式识别方法方法之一。它通过寻找物种丰度矩阵和给定的分组信息的最大协方差，从而在新的低维坐标系中对样本排序。OPLS-DA (Orthogonal Partial Least Squares Discriminant Analysis)分析是组学数据分析中另一常用方法，它是将正交信号校正(orthogonal signal correction, OSC)与PLS结合并对PLS进行修正，以过滤无直接关系的变化，使生成的结果更清晰明了。如果说，PCA分析在排序空间中展示的是样本间的总物种丰度组成差异，那么PLS-DA和OPLS-DA分析则是在排序空间中只展示样本在组间的物种丰度组成差异的部分。对于组内方差存在显著差异的样本组，OPLS-DA的效果可能优于PLS-DA (Mahadevan et al., 2008)",
      "3. 需要注意的是，PLS-DA或OPLS-DA更常见于代谢组学数据的分析中，对于一些微生物数据常出现的组间差异小、组内变异大(噪声大)的情况，二者的表现可能并不理想。此时，或许需要更为稳健和准确的手段，如下一小节提到的随机森林分析。因此，该方法并不是首选，但提供了一种分析的可能性。"
    ]
  },
  {
    title: "分析要求",
    content: "分组≥2，且每组样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. 载荷图每个点代表一个物种(默认为属)，点的横坐标和纵坐标为该物种的VIP值(Variable importance in projection),可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的组间丰度差异占总的组间差异的比值；设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到原点的距离呈正比，并以颜色从黄到红指示其数值从小到大。",
        "2. OPLS-DA图每个点代表一个样本，不同颜色的点指示不同样本(组)。此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。然而，对OPLS-DA分析的样本排序图，我们建议主要关注样本组间的分离度，分离度越高则表明分类效果越好，即物种排序图中找到的标志物种越有效。我们提供了三种样本排序图展示方式，其中椭圆形虚线圈为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。"
      ],
      table_notes: [
        "1. 得分表：ID表示样本名，Group表示所属的分组，PC1~3表示第一到三主成分得分",
        "2. 物种得分表：Name表示分类单元名，PC1~3表示第一到三得主成分得分"
      ]
    }
  }
];

export const stochasticAnalysis_data = [
  {
    title: "功能简介",
    content:
      "LDA和OPLS-DA分析其实都可以归类为有监督的机器学习算法，当然在使用中，我们更强调了它们的物种重要性指标，即寻找标志物种。而寻找标志物种的目的之一就在于建立样本分类器。QIIME2就介绍了许多适用于多种组学数据的机器学习方法(machine-learning methods)，包括：ExtraTreesClassifier、LinearSVC、AdaBoostClassifier、SVC、GradientBoostingClassifier、KneighborsClassifier和RandomForestClassifier。这里我们选用默认的随机森林(Random Forests)(Breiman, 2001)算法进行分析。随机森林是一种基于决策树(Decision tree)的经典高效的机器学习算法，属于非线性分类器(Non-linear classifier)，能够深入挖掘变量之间复杂的非线性相互依赖关系，对于经常呈现离散、不连续分布的微生物群落数据而言尤其适用，近几年已有研究证明这一算法能够对微生物群落样本进行有效、稳健且准确的分类(Yatsunenko et al., 2012)。"
  },
  {
    title: "分析要求",
    content: "分组数≥2，其中要有一个分组的样本数≥4"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为物种对于分类器模型的重要性打分值，纵坐标为ASV/OTU名，或是在门、纲、目、科或属水平的分类单元名。从上到下，物种在影响分组的重要性上依次递减；可认为这些重要性靠前的物种是组间差异的标志物种。",
      table_notes:
        "重要性排名前XX位的分类单元表，sample表示分类单元，后几列为具体的样本名。"
    }
  }
];

export const createNetwork_data = [
  {
    title: "功能简介",
    content: [
      "1. 识别微生物成员之间相互关系，通常是通过相关性分析来实现的。但是，标准方法计算相关值可能会因为相对丰度的换算而产生偏差，从而导致错误的关联。SparCC方法避免了上述问题，能够根据微生物群落的组成数据估计成员之间的相关值。",
      "2. 构建相关性矩阵之后需要确定一个阈值，以从随机噪声干扰中分离出具有生物学意义的相关值。随机矩阵理论（RMT）是一种将复杂系统中的非随机属性与随机噪声区分开的有效方法。在此，使用随机矩阵理论来确定相关阈值。"
    ]
  },
  {
    title: "分析要求",
    content: "至少10个样品。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "节点(node)代表样本中的ASV或OTU，节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，以不同的颜色标识前10个节点最多的模块(module)；节点间连线(edge)表明被连接的两个节点之间存在相关性，红线表明正相关，绿线表明负相关。客户可使用.gml文件在gephi、Cytoscape软件中打开，通过改变节点颜色来注释该节点的各种拓扑学属性。",
      table_notes: "无"
    }
  }
];

export const constructionNetwork_data = [
  {
    title: "功能简介",
    content: [
      "1. 在微生物生态学的关联网络图中，每个点可称为一个node(或vertex)，它可以代表群落中的一个ASV/OTU,又或是一个分类单元；两个点之间的连接线可称为edge，代表所连接的两个点之间的正相关或负相关的分布趋势。通过关联分析的方法，寻找特定微生物群落在时空变化，环境过程驱动下所呈现的共现(Co-occurrence)或互斥(Co-exclusion)的固有模式。"
    ]
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "节点(node)代表样本中的ASV或OTU，节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，以不同的颜色标识前10个节点最多的模块(module)；节点间连线(edge)表明被连接的两个节点之间存在相关性，红线表明正相关，绿线表明负相关。可使用.gml文件在gephi、Cytoscape软件中打开，通过改变节点颜色来注释该节点的各种拓扑学属性。",
      table_notes: "无"
    }
  }
];

export const topologicalIndex_data = [
  {
    title: "功能简介",
    content:
      "微生物生态学研究中，常常会使用到关联网络的拓扑指数，这里我们计算了常见的网络水平和节点水平拓扑指数以供此类研究需求。"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "1. 网络水平拓扑指数表：表中第一列为拓扑指数，具体解释可参见附表【拓扑学指数简介】；第二列为微生物网络的拓扑指数值，第三列为通过Erdos-Renyi模型建立随机网络，网络节点数与微生物网络相同。",
        "2. 子网络水平拓扑指数表：表中第一列为样本/分组ID，其后每列为相应拓扑指数的值，具体解释可参见附表【拓扑学指数简介】。如有需要，可以进一步使用这些值进行差异分析、相关性分析等。",
        "3. 节点水平拓扑指数表：表中第一列为节点ID，其后每列为相应拓扑指数的值，具体解释可参见附表【拓扑学指数简介】。如有需要，可以进一步使用这些值进行差异分析、相关性分析等。"
      ]
    }
  }
];

export const dominantSpecies_data = [
  {
    title: "功能简介",
    content: [
      "1. 在自然界或人类社会中，绝大多数的网络都可以基于他们的拓扑结构分为随机网络、非随机网络、无尺度网络(或无标度网络)、小世界网络等。网络中某个节点与其他节点的连接数，称为这个节点的度(degree)。在随机网络中，节点的度服从泊松(poisson)分布。小世界网络的度分布与随机网络相似，但它具有更高的高集聚系数(Clustering Coefficient)。而在无尺度网络中，节点的度服从幂律分布(power-law)：多数节点可通过较短路径联系。现实世界里，一部分的微生物网络的度常呈现幂律分布规律，属于无尺度网络，而另一部则符合小世界网络的特征。不同的网络类型具有不同的群落结果特点：如小世界网络非常稳定，而无尺度网络则同时显现出对于随机故障的鲁棒性和对于针对性攻击的脆弱性。",
      "2. 在此，可以通过节点度的分布初步判断网络的类型。   "
    ]
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为节点的度(degree)，纵坐标为具有相应度的节点数。随机网络(Random network)与检验网络具有相同的节点数，通过Erdos-Renyi模型建立。若被检验的网络的度符合幂律分布，即只有少数节点具有大量的连接，而大多数节点则只有少数或没有连接，此时，该网络属于无尺度网络；若被检验的网络与随机网路的度分布相似，则需进一步比较二者的全局集聚系数值(Global clustering coefficient，也称Transitivity，见网络拓扑指数表)。若二者的集聚系数相当(一个数量级内)，则属于随机网路，若二者差异悬殊，则属于小世界网络。",
      table_notes:
        "表中第一列为节点的度，第二列为网络中对应的节点数量，第三列为网络类型。"
    }
  }
];

export const zipiPage_data = [
  {
    title: "功能简介",
    content:
      "除了常用的用来指示关键物种(hubs or Keystone species)的拓扑指数如betweenness centrality score、PageRank score等。利用Zi、Pi 值可将network中的节点(ASV/OTU)分成了4部分，分别为peripherals, connectors, module hubs和 network hubs。在生态学研究中，peripherals代表了微生物网络中的一些specialists，module hubs和connectors主要代表一些接近generalists的物种，network hubs则代表微生物网络中的super-generalists。详细说明请见参考文献(Deng et al., 2012)。"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，X和Y轴分别代表相Pi值和Zi值。节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，以不同的颜色标识前5个丰度最高的分类单元。",
      table_notes:
        "表中第一列为节点的ID，第二列为Zi值，第三列Pi值，第四列为节点所属模块。"
    }
  }
];

export const PICRUSt2_data = [
  {
    title: "功能简介",
    content:
      "PICRUSt2是一款基于样本中的标记基因序列丰度来预测样本功能丰度的软件。这里的功能是指基因家族，如KEGG同源基因、EC酶分类号等。"
  },
  {
    title: "图标注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];

export const functionalUnit_data = [
  {
    title: "功能简介",
    content:
      "由于功能单元(EC/KO/COG)的数量往往也非常巨大，难以直接比较，我们同样也可以使用样本差异距离矩阵(默认采用Bray-Curtis距离)结合主坐标分析将样本功能差异在低维度展开。"
  },
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3；建议样本数≥10"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的功能组成越相似。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 得分表：ID表示样本名，Group表示所属的分组，PCo1~3表示第一到三得主坐标得分",
        "2. 矩阵表：行列分别代表样本名，其对应的数值为距离"
      ]
    }
  }
];

export const metabolicPathway_data = [
  {
    title: "功能简介",
    content:
      "KEGG数据库的核心为生物代谢通路分析数据库其中将代谢通路归为6大类，包括代谢、遗传信息处理、环境信息处理、细胞进程、生物体系统和人类疾病，每一类代谢通路又被进一步划分为多个等级。目前，第二等级一共包括45种代谢通路子功能，第三等级即对应代谢通路图，而第四等级则对应代谢通路上各个KO (KEGG orthologous groups，KEGG直系同源基因簇)的具体注释信息。这里我们统计了KEGG数据库的二级功能通路的丰度。    MetaCyc是生命科学领域内已通过实验数据阐明的最大的代谢参考数据库。目前，它包含了来自3009种不同生物体的2722个途径。MetaCyc包含了参与初级和次级代谢的各种通路以及相关代谢物，生物化学反应，酶和基因等信息，旨在通过存储具有代表性的实验验证的代谢通路，来对所有生命的代谢过程进行分类。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "KEGG二级功能通路丰度图：横坐标为功能通路的丰度(单位为每百万KO)，纵坐标为KEGG第二分类层次的功能通路，最右侧为该通路所属的第一层次通路。这里展示的是所有样本的平均丰度。MetaCyc二级功能通路丰度图：横坐标为功能通路的丰度(单位为每百万KO)，纵坐标为KEGG第二分类层次的功能通路，最右侧为该通路所属的第一层次通路。这里展示的是所有样本的平均丰度。默认不展示MetaCyc的Superpathway。",
      table_notes: "无"
    }
  }
];

export const metabolicPathwayAnalysis_data = [
  {
    title: "功能简介",
    content:
      "在获得代谢通路的丰度数据后，我们可以尝试找出组间具有显著差异代谢通路。这里我们使用metagenomeSeq的方法"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横轴logFC的正值代表A组相对B组上调(log2(fold change))，负值为下调；纵坐标为不同的MetaCyc代谢通路标签；以不同颜色展示显著性程度。",
      table_notes: "无"
    }
  }
];

export const differentialPathway_data = [
  {
    title: "功能简介",
    content: "使用分层的样本代谢通路丰度表进行通路的物种组成分析。"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为不同的样本标签，以不同颜色标签其分组，分组内样本的排序按照数据的相似性排序；纵坐标为代谢通路的相对丰度；以不同颜色分层展示同一分类水平(默认采用属水平)下不同分类单元物种对该代谢通路的贡献值。",
      table_notes: "Taxonomy表示分类单元，后几列为对应的样本名。"
    }
  }
];
