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
      "物种累积曲线用于衡量和预测群落中物种丰富度随样本量扩大而增加的幅度，被广泛用于判断样本量是否足够并估计群落丰富度。一般而言，在样本量较少时，随着新样本的加入，将有较大可能性发现大量的新物种，此时曲线将呈现急剧上升的形态；当样本量已经较大时，此时群落中的ASV/OTU总数将不再随着新样本的加入而显著增加，曲线也将趋于平缓。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为样本量，纵坐标为观测到的物种(ASV/OTU)数，蓝色阴影反映了曲线的置信区间。结果反映了在对样本总体抽样的过程中，持续扩大样本量时所观察到的新物种的增加速率。曲线始终保持上升趋势，则表明样本量不足，需要扩大采样规模；反之，则表明样本量已足以反映群落的物种组成。",
      table_notes: "无"
    }
  }
];
export const abundanceGradeCurve_data = [
  {
    title: "功能简介",
    content:
      "与稀疏曲线不同，丰度等级曲线(Rank abundance curve)将每个样本中的ASV/OTU按其丰度大小沿横坐标依次排列，并以各自的丰度值为纵坐标，用折线或曲线将各ASV/OTU互相连接，从而反映各样本中ASV/OTU丰度的分布规律。对于微生物群落样本，该曲线可以直观地反映群落中高丰度和稀有ASV/OTU的数量。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为按丰度大小排列的ASV/OTU的序号；纵坐标为每个ASV/OTU在该样本(组)中的丰度(均值)的log2对数值；每条折线代表一个样本(组)，折线在横轴上的长度反映了该样本(组)在该丰度中的ASV/OTU数。折线的平缓程度，反映了群落组成的均匀度，折线越平缓，则群落中各ASV/OTU间的丰度差异越小，群落组成的均匀度越高，折线越陡峭，则均匀度越低。",
      table_notes: "无"
    }
  }
];

export const pcoaAnalysis_data = [
  {
    title: "功能简介",
    content:
      "主坐标分析(Principal coordinates analysis，PCoA)便是一种最经典的非约束排序(Classical Multidimensional Scaling，cMDScale)分析方法(Ramette, 2007)。它通过将样本距离矩阵经过投影后，在低维度空间进行展开，并最大限度地保留原始样本的距离关系。PCoA以样本距离为整体考虑，相比于主成分分析(Principal analysis，PCA)，更符合生态学数据特征，因此作为排序分析手段，更为推荐使用。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的群落组成越相似。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: "无"
    }
  }
];

export const NMDSAnalysis_data = [
  {
    title: "功能简介",
    content:
      "非量度多维尺度分析(NMDS)与上述PCoA分析类似，也是通过对样本距离矩阵作降维分解，简化数据结构，从而在特定距离尺度下描述样本的分布特征。与PCoA分析不同，NMDS分析不依赖于特征根和特征向量的计算，而是通过对样本距离进行等级排序，使样本在低维空间中的排序尽可能符合彼此之间的相似距离的远近关系(而非确切的距离数值)。因此，NMDS分析不受样本距离的数值影响，仅考虑彼此之间的大小关系，对于结构复杂的数据，排序结果可能更稳定。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1。由于NMDS采用等级排序，因此可近似认为两点之间的距离越近(远)，表明两个样本中微生物群落的差异越小(大)。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: "无"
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
    content:
      "PCoA、NMDS等排序分析只是一种探索分析手段，并不是统计检验；对于排序图中呈现的分布规律，又或是聚类分析中所呈现的分组规律，我们需要使用检验手段进行验证。常用的有PERMANOVA，anosim和permdisp等"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "样本根据彼此之间的相似度聚类，样本间的分枝长度越短，两样本越相似。该网页分三部分，第一部分“Overview”显示了当前分析使用的方法，相关参数，以及总体显著性(p-value)；第二部分“Group significance plots”展示了所有可能的分组间样本距离的箱线图，图片名及x轴标签标识了计算距离的样本组对；第三部分则展示了每对组间比较的显著性(p-value)。图中的箱形图，其边框代表上下四分位数间距(Interquartile range，IQR)，横线代表中位值，上下触须分别代表上下四分位以外的1.5倍IQR范围，圆点表示超过范围的潜在异常值。",
      table_notes: "无"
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
    title: "图表注解",
    content: {
      graphic_annotation:
        "在对样本聚类的图中，样本按照物种组成数据的欧式距离(euclidean distance)进行UPGMA聚类，并根据聚类结果排列；否则则按照样本的分组或默认顺序排列。在对物种聚类的图中，默认物种按照其组成数据的Pearson 相关性系数矩阵进行UPGMA聚类，并根据聚类结果排列；否则则按照物种的在样本中的平均丰度排序。图中，红色色块代表该属在该样本中的丰度较其他样本高，蓝色色块代表该属在该样本中的丰度较其他样本低。",
      table_notes: "无"
    }
  }
];

export const PCAComponent_data = [
  {
    title: "功能简介",
    content:
      "对于物种组成相对简单的研究样本(不建议特别复杂的样本使用，如土壤等)，我们可以尝试使用PCA分析，这一最常见的排序分析方法来展示样本(组)间的物种丰度组成差异。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "在左图每个点代表一个物种(默认为属)，点的横坐标和纵坐标可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的物种丰度组成差异占总差异的比值；默认设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到坐标轴的距离之和呈正比，并以颜色从黄到红指示其数值从小到大。右图每个点代表一个样本，不同颜色的点指示不同样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。我们提供了三种样本排序图展示方式，其中带椭圆形虚线圈的为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: "无"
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
    content:
      "OPLS-DA (Orthogonal Partial Least Squares Discriminant Analysis)分析是组学数据分析中另一常用方法，它是将正交信号校正(orthogonal signal correction, OSC)与PLS结合并对PLS进行修正，以过滤无直接关系的变化，使生成的结果更清晰明了。OPLS-DA分析是在排序空间中只展示样本在组间的物种丰度组成差异的部分。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "在左图每个点代表一个物种(默认为属)，点的横坐标和纵坐标为该物种的VIP值(Variable importance in projection),可分别认为是该物种对样本在这两个维度上差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的组间丰度差异占总的组间差异的比值；设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到原点的距离呈正比，并以颜色从黄到红指示其数值从小到大。右图每个点代表一个样本，不同颜色的点指示不同样本(组)。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。",
      table_notes:
        "每个结果文件将给出相应两个分组间的ASV/OTU的倍数(fold change; FC)的log2值，该值标准误(standard error; se)以及P值(Pvalues)和“FDR”校正后的P值(adjPvalue)"
    }
  }
];

export const stochasticAnalysis_data = [
  {
    title: "功能简介",
    content:
      "随机森林是一种基于决策树(Decision tree)的经典高效的机器学习算法，属于非线性分类器(Non-linear classifier)，能够深入挖掘变量之间复杂的非线性相互依赖关系，对于经常呈现离散、不连续分布的微生物群落数据而言尤其适用，近几年已有研究证明这一算法能够对微生物群落样本进行有效、稳健且准确的分类"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "模型预测准确性图：纵坐标为样本真实标签，横坐标为样本由分类器预测的标签；以行为单位查看，每一行中(即每一个分组中)，颜色的深浅标识了对该组样本被预测为相应标签(横坐标)的比例。由于横纵坐标的排列顺序一致，主对角线上的颜色越深，主对角线之外的颜色越浅，表明模型预测的准确率越高。热图：横坐标为物种对于分类器模型的重要性打分值，纵坐标为ASV/OTU名，或是在门、纲、目、科或属水平的分类单元名。从上到下，物种在影响分组的重要性上依次递减；可认为这些重要性靠前的物种是组间差异的标志物种。",
      table_notes: "无"
    }
  }
];

export const createNetwork_data = [
  {
    title: "功能简介",
    content:
      "在微生物生态学的关联网络图中，每个点可称为一个node(或vertex)，它可以代表群落中的一个ASV/OTU,又或是一个分类单元；两个点之间的连接线可称为edge，代表所连接的两个点之间的正相关或负相关的分布趋势。通过关联分析的方法，寻找特定微生物群落在时空变化，环境过程驱动下所呈现的共现(Co-occurrence)或互斥(Co-exclusion)的固有模式"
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
    content:
      "在微生物生态学的关联网络图中，每个点可称为一个node(或vertex)，它可以代表群落中的一个ASV/OTU,又或是一个分类单元；两个点之间的连接线可称为edge，代表所连接的两个点之间的正相关或负相关的分布趋势。通过关联分析的方法，寻找特定微生物群落在时空变化，环境过程驱动下所呈现的共现(Co-occurrence)或互斥(Co-exclusion)的固有模式"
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

export const topologicalIndex_data = [
  {
    title: "功能简介",
    content:
      "微生物生态学研究中，常常会使用到关联网络的拓扑指数，这里我们计算常见的网络水平和节点水平拓扑指数以供此类研究需求。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "网络的度分布：纵坐标为节点的度(degree)，横坐标为具有相应度的节点数。随机网络(Random network)与检验网络具有相同的节点数，通过Erdos-Renyi模型建立。若被检验的网络的度符合幂律分布，即只有少数节点具有大量的连接，而大多数节点则只有少数或没有连接，此时，该网络属于无尺度网络；若被检验的网络与随机网路的度分布相似，则需进一步比较二者的全局集聚系数值(Global clustering coefficient，也称Transitivity，见网络拓扑指数表)。若二者的集聚系数相当(一个数量级内)，则属于随机网路，若二者差异悬殊，则属于小世界网络。Zi-Pi散点图：利用Zi、Pi 值可将network中的节点(ASV/OTU)分成了4部分，分别为peripherals, connectors, module hubs和 network hubs。在生态学研究中，peripherals代表了微生物网络中的一些specialists，module hubs和connectors主要代表一些接近generalists的物种，network hubs则代表微生物网络中的super-generalists。详细说明请见参考文献(Deng et al., 2012)。",
      table_notes:
        "表中第一列为拓扑指数，具体解释可参见附表4.4.3；第二列为微生物网络的拓扑指数值，第三列为通过Erdos-Renyi模型建立随机网络，网络节点数与微生物网络相同。"
    }
  }
];

export const dominantSpecies_data = [
  {
    title: "功能简介",
    content:
      "一部分研究可能只关注网络中的优势物种，因此可以依据节点(ASV/OTU)的丰度，提取平均丰度前50(默认值)的节点构建优势物种子网络，并依据不同的研究目的，对节点使用不同的填充或着色方式。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "网络的度分布：节点(node)代表样本中的ASV或OTU，节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，图中只显示了样本平均丰度前50的ASV/OTU，以不同的颜色标识前10个(或以内)节点最多的模块(module)；节点间连线(edge)表明被连接的两个节点之间存在相关性，红线表明正相关，绿线表明负相关。",
      table_notes: "无"
    }
  }
];

export const zipiPage_data = [
  {
    title: "功能简介",
    content:
      "一部分研究可能只关注网络中的优势物种，因此可以依据节点(ASV/OTU)的丰度，提取平均丰度前50(默认值)的节点构建优势物种子网络，并依据不同的研究目的，对节点使用不同的填充或着色方式。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "网络的度分布：节点(node)代表样本中的ASV或OTU，节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，图中只显示了样本平均丰度前50的ASV/OTU，以不同的颜色标识前10个(或以内)节点最多的模块(module)；节点间连线(edge)表明被连接的两个节点之间存在相关性，红线表明正相关，绿线表明负相关。",
      table_notes: "无"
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
      "由于功能单元(EC/KO)的数量往往也非常巨大，难以直接比较，我们同样也可以使用样本差异距离矩阵(默认采用Bray-Curtis距离)结合主坐标分析将样本功能差异在低维度展开。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的功能组成越相似。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: "无"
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
    content:
      "依据显著差异的代谢通路，使用分层的样本代谢通路丰度表(path_abun_strat.tsv)进行差异通路的物种组成分析。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为不同的样本标签，以不同颜色标签其分组，分组内样本的排序按照数据的相似性排序；纵坐标为代谢通路的相对丰度；以不同颜色分层展示同一分类水平(默认采用属水平)下不同分类单元物种对该代谢通路的贡献值。",
      table_notes: "无"
    }
  }
];
