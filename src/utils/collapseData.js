export const sequentialDenoising_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "1. dada2: 表中第一列为样本的ID；第二列为原始数据中能同时匹配到正向和反向引物的序列量；第三列为去除低质量序列后的数据量；第四列为去噪后的序列数据量，即有效序列量；第五列为拼接后的序列量，第六列为去除嵌合体后序列量，即为高质量序列量；第七列为去除singleton后的序列量。",
        "2. vsearch: 表中第一列为样本的ID；第二列为原始数据中能同时匹配到正向和反向引物的序列量；第三列为拼接后的序列量；第四列为去除低质量序列后的数据量；第五列为聚类后去除嵌合体后序列量，即为高质量序列量；使用了FrameBot的功能基因项目，第六列为FrameBot校正后的序列量；最后一列为去除singleton后的序列量。"
      ]
    }
  }
];

export const sequenceLength_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为序列的长度，纵坐标为序列的数目/百分比。",
      table_notes: "表中，第一列为序列长度；第二列为对应的序列数目/百分比。"
    }
  }
];

export const speciesClassification_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标代表各样本/各分组/整体，纵坐标代表注释结果中最高注释分类水平分别为域、门、纲、目、科、属、种的ASV/OTU数（即只能注释到这些水平的ASV/OTU的数目；默认统计到种为止）。不同的分类水平由不同颜色标识，柱子高度对应ASV/OTU数量。通过该图可直观的展示各样本/各分组/整体的注释精度，以及不同样本/分组的注释情况。",
      table_notes:
        "第一列代表该分组方案各样本/各分组/整体的名称，第二列至第八列分别代表注释结果中最高分类水平分别为域、门、纲、目、科、属、种的ASV/OTU数（即只能注释到这些水平的ASV/OTU的数目；默认统计到种为止）。"
    }
  }
];

export const constructionTrees_data = [
  {
    title: "分析要求",
    content: "非ITS项目，非功能基因项目"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];

export const asvOtu_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes:
        "表中第一列为ASV或OTU的ID，最后一列为该ASV或OTU的物种注释信息，其间各列为这些ASV或OTU在未抽平或抽平后样本中的序列丰度。"
    }
  }
];

export const classifiedStatistics_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标代表各样本/各分组/整体，纵坐标代表域至所选的最高分类水平（通过分类水平参数选择）的各分类水平各自含有的分类单元数。不同的分类水平由不同颜色标识，柱子高度对应分类单元数量。",
      table_notes:
        "第一列代表该分组方案各样本/各分组/整体的名称，第二列至第八列为域、门、纲、目、科、属、种含有的分类单元数(具体列数视分类水平参数的选择情况而定)。"
    }
  }
];

export const classificationAnalysis_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中横坐标为该分组方案各样本/各分组/整体的名称，纵坐标为特定分类水平下各分类单元的相对丰度。",
      table_notes:
        "表中第一列为物种名，其余列为该分组方案各样本/各分组/整体中对应物种的相对丰度。"
    }
  }
];

export const classificationTree_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，最大的圈代表门水平，逐渐缩小的圈按照梯度依次代表纲，目，科，属，种（具体依据“最高分类学水平”参数的选择情况而定），默认使用不同的颜色对不同分类学水平加以区分。最内层的圆点代表了丰度前100（默认值）的ASV或OTU，其大小（面积）与该ASV或OTU的丰度成正比。因此，也可以通过圈内原点的面积来指示该圈所对应的分类单元的丰度。当选择着色方式为group时（默认），每个ASV或OTU圆点又显示为一个饼图，展示了该ASV或OTU在各分组中的组成比例，扇形面积越大，表明该分类单元在对应分组中的丰度越高。当选择着色方式为“phylum”等分类水平时，每个圆点则以该ASV或OTU在该分类水平的具体分类学归属进行颜色填充。",
      table_notes: "无"
    }
  }
];

export const graPhlAn_data = [
  {
    title: "分析要求",
    content:
      "丰度热图要求样本数/分组数大于等于2；差异分析要求样本数大于等于4，且组数大于等2。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "进化树图默认以平铺形式展示，但也可通过改变图表类型选择环形图展示。不管是平铺图还是环形图，图形的元素主要包括：1) 进化树图，固定绘制，默认按照选定的分类学水平对ASV特征序列或OTU代表序列（图中的tips）及其其相连的branches进行着色，还可按照需求选择特定的物种进行标记；2) 丰度热图，可选绘制，可按组或按样本绘制；3) 差异热图，可选绘制，展示各tip物种丰度最高的组，并检验该分组与余下样本相比的差异显著性，使用wilcoxon秩和检验，取FDR校正的p值<0.05为显著；4) 柱状图，可选绘制，高度展示各tip的总丰度，其颜色可按照选定的分类学水平进行着色，也可按照丰度进行着色。FDR校正即为“BH”多重检验校正(Benjamini, Y. and Hochberg, Y, 1995)。",
        "注意，当样本数过多时，会导致丰度热图非常庞大，此时建议按组进行丰度热图的绘制或不绘制。"
      ],
      table_notes: [
        "1. 丰度信息表：第一列为序列ID，第二列往后为该序列在该分组方案各样本中的相对丰度。",
        "2. 分类学信息表：第一列为序列ID，第二列往后为该序列的域、门、纲、目、科、属、种(列数视分类水平参数的选择情况而定)的注释信息。"
      ]
    }
  }
];

export const krona_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "krona圈图从内到外依次代表域、门、纲、目、科、属，种七个分类水平，扇形的大小反映了不同分类单元的相对丰度高低，并给出具体数值。在每个分类水平，各分类单元以不同的颜色加以区分。网页左上方提供了图形的可视化选项，可通过点击相应按钮调整图形的尺寸和显示的分类水平深度等。点击图形中某一分类单元，将在网页右上方显示它在各分类层次中所占的比例。",
      table_notes: "无"
    }
  }
];

export const alphaIndex_data = [
  {
    title: "分析要求",
    content: "绘制箱线图需要分组数大于等2，且各分组的样本数大于等于3。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "每个panel对应一种alpha多样性指数,在其顶端灰色区域标识。每个panel中，横坐标为分组标签，纵坐标为相应alpha多样性指数的值。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值值(1.5倍的IQR范围之内的极值)；在上下边缘的外部的点，表示异常值。多样性指数标签下的数字为Kruskal-Wallis检验的P值。当两两组比较中时候，默认绘制dunn’s test事后检验的显蓉性标记。",
      table_notes: [
        "1. 指数表：表中第一列为样本名，之后各列分别对应每个样本在相应测序深度下的alpha多样性指数的计算结果。",
        "2. 事后检验表：行列名为分组名，其间单元格中的数值为相应的两个组之间事后检验的显著性。"
      ]
    }
  }
];

export const sparseCurve_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为抽平深度，纵坐标为10次计算的alpha多样性指数的中位值与箱线图。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值(1.5倍的IQR范围之内的极值)。曲线的平缓程度反映了测序深度对于观测样本多样性的影响大小，曲线越平缓，表明测序结果已足够反映当前样本所包含的多样性，继续增加测序深度已无法检测到大量的尚未发现的新ASV/OTU；反之，则表明alpha多样性尚未接近饱和。",
      table_notes: "无"
    }
  }
];

export const speciesAccumulationCurve_data = [
  {
    title: "分析要求",
    content: "总样本数≥5；建议样本数≥10"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为样本量，纵坐标为在该样本量时进行100次（默认）取样所观测到的物种(ASV/OTU)数，黑色实线为中位值连线，蓝色阴影反映了该曲线的置信区间（95%），箱线图反映了所观测到的物种数的数值分布。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值(1.5倍的IQR范围之内的极值)。物种累计曲线的结果反映了在对样本总体抽样的过程中，持续扩大样本量时所观察到的新物种的增加速率。",
      table_notes: "无"
    }
  }
];
export const abundanceGradeCurve_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为按丰度大小排列的ASV/OTU的序号；纵坐标为每个ASV/OTU在该样本/分组中的丰度值/均值经Log2对数转换（Log10转化, 百分比转化或不转化）后的值；每条折线代表一个样本/分组，折线在横轴上的长度反映了该样本/分组具有该丰度的ASV/OTU的数目。折线的平缓程度，反映了群落组成的均匀度，折线越平缓，则群落中各ASV/OTU间的丰度差异越小，群落组成的均匀度越高，折线越陡峭，则均匀度越低。",
      table_notes: "用以作图的ASV/OTU表格"
    }
  }
];

export const pcoaAnalysis_data = [
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3；建议样本数≥10。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的分组。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的群落组成越相似。当各分组的样本数不少于4个时，我们还提供了椭圆形虚线圈，默认为95%的置信椭圆(即该样本组若存在100个样本则会有95个落在该椭圆内)。",
      table_notes: [
        "1. 主坐标样本得分表：第一列表示样本名，第二列表示这些样本所属的分组，之后三列表示这些样本在第一、二和三主坐标上的得分。",
        "2. 距离矩阵表：行列分别表示样本名，其间单元格中的数值为相应两个样本之间距离（距离矩阵的类型依据距离算法参数的选择而定）。"
      ]
    }
  }
];

export const NMDSAnalysis_data = [
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥5；建议样本数≥10。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。由于NMDS采用等级排序，因此可近似认为两点之间的距离越近(远)，表明两个样本中微生物群落的差异越小(大)。当各分组的样本数不少于4个时,  我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 主坐标样本得分表：第一列表示样本名，第二列表示这些样本所属的分组，之后二或三列表示这些样本在NMDS的第一、二和/或第三维度上的得分。",
        "2. 距离矩阵表：行列分别表示样本名，其间单元格中的数值为相应两个样本之间距离（距离矩阵的类型依据距离算法参数的选择而定）。"
      ]
    }
  }
];

export const UPGMA_data = [
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，左边的panel为层次聚类树图，其中样本根据彼此之间的相似度聚类，样本间的分支长度越短，两样本越相似；右图的panel（默认绘制）为丰度排名前10的属的堆叠柱状图。",
      table_notes: "无"
    }
  }
];

export const differenceAnalysis_data = [
  {
    title: "分析要求",
    content: "分组数≥2，各组样本数≥3。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "选择不同的分组，显示的图片分别展示该分组内样本间距离的分布箱线图以及该分组样本与其余各分组的样本间距离的箱线图。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值(1.5倍的IQR范围之内的极值)；在上下边缘的外部的点，表示异常值。",
      table_notes: [
        "1. 当检验方法为“permanova”，“anosim”，“permdisp”时，表格的第一“Group1”和第二列“Group2”分别指示进行比较的两个分组，第三列“Samplesize”表示进行比较的总样本数之和，第四列“Permutation”表示置换检验的次数，第五列“pseudo-F”表示统计量F的值，第六列“p-value”表示置换检验的p值，第七列“q-value”为多重检验矫正后的q值。",
        "2. 当检验方法为“adonis”时，表格的第一列“Df”表示自由度，第二列“SumsOfSqs”和第三列“Mean Sqs”分别表示离差平方和以及均方差，第四列“F.Model”为F统计量检验值，第五列“R2”表明分组解释的方差以及残差分别占总体方差的比例。第六列“Pr(>F)”为通过置换检验获得的P值。"
      ]
    }
  }
];

export const adonisAnalysis_data = [
  {
    title: "功能简介",
    content:
      "adonis有专门的模块(qiime diversity adonis)，它可以同时接受多个变量同时进行检验；adonis分析除了可接受分类变量，还可连续变量进行检验，当使用连续变量进行分析时，其同时效果等同于使用非欧式距离的db-rda或capscale分析。"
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
    title: "分析要求",
    content:
      "当分组数小于等于6时，可绘制韦恩图/花瓣图；当分组数大于6时，只可绘制花瓣图。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，每个色块代表一个分组，色块间的重叠区域指示相应组间所共有的ASV/OTU，每个区块的数字指示该区块所包含的ASV/OTU的数目。",
      table_notes:
        "表中，列名为该分组方案的分组名，每一列即为对应分组样品中观测到的ASV/OTU的ID名称。"
    }
  }
];

export const heatMapComponent_data = [
  {
    title: "分析要求",
    content: "总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，样本按照物种组成数据的欧式距离(euclidean distance)进行UPGMA聚类（默认聚类算法），并默认根据聚类结果排列；否则则按照样本/分组的默认顺序排列。默认对物种进行聚类，即按照其组成数据的Pearson 相关性系数矩阵进行UPGMA聚类（默认聚类算法），并根据聚类结果排列；否则则按照物种在样本/分组中的平均丰度排序。",
      table_notes:
        "表中，第一列为分类单元的名称，第二例至最后一列为相应分类单元在该分组方案的各样本/分组中的相对丰度。"
    }
  }
];

export const PCAComponent_data = [
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. PCA图：每个点代表一个样本，不同颜色的点指示不同分组。此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。我们提供了三种样本排序图展示方式，①散点；②按组连线；③置信椭圆(当各分组的样本数不少于4个时)，默认为95%置信椭圆(即若该分组含有100个样本，则会有95个落在该椭圆内)。",
        "2. 载荷图：每个点代表一个物种(默认为属)，点的横坐标和纵坐标可分别认为是该物种对样本在这两个维度上对样本差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的物种丰度组成差异占总差异的比值。",
        "3. “默认设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到坐标轴的距离之和呈正比，并以颜色从黄到红指示其数值从小到大。”这句话暂时不能加，因为图不是这样的。"
      ],
      table_notes: [
        "1. 样本得分表：第一列表示样本名，第二列表示相应样本所属的分组，第三至第五列表示相应样本在第一到第三主成分的排序得分。",
        "2. 物种得分表：第一列表示分类单元名，第二至四列表示相应分类单元对第一到第三主成分的贡献得分。"
      ]
    }
  }
];

export const MetagenomeSeq_data = [
  {
    title: "分析要求",
    content: "分组数≥2，每组样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "以上两图分别采用ASV/OTU在分组A或B出现频次大于等于0.3(默认值)作为条件，对metagenomeSeq分析结果进行过滤。图中，横坐标为ASV/OTU按照其英文分类学信息名称(从门到种的信息)的排序；纵坐标为-log10(adj-Pvalue)值，差异越显著，Y轴位置越高。坐标系内每个圆点或圈代表1个ASV/OTU，大小代表其相对丰度(以log2(CPM/n)为单位；CPM: copy per million；n：sample number)，虚线分隔了显著差异(以上)与不显著的ASV/OTU，显著差异的点用彩色圆点或圆环标志，不显著的用灰色圆环表示，该分组内显著上调的用彩色实心圆点显示。图中，圆点的颜色标识其门水平名称并标注于图底部(显著上调的点数前5的门)；对显著上调的点数排在前10的属(默认值)，添加灰度背景，且该目的名称标注于图顶部。通过上图，我们可以找出各分组显著上调的ASV/OTU,以及上调较多的门和目。",
      table_notes: "无"
    }
  }
];

export const LEfSe_data = [
  {
    title: "分析要求",
    content:
      "分组数≥2，每组样本数≥3；若有二级分组，则二级分组的组名和分组名不能和一级分组重复；两个分组所含的样品必须完全一致。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. 柱状图：纵坐标为组间具有显著差异的分类单元，横坐标则以条形图直观地展示各分类单元的LDA分析对数得分值。分类单元按照得分值大小进行排序，以此描述它们在样本分组中的特异性。长度越长表明该分类单元的差异越显著，条形图的颜色指示了该分类单元所对应的丰度最高的样本分组。",
        "2. 分支图：分类学分枝图展示了样本群落中从门到属(从内圈到外圈)主要分类单元的分类等级关系。节点大小对应于该分类单元的平均相对丰度；空心节点代表组间差异不显著的分类单元，而其它颜色(如绿色和红色)的节点则表明这些分类单元体现出显著的组间差异，且在该色所代表分组样本中丰度较高。字母则标识了组间存在显著差异的分类单元的名称。"
      ],
      table_notes:
        "第一列为样本群落中从门到属（默认值，依据“最高分类水平”参数变化）的所有分类单元列表，LEfSe会逐一判断这些分类单元的组间差异是否具有统计学显著性。后四列分别为各分类单元的最高组内相对丰度均值(为对数转换值)，其对应的分组标签名、LDA效应量大小(默认要求不小于LDA阈值)以及KW检验P值(要求< 0.05)。然而，如果该分类单元未体现出显著的组间差异，则后三列为空。通常可根据第四列的LDA效应量大小和第五列的P值，找出组间具有显著差异的标志物种。"
    }
  }
];

export const OPLSDA_data = [
  {
    title: "分析要求",
    content: "分组数≥2，总样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. OPLS-DA图：每个点代表一个样本，不同颜色的点指示不同分组。此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。然而，对OPLS-DA分析的样本排序图，我们建议主要关注样本组间的分离度，分离度越高则表明分类效果越好，即物种载荷图中找到的标志物种越有效。我们提供了三种样本排序图展示方式，①散点；②按组连线；③置信椭圆(当各分组的样本数不少于4个时)，默认为95%置信椭圆(即若该分组含有100个样本，则会有95个落在该椭圆内)。",
        "2. 载荷图：每个点代表一个物种(默认为属)，点的横坐标和纵坐标为该物种的VIP值(Variable importance in projection),可分别认为是该物种对样本在这两个维度上组间差异的贡献大小；两个坐标轴括号中的百分数分别为所有样本在该维度上的组间丰度差异占总的组间差异的比值。",
        "3. “默认设置两个坐标轴的物理单位长度比值与其解释度比值相同，从而物种对于样本组间组成差异的贡献与其到原点的距离呈正比，并以颜色从黄到红指示其数值从小到大。” 这句话暂时不能加，因为图不是这样的。"
      ],
      table_notes: [
        "1. 样本得分表：第一列表示样本名，第二列表示相应样本所属的分组，第三至第五列表示相应样本在第一到第三主成分的排序得分。",
        "2. 物种得分表：第一列表示分类单元名，第二至四列表示相应分类单元对第一到第三主成分的贡献得分。"
      ]
    }
  }
];

export const stochasticAnalysis_data = [
  {
    title: "分析要求",
    content: "分组数≥2，其中至少有一个分组的样本数≥4。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，柱状图横坐标为物种对于分类器模型的重要性打分值，纵坐标为ASV/OTU的ID（默认），或是在门、纲、目、科、属或种水平的分类单元名；热图展示了这些物种在各样本/各分组中的丰度分布。从上到下，物种对模型的重要性依次递减；可认为这些重要性靠前的物种是组间差异的标志物种。",
      table_notes:
        "重要性排名前20位（默认值）的物种绝对丰度表，第一列为ASV/OTU的ID或分类单元名称，第二列至最后一列为相应物种在该分组方案各样本中的丰度。"
    }
  }
];

export const createNetwork_data = [
  {
    title: "分析要求",
    content:
      "样本数≥10；推荐样本数≥20。进行网络分析的样本本身因具有空间、时间上的连续性或关联性，即需要满足网络分析的前提假设:微生物群落中的不同微生物种类之间存在共现、互斥、共变等生态关联性。如果分组方案中的微生物本身来自毫不相关的不同生境，那么强行进行网络分析也是不合理的，可能导致分析出错。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中X和Y轴分别代表相关阈值（r)和卡方检验值（P）。绿线表示卡方检验的临界值 P = 0.001，红线表示卡方检验的临界值 P = 0.01，蓝线表示卡方检验的临界值 P = 0.05。 默认当P(r)大于临界值时，选择此时的r值作为构建关联网络的相关性阈值。",
      table_notes: "无"
    }
  }
];

export const constructionNetwork_data = [
  {
    title: "分析要求",
    content: "基于6.1(关联网络的构建)的分析结果"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "节点(node)代表样本中的ASV或OTU，节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，默认以不同的颜色标识前10个节点最多的模块(module)；也可以选择按物种，按分组的组成比例来注释节点。节点间连线(edge)表示被连接的两个节点之间存在相关性。",
      table_notes: "无"
    }
  }
];

export const topologicalIndex_data = [
  {
    title: "分析要求",
    content: "基于6.1(关联网络的构建)的分析结果"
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
    title: "分析要求",
    content: "基于6.1(关联网络的构建)的分析结果"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为节点的度(degree)，纵坐标为具有相应度的节点数。随机网络(Random network)与当前网络（Empirical network）具有相同的节点数，通过Erdos-Renyi模型建立。若被检验的网络的度符合幂律分布，即只有少数节点具有大量的连接，而大多数节点则只有少数或没有连接，此时，该网络属于无尺度网络；若被检验的网络与随机网路的度分布相似（呈钟形分布），则需进一步比较二者的全局集聚系数值(Global clustering coefficient，也称Transitivity，见网络拓扑指数表)。若二者的集聚系数相当(一个数量级内)，则属于随机网路，若二者差异悬殊，则属于小世界网络。",
      table_notes:
        "表中第一列为节点的度，第二列为网络中对应的节点数量，第三列为网络类型。"
    }
  }
];

export const zipiPage_data = [
  {
    title: "分析要求",
    content: "基于6.1(关联网络的构建)的分析结果"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，X和Y轴分别代表网络中节点的Pi值和Zi值。节点大小与其丰度(以log2(CPM/n)为单位)呈正比例，以不同的颜色标识属于丰度最高的前5个分类单元的节点。",
      table_notes:
        "表中第一列为节点的ID，第二列为Zi值，第三列Pi值，第四列为节点所属模块。"
    }
  }
];

export const PICRUSt2_data = [
  {
    title: "分析要求",
    content: "分析项目为16S、真菌18S、真菌ITS项目。"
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
    title: "分析要求",
    content:
      "基于7.1(PICRUSt2分析)分析结果；分组数≥2，总样本数≥3；建议样本数≥10。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的功能组成越相似。当各分组的样本数不少于4个时，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 主坐标样本得分表：第一列表示样本名，第二列表示这些样本所属的分组，之后二或三列表示这些样本在PCoA的第一、二和/或第三维度上的得分。",
        "2. 距离矩阵表：行列分别表示样本名，其间单元格中的数值为相应两个样本之间距离（距离矩阵的类型依据距离算法参数的选择而定）。"
      ]
    }
  }
];

export const metabolicPathway_data = [
  {
    title: "分析要求",
    content: "基于7.1(PICRUSt2分析)分析结果"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为功能通路/分类的丰度(单位为每百万KO/PWY/COG)或计数，纵坐标为KEGG/MetaCyc/COG第二分类层次的功能通路/分类，最右侧为该通路所属的第一层次通路/分类。这里展示的是所有已选样本的平均丰度或所有已选样本的计数。默认不展示MetaCyc的Superpathway。",
      table_notes:
        "表中第一列为第一层次通路/分类，第二列为第二层次通路/分类，第三列为功能通路/分类的丰度或计数。"
    }
  }
];

export const metabolicPathwayAnalysis_data = [
  {
    title: "分析要求",
    content: "基于7.1(PICRUSt2分析)分析结果;每组样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中横轴logFC(log2(fold change))的正值代表上调组组相对对照组组上调，负值为下调；纵坐标为不同的pathway/group标签；以不同颜色展示显著性程度。",
      table_notes:
        "表中第一列为pathway/group的ID，第二列为pathway/group的名称，第三列为log2(fold change)，第四列为标准误差，第五列为P值，第六列为FDR校正的P值。"
    }
  }
];

export const differentialPathway_data = [
  {
    title: "分析要求",
    content: "物种数目不能超过50"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中，横坐标为样本标签，以不同颜色标识其分组归属；纵坐标为相关代谢通路的相对丰度；以不同颜色分层展示同一分类水平(默认采用属水平)下不同分类单元对该代谢通路的贡献值比例。",
      table_notes:
        "表中，第一列为分类单元名称，第二列至最后一列为相应分类单元中所具有的代谢通路的丰度值（以每百万EC为单位），相当于该通路的物种组成。"
    }
  }
];

export const common_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: ""
  }
];

export const rawSummary_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样品名",
        "Reads No.：Reads总数",
        "Bases(bp)： 碱基总数",
        "Q30 (bp)：碱基识别准确率在99.9%以上的碱基总数",
        "N(%)：模糊碱基所占百分比",
        "Q20(%)：碱基识别准确率在99%以上的碱基所占百分比",
        "Q30(%)：碱基识别准确率在99.9%以上的碱基所占百分比"
      ]
    }
  }
];

export const cleanSummary_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样品名",
        "Clean Reads No：高质量序列read数",
        "Clean Data (bp)：高质量序列碱基数",
        "Clean Reads %： 高质量序列 reads 占测序 reads 的百分比",
        "Clean Data %： 高质量序列碱基占测序碱基的百分比"
      ]
    }
  }
];

export const perBaseQuality_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是 Reads 中碱基位置（5’->3’），纵坐标是对应位点碱基 Q 值。",
      table_notes: "无"
    }
  }
];

export const perBaseSeqContent_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是 Reads 中碱基位置(5’->3’)，纵坐标是该位点某碱基所占的比例统计。",
      table_notes: "无"
    }
  }
];

export const perSeqQuality_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "Reads质量分布图，横坐标表示 Reads 的平均质量，纵坐标为对应平均质量值的 Reads 数目。",
      table_notes: "无"
    }
  }
];

export const mapSummary_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样品",
        "Total Mapped：比对上参考基因组的序列总数，百分比为 Total Mapped / Clean Reads",
        "Multiple Mapped：比对到多个位置的序列总数，百分比为 Multiple Mapped / Total Mapped",
        "Uniquely Mapped：只比对到一个位置的序列总数，百分比为 Uniquely Mapped / Total Mapped",
        "Map Events：比对事件发生的总次数",
        "Mapped to Gene：比对到基因区域的 Reads 总数，百分比为 Mapped to Gene / Map Events",
        "Mapped to InterGene：比对到基因间区的Reads总数，百分比为Mapped to InterGene / Map Events",
        "Mapped to exon：比对到外显子区域的Reads总数，百分比为Mapped to exon / Mapped to Gene"
      ]
    }
  }
];

export const geneBodyCoverage_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为单个基因的碱基长度占总碱基长度的百分比，0表示基因的5'端,100表示基因的3'端；纵坐标为比对到所有基因的横轴位置上相应区间内的序列条数的总和。图中体现了所有基因覆盖情况的叠加结果，曲线中每个点的纵坐标表示所有基因在该相对比例位置上所有序列的数量；曲线反映了测序所得序列是否在基因上均匀分布。若无明显偏向锋，则说明测序无偏向性。",
      table_notes: "无"
    }
  }
];

export const saturation_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是重采样的比率，纵坐标为该比率下基因的表达量与实际表达量的相对误差。基因按表达量水平被划入四个组中，Q1：表达量水平居于倒数25%的基因；Q2：表达量水平居于倒数25%-50%的基因；Q3：表达量水平居于前25%-50%的基因；Q4：表达量水平居于前25%的基因。",
      table_notes: "无"
    }
  }
];

export const readDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是基因的不同注释区域，纵坐标是比对到不同区域的reads数目。",
      table_notes: "无"
    }
  }
];

export const expression_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "number in each set 表示每个样本鉴定到的全部基因的数目；number of each intersection表示多个样本鉴定到的基因的数目；横坐标所有点的连线表示所有样本鉴定到的共有基因的数目，其余的单点或者多个点连线，均表示相关样本中鉴定到的特有基因的数目。",
      table_notes: [
        "Gene_ID:基因ID",
        "Length：基因长度",
        "Read count：比对到一个基因上的reads数目",
        "fpkm: 是每百万片段中来自某一基因每千碱基长度的片段数目，是对基因表达量标准化的处理，它同时解决了基因长度和测序深度的问题。"
      ]
    }
  }
];

export const fpkmDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标表示表达量值范围，纵坐标表示该表达量区间基因的个数。",
      table_notes: "第一列为表达量值范围，其余为样品名。"
    }
  }
];

export const geneBiotypeStat_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes:
        "第一行为样品名称，第一列为不同的基因类型，类型来源于基因组的注释文件。"
    }
  }
];

export const fpkmDensity_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "密度图：横坐标为基因的log10( FPKM )值，纵坐标为对应表达量的基因分布密度；",
      table_notes: "无"
    }
  }
];

export const fpkmDensityViolin_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "小提琴图：盒型中间的横线是中位数，盒型的上下边缘为75%，上下限为90%。外部形状为核密度估计。",
      table_notes: "无"
    }
  }
];

export const correlation_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "左侧和上侧为样本聚类情况，图中右侧和下侧为样本名称，不同颜色的方块代表两个样本的相关性高低情况。",
      table_notes: "图中数值详情。"
    }
  }
];

export const PCATrans_data = [
  {
    title: "分析要求",
    content: "PCA分析分组不能少于两个且总样品数不能少于3个"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为第一主成分，纵坐标为第二主成分。在图中的不同形状表示不同的样品，不同的颜色表示不同的分组。",
      table_notes: [
        "ID：样品名",
        "Group：组名",
        "PC1:第一主成分",
        "PC2:第二主成分",
        "PC3:第三主成分"
      ]
    }
  }
];

export const diffExp_data = [
  {
    title: "分析要求",
    content: "样品分组需大于等于2，DESeq2分析各组样本需大于等于2"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "id：基因编号",
        "baseMean：表示进行差异比较的两组全部样品该基因read count的均一化结果",
        "baseMean(sample)：表示该组全部样品该基因read count的均一化结果",
        "foldChange(Case/Control)：表达差异倍数",
        "log2FoldChange：表达差异倍数对2取对数的值",
        "pval：显著性 p-value",
        "padj：校正后的显著性 p-value"
      ]
    }
  }
];

export const diffStats_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标表示进行差异分析的比较组，纵坐标表示差异基因的个数，颜色表示上调或下调。",
      table_notes: [
        "Control：对照组样本",
        "Treat：实验组样本",
        "Up-regulated：Treat 相比于Control 上调表达基因的数目",
        "Down-regulated：Treat 相比于Control 下调表达的基因数目",
        "Total：Treat 相比于Control 差异表达基因的总数"
      ]
    }
  }
];

export const volcano_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. 火山图：横坐标为 log2FoldChange，纵坐标为显著性水平对10取负对数的值。图中两条竖虚线为表达差异倍数的阈值；横虚线为显著性水平阈值。颜色表示基因是上调、下调或非显著差异表达。",
        "2. MA图：横坐标为两样品基因表达量之积对2取对数的值，即log2(A*B)，A和B分别表示基因在两样本的表达量，纵坐标为表达量之商对2取对数的值，即 log2(A/B)。颜色表示基因是上调、下调或非显著差异表达。"
      ],
      table_notes: "无"
    }
  }
];

export const heatmap_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横向表示基因，每一列为一个样本，红色表示高表达基因，绿色表示低表达基因。",
      table_notes: [
        "ID:基因ID",
        "XXX：样本下的值为基因在该样本中的FPKM值进行Z-score均一化之后的值，是作图的直接数值。"
      ]
    }
  }
];

export const trend_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图中灰色线展示每个Cluster中基因的表达模式，蓝色的线表示Cluster中的所有基因在样品中表达量的平均值。",
      table_notes: [
        "cluster:按照表达模式进行分簇后的cluster编号，默认分成9个cluster，可以在分析设置中进行cluster数目调整。",
        "ID:基因ID",
        "XXX：样本下的值为基因在该样本中的FPKM值进行Z-score均一化之后的值，是作图的直接数值。"
      ]
    }
  }
];

export const groupDiffVeen_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. Upset图：number in each set 表示每个比较组鉴定到的全部差异基因的数目，number of each intersection表示多个比较组鉴定到的共有差异基因的数目，横坐标一个点表示该比较组鉴定到的特有差异基因的数目，横坐标多个点连线表示连线的多个比较组鉴定到的共有差异基因的数目；",
        "2. 维恩图：各个圈中的数字之和代表该比较组合的差异基因总个数，圆圈交叠的部分表示两个比较组之间共有的差异基因。",
        "3. 花瓣图：一个圈代表一个两两比较，花瓣图仅对所有两两比较的交集部分进行展示。"
      ],
      table_notes: [
        "gene_ID:基因名",
        "A_Vs_B_de：基因在A_Vs_B比较组中的上下调情况",
        "A_Vs_B_log2fc：gene在A_Vs_B比较组中表达差异倍数对2取对数的值",
        "A_Vs_B_pvalue：显著性 p-value",
        "A_Vs_B中A为对照组，B为实验组。"
      ]
    }
  }
];

export const genomeCircos_data = [
  {
    title: "分析要求",
    content: "染色体或比较组数目（<=13）过多无法画此图"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "最外圈是染色体条带，从外向内为不同差异分析的差异表达分析结果。红色和绿色分别为上调和下调基因的 log2FoldChange 值的柱状图，灰色为无差异表达基因的 log2FoldChange 值的散点图。",
      table_notes: "无"
    }
  }
];

export const PPI_data = [
  {
    title: "分析要求",
    content: "score范围为大于等0，小于1的两位小数。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "图为蛋白质互作网络与表达量结合的网络图，图中的点为基因（对应的蛋白质），其中up表示上调基因，down表示下调基因",
      table_notes: [
        "Node：网络中基因节点名称",
        "Regulation：对应基因的上下调类型",
        "Type：基因类型为mRNA"
      ]
    }
  }
];

export const exonDEXSeq_data = [
  {
    title: "分析要求",
    content: "各分组中的样本数目需>=2"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为外显子位置信息，纵坐标为外显子，横坐标位置区域的红色表示该exon在两组中的exon usage有显著差异，图的右上方展示两两比较的两组的颜色。",
      table_notes: [
        "GeneID: 基因ID",
        "featureID：外显子位数",
        "exonBaseMean：平均表达量",
        "dispersion：离差",
        "stat：统计量",
        "pvalue：显著性p值",
        "padj：BH矫正p值",
        "log2fold_*_*：组间差异倍数取log值",
        "genomicData.seqnames：在基因组上的位置"
      ]
    }
  }
];

export const goEnrichment_data = [
  {
    title: "分析要求",
    content: "选择的差异分析结果中，所选择的基因集中的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：横坐标为GO Term，纵坐标为GO Term富集的-log10（p-value）",
        "因子图：横坐标为rich factor（注释到GO Term的差异基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低"
      ],
      table_notes: [
        "GO.ID：GO编号",
        "Catergory：GO Term所处的分类",
        "GO_Term：GO条目",
        "Up/Down：富集到该GO条目的上/下调基因",
        "Total：富集到该GO条目的总基因数",
        "Pvalue：富集显著性P值",
        "adjustPvalue：P值校正值"
      ]
    }
  }
];

export const keggEnrichment_data = [
  {
    title: "分析要求",
    content: "选择的差异分析结果中，所选择的基因集中的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：横坐标为Pathway，纵坐标为Pathway富集的-log10（p-value）",
        "因子图：横坐标为rich factor（注释到Pathway的差异基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的差异（上调或者下调，与分析时选择的基因集有关）基因数目，颜色的深浅表示显著性水平高低"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号",
        "Pathway：Pathway描述",
        "level1/level2：Pathway在level1或level2水平的分类",
        "Up/Down：富集到该Pathway条目的上/下调基因",
        "Total：富集到该Pathway条目的总基因数",
        "Pvalue：富集显著性P值",
        "adjustPvalue：P值校正值"
      ]
    }
  }
];

export const transcript_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：序列名称",
        "Source: 注释的软件",
        "Type: 注释信息的类型，比如transcript、exon",
        "Start:转录本在参考序列上的起始位置",
        "End: 转录本在参考序列上的终止位置",
        "Score: 得分，数字，默认为1000",
        "Strand: 转录本位于参考序列的正链(+)或负链(-)上",
        "Frame: 仅对注释类型为“CDS”有效，表示起始编码的位置，有效值为0、1、2",
        "attributes:内容包括gene_id和transcript_id等"
      ]
    }
  }
];

export const newTranscript_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "饼图：图中每块区域为Class_code所占比例；",
        "柱状图：横坐标为各个数据库，纵坐标为注释到的新转录本个数；"
      ],
      table_notes: [
        "Transcript_id：新转录本",
        "Position：染色体[正负链]起始位置",
        "Reference_transcript_id：与新转录本在同一位点的已知转录本",
        "Class_code：新转录本与已知转录本的关系"
      ]
    }
  }
];

export const UTR_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Gene_ID：基因编号",
        "Gene_Name：基因名",
        "Position：基因所在的位置",
        "3'UTR：候选的3’端 UTR 区域",
        "5'UTR：候选的5’端 UTR 区域"
      ]
    }
  }
];

export const diffAS_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "KnownEventDiff是已知转录本发生可变剪切",
        "KnownEventNoDiff是已知转录本未发生可变剪切",
        "NovelEventDiff是新转录本发生可变剪切",
        "NovelEventNoDiff是新转录本未发生可变剪切",
        "横坐标展示rMATS识别的5种可变剪切形式，纵坐标为转录本数量"
      ],
      table_notes: [
        "EventID：差异可变剪切事件编号",
        "GeneID/GeneName：发生差异可变剪切事件的基因ID/基因名称",
        "Chr：染色体编号",
        "Strand：正负链信息",
        "Novel：该事件是在结构注释文件中已存在的事件还是由测序数据预测到的事件",
        "LongES/LongEE：该事件中较长的外显子起始位点/终止位点",
        "ShortES/ShortEE：该事件中较短的外显子起始位点/终止位点",
        "FlankingES/FlankingEE：可变剪切位点下游的外显子的起始位点/终止位点",
        "IJC1/IJC2：分组 1/2 中属于包含可变剪切区域的转录本的 reads 数目",
        "SJC1/SJC2：分组 1/2 中属于跳过可变剪切区域的转录本的 reads 数目",
        "IncFormLen/SkipFormLen：表示包含/跳过可变剪切区域的转录本的有效长度，即该转录本特有的 reads 的无重复的碱基数目",
        "PValue：P 值",
        "FDR：FDR 值",
        "IncLevel1/IncLevel2：分组 1/2 通过计算得到的可变剪切事件表达水平",
        "IncLevelDiff：两组的可变剪切事件表达水平的差异"
      ]
    }
  }
];

export const SNP_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "SNP类型：横坐标为样本，纵坐标为SNP的数量，Homo（homozygous - variant） 表示纯合子变异体，即这一位点的等位基因都突变了，并且突变相同，Hete（heterozygous - variant）表示杂合子变异体，即这一位点的等位基因至少有一个突变了，且突变后等位基因不同；",
        "SNP分布：横坐标为SNP不同的突变类型，纵坐标为突变的数量，frameshift substitution：移码替换；nonframeshift substitution：非移码替换；nonsynonymous SNV：非同义单核苷酸突变；stopgain：终止密码子增加；stoploss：终止密码子减少；synonymous SNV：同义单核苷酸突变；unknown：未知类型；"
      ],
      table_notes: [
        "CHROM：SNP位点所在染色体；",
        "POS：SNP位点在染色体上的位置；",
        "REF/ALT：参考序列在该位点的基因型/突变基因型；",
        "样品名下的列：支持各基因型的 Reads 数目；"
      ]
    }
  }
];

export const InDel_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为样本，纵坐标为indel的数量，Homo（homozygous - variant） 表示纯合子变异体，即这一位点的等位基因都突变了，并且突变相同，Hete（heterozygous - variant）表示杂合子变异体，即这一位点的等位基因至少有一个突变了，且突变后等位基因不同。",
      table_notes: [
        "CHROM：SNP位点所在染色体；",
        "POS：SNP位点在染色体上的位置；",
        "REF/ALT：参考序列在该位点的基因型/突变基因型；",
        "样品名下的列：支持各基因型的 Reads 数目；"
      ]
    }
  }
];

export const annovar_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为 SNP/InDel 注释的区域，纵坐标为注释到不同区域的 SNP/InDel 数目",
      table_notes: "无"
    }
  }
];

export const variantionStat_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "横坐标为突变类型，纵坐标为突变类型数目。",
      table_notes: "无"
    }
  }
];

export const tfDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的基因数目。",
      table_notes: [
        "GeneID：基因ID；",
        "Symbol：基因名称；",
        "Family：基因所属的转录因子家族；",
        "Description：基因描述；"
      ]
    }
  }
];

export const diffExpTf_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为不同转录因子家族，纵坐标为落到该转录因子家族的差异基因数目。",
      table_notes: [
        "GeneID：基因ID；",
        "Symbol：基因名称；",
        "Family：基因所属的转录因子家族；",
        "Description：基因描述；",
        "Regulation：上下调信息；"
      ]
    }
  }
];

export const dataSorting_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样品名；",
        "Reads_Num.：Reads总数；",
        "Total_Bases(bp)： 碱基总数；",
        "N(%)：模糊碱基所占百分比；",
        "GC (%)：GC含量；",
        "Q20(%)：碱基识别准确率在99%以上的碱基所占百分比；",
        "Q30(%)：碱基识别准确率在99.9%以上的碱基所占百分比；"
      ]
    }
  }
];

export const dataFiltering_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样品名；",
        "HQ_Reads：高质量序列read数；",
        "HQ_Reads (%)：高质量序列 reads 占测序 reads 的百分比；",
        "HQ_Data (bp)：高质量碱基数；",
        "HQ_ Data (%)： 高质量碱基数占测序总碱基数的百分比；"
      ]
    }
  }
];

export const baseMassDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是reads碱基位置（5’->3’），纵坐标是所有reads在该位点碱基Q值统计。红线代表中位数，蓝线代表平均数，黄线代表25%-75%区间，触须是10%-90%区间。一般而言，reads的5’端和3’端的碱基质量较低，中间部分的碱基质量较高。",
      table_notes: "无"
    }
  }
];

export const baseErrorRateDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标表示碱基所在的Reads的位置，纵坐标 为reads该位置上的平均错误率百分比。虚线左边为双端测序序列的R1端测序 Reads的错 误率分布情况，虚线右边为R2端测序reads 的错误率分布情况。",
      table_notes: "无"
    }
  }
];

export const baseContentDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是reads中碱基位置（5’->3’），纵坐标是该位点某碱基所占的比例统计。对基于Illumina测序平台的基因组测序中，基因组片段化过程中前几个位置的核苷酸组成表现出一定的偏好性，而这种偏好性与测序的物种和实验室环境无关，但会影响基因组测序的均一化程度。除此之外，其余位置四种碱基的出现频率应该是接近的。因此，好的建库和测序样品的四条线应该平行且接近，前1-15碱基出现杂乱交织属于正常现象。",
      table_notes: "无"
    }
  }
];

export const genomeSorting_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Min Sequence Length：基因组中最短序列长度；",
        "Max Sequence Length：基因组中最长序列长度；",
        "Total Sequence number：总序列数量；",
        "N20 ：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的 20% 时，最后一条序列的长度；",
        "N20 Number：N20的序列数量；",
        "N50：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的 50% 时，最后一条序列的长度；",
        "N50 Number：N50的序列数量；",
        "N90：将所有序列按照长度从长到短排列，将序列长度按照该顺序依次相加，当相加的长度达到序列总长度的 90% 时，最后一条序列的长度。",
        "N90 Number：N90的序列数量；",
        "N number：不确定碱基数量；",
        "N rate：不确定碱基数量占拼接序列长度的比例；",
        "Total sequence length (bp)：基因组长度；",
        "GC content：GC含量；",
        "Sequences greater than 1kb：序列长度大于1 kb以上的序列数量；"
      ]
    }
  }
];

export const comparisonResultStatistics_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Sample：样本名；",
        "Total_reads：总 reads 数量；",
        "Mapped_reads：比对至参考基因组上的reads数量（包括单端比对和双端比对）；",
        "Mapping_rate：比对率，比对至参考基因组上的reads数量占总 reads 数量的百分比；"
      ]
    }
  }
];

export const comparisonDepth_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "测序深度分布图: 为样品的测序深度分布图，横坐标代表测序深度，纵坐标代表在该测序深度下的碱基占所有碱基的比例；",
        "测序覆盖度分布图: 累计为在不同测序深度的累积碱基比例，横坐标代表测序深度，纵坐标代表超过该测序深度的碱基占所有碱基的比例。如测序深度为 1，纵坐标为 95，则代表 95% 的碱基其测序深度大于 1 ×；"
      ],
      table_notes: [
        "Sample：样品编号；",
        "Average_sequencing_depth：平均测序深度，即比对至参考基因组的碱基总数除以基因组大小；",
        "Coverage：参考基因组中至少被 1 条序列覆盖的位点占基因的百分比；",
        "Coverage_at_least_4：参考基因组中至少被 4 条序列覆盖的位点占基因的百分比；",
        "Coverage_at_least_10X：参考基因组中至少被10条序列覆盖的位点占基因的百分比；",
        "Coverage_at_least_20X：参考基因组中至少被20条序列覆盖的位点占基因的百分比；"
      ]
    }
  }
];

export const SNPdetectionAndStatistics_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "纵坐标为SNP个数统计，横坐标分别为HOM_REF：与参考基因组一致的纯合基因型数目；HET：杂合基因型数目；HOM_ALT：与参考基因组不一致的纯合基因型数量。",
      table_notes: [
        "Sample：样品名称；",
        "HOM_REF：与参考基因组一致的纯合基因型数目；",
        "HET：杂合基因型数目；",
        "HOM_ALT：与参考基因组不一致的纯合基因型数量；"
      ]
    }
  }
];

export const SNPcolorBody_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为每条染色体上的碱基位置，纵坐标为染色体编号。颜色的变化代表在一定窗口内SNP的个数。",
      table_notes: "无"
    }
  }
];

export const basePreference_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为突变位点前后的碱基位置，0为SNP突变位点的位置，负数代表突变位点向后数1-5个碱基，正数代表突变位点向前数1-5碱基，纵坐标为不同位置的碱基对应的数量。",
      table_notes: "无"
    }
  }
];

export const mutationSpectrum_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "红色表示杂合突变位点个数，蓝色表示纯合突变位点个数。其中Ts表示转换（嘌呤-嘌呤；嘧啶-嘧啶的突变）的SNP数量比例；Tv表示颠换（嘌呤-嘧啶；嘧啶-嘌呤的突变）的SNP数量比例。",
      table_notes: "无"
    }
  }
];

export const SNPnotes_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "饼图中不同颜色表示SNP注释中不同注释及其占比，可分为全基因组和外显子区域分别统计。",
      table_notes: [
        "Type：类型；",
        "Exonic total：所有外显子区域；",
        "Synonymous SNV：同义突变的SNP；",
        "Nonsynonymous SNV：非同义突变的SNP；",
        "Stopgain：导致获得终止密码子的SNP；",
        "Stoploss：导致丢失终止密码子的SNP；",
        "Unknown：未知功能的位点；",
        "Splicing：splicing junction 2 bp 的区域；",
        "ncRNA total：所有非编码RNA区域；",
        "ncRNA_exonic：非编码RNA外显子区域；",
        "ncRNA_ splicing：非编码RNA splicing junction 2 bp 的区域；",
        "ncRNA_ exonic;splicing：非编码RNA外显子上splicing junction 2 bp 的区域；",
        "ncRNA_intronic：非编码RNA内含子区域；",
        "Intronic：内含子区域；",
        "Intergenic：基因间区域；",
        "UTR 3’：3’ UTR 区域；",
        "UTR 5’：5’ UTR 区域；",
        "UTR 5’;UTR 3’：上一个基因的5’ UTR 下一个基因的3’ UTR 区域；",
        "Upstream：	转录起始位点上游 1 kb 的区域；",
        "Downstream：转录终止位点下游 1 kb 的区域；",
        "Upstream;Downstream：转录起始位点上游和下游的区域",
        "Number：相应的SNP个数；",
        "Percentage：不同类型的SNP占所有SNP的百分比；"
      ]
    }
  }
];

export const inDelDetectionAndStatistics_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "纵坐标为InDel个数统计，横坐标分别为HOM_REF：与参考基因组一致的纯合基因型数目；HET：杂合基因型数目；HOM_ALT：与参考基因组不一致的纯合基因型数量。",
      table_notes: [
        "Sample：样品名称；",
        "HOM_REF：与参考基因组一致的纯合基因型数目；",
        "HET： 杂合基因型数目；",
        "HOM_ALT：与参考基因组不一致的纯合基因型数量；"
      ]
    }
  }
];

export const inDelLengthDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为InDel的长度分布（正值表示Insertion的长度，负值表示Deletion的长度），纵坐标为长度对应的InDel的数量。",
      table_notes: [
        "Type：InDel类型，Insertion表示插入；Deletion表示缺失；",
        "Length：Indel的长度；",
        "Count：对应长度的Indel个数；",
        "Percent：对应对应长度的Indel个数占总Indel的比例；"
      ]
    }
  }
];

export const inDelnotes_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "饼图中不同颜色表示InDel注释中不同注释及其占比，可分为全基因组和外显子区域分别统计。",
      table_notes: [
        "Type：类型；",
        "Exonic total：外显子区域；",
        "Frameshift deletion：移码缺失导致蛋白编码基因的读框改变，长度为3的非整数倍；",
        "Frameshift insertion：移码插入导致蛋白编码基因的读框改变，长度为 3 的非整数倍；",
        "Nonframeshift deletion：非移码缺失，不改变蛋白编码基因的读框，长度为 3 的整数倍；",
        "Nonframeshift insertion：非移码插入，不改变蛋白编码基因的读框，长度为 3 的整数倍；",
        "Nonframeshift substitution：非移码突变；",
        "Stopgain：导致获得终止密码子的InDel；",
        "Stoploss：导致丢失终止密码子的InDel；",
        "Unknown：未知功能的位点；",
        "Splicing：splicing junction 2 bp 的区域；",
        "ncRNA total：所有非编码RNA区域；",
        "ncRNA_exonic：非编码RNA外显子区域；",
        "ncRNA_ exonic;splicing：非编码RNA外显子上splicing junction 2 bp 的区域；",
        "ncRNA_ splicing：非编码RNA splicing junction 2 bp 的区域；",
        "ncRNA_intronic：非编码RNA内含子区域；",
        "ncRNA_UTR 5’：非编码RNA的5’ UTR 区域；",
        "Intronic：内含子区域；",
        "Intergenic：基因间区域；",
        "UTR 5’：5’ UTR 区域；",
        "UTR 5’：3’ UTR 区域；",
        "UTR 5’;UTR 5’：上一个基因的5’ UTR 下一个基因的3’ UTR 区域；",
        "Upstream：转录起始位点上游 1 kb 的区域；",
        "Downstream：转录终止位点下游 1 kb 的区域；",
        "Upstream;Downstream：转录起始位点上游和下游的区域。",
        "Total：注释的InDel总数；",
        "Number：相应的InDel个数；",
        "Percentage：不同类型的InDel占所有InDel的百分比；"
      ]
    }
  }
];

export const snpIndexCalculation_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：SNP位点所在染色体上的编号；",
        "Pos：SNP位点所在染色体上的物理位置（bp）；",
        "F2DP：突变混池在该SNP位点上的总测序深度；",
        "F2index：突变混池在该位点的等位基因频率；",
        "F1DP：野生在该SNP位点上的总测序深度；",
        "F1index：野生混池在该位点的等位基因频率。"
      ]
    }
  }
];

export const snpIndexDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "横坐标为各条染色体的名称及其长度，纵坐标代表SNP-index值，点即为SNP-index，红线为窗口下SNP-index的均值，橙色线为99%置信线，绿色线为95%置信线。",
        "A图是突变混池（对应表格中为F2列）的SNP-index值；",
        "B图是野生混池（对应表格中为F1列）的SNP-index值；",
        "Delta_SNP_index图是A图-B图的SNP-index差值。"
      ],
      table_notes: "无"
    }
  }
];

export const regionalAnalysisOfTargetTraits_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "圈图从外到内依次为：",
        "Ⅰ：染色体编号；",
        " Ⅱ：delta_SNP_index分布（绿色：95%置信线，黄色：99%置信线）；",
        "Ⅲ：蓝色线为突变混池（对应表格中为F2列）的SNP-index分布；",
        " Ⅳ：绿色线为野生混池（（对应表格中为F1列））的SNP-index分布。"
      ],
      table_notes: [
        "Chr：染色体编号",
        "Start：起始碱基在染色体上的位置；",
        "End：终止碱基在染色体上的位置；",
        "Length（bp）：区间长度；"
      ]
    }
  }
];

export const targetRegionGeneGo_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为GO Term，横坐标为GO Term富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到GO Term的基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "GO.ID：GO编号；",
        "Catergory：GO Term所处的分类；",
        "Term：GO条目；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该GO条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该条目的基因ID；"
      ]
    }
  }
];

export const targetRegionGeneKegg_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号；",
        "Pathway：Pathway描述；",
        "level1/level2：Pathway在level1或level2水平的分类；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该Pathway条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该patuway的基因ID；",
        "URL：Pathway通路图的链接；"
      ]
    }
  }
];

export const edCalculation_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：染色体编号",
        "Pos：在染色体上的位置；",
        "Value：对应碱基的ED值；"
      ]
    }
  }
];

export const edDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为每个染色体上的碱基位置，纵坐标代表SNP或者InDel的ED值的N次方。",
      table_notes: "无"
    }
  }
];

export const edTarget_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标为每个染色体上的碱基位置，纵坐标代表SNP或者InDel的ED值的N次方。每一个点代表一个SNP或者InDel，黑色是拟合线，橙色显示为阈值线。",
      table_notes: [
        "Chrom：染色体编号；",
        "start：候选区域的起始位置；",
        "end：候选区域的终止位置；"
      ]
    }
  }
];

export const edTargetGo_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为GO Term，横坐标为GO Term富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到GO Term的基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "GO.ID：GO编号；",
        "Catergory：GO Term所处的分类；",
        "Term：GO条目；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该GO条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该条目的基因ID；"
      ]
    }
  }
];

export const edTargetKegg_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号",
        "Pathway：Pathway描述；",
        "level1/level2：Pathway在level1或level2水平的分类；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该Pathway条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该patuway的基因ID；",
        "URL：Pathway通路图的链接；"
      ]
    }
  }
];

export const gpsCalculation_data = [
  {
    title: "分析要求",
    content: ""
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：染色体编号；",
        "Pos：在染色体上的位置；",
        "Pvalue：Ridit（Relative to an identified distribution unit）是一种非参数检验分析方法。会对每个位点的等位基因频率进行计算，然后基于Ridit检验判断其是否显著偏离标准分布，得到一个P value值。位点的P value值越小，即代表这个位点与性状相关联的可能性越高；"
      ]
    }
  }
];

export const gpsDistribution_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是染色体上的SNP位置，纵坐标是对应的-ln（p-value）值。",
      table_notes: [
        "Chrom：染色体编号；",
        "Region start：滑窗的起始位置；",
        "Region end：滑窗的终止位置；",
        "Ratio：采用滑窗法进行降噪处理，即计算滑窗（400kb）内-ln（p-value）值大于10的位点数与滑窗内总位点数的比值，该值越大与性状越关联；"
      ]
    }
  }
];

export const gpsRegionalAnalysisOfTargetTraits_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "横坐标是染色体上的SNP位置，纵坐标是对应的Ratio值（采用滑窗法进行降噪处理，即计算滑窗（400kb）内-ln（p-value）值大于10的位点数与滑窗内总位点数的比值，该值越大与性状越关联）。",
      table_notes: [
        "Chrom：染色体编号；",
        "start：候选区域的起始位置；",
        "end：候选区域的终止位置；"
      ]
    }
  }
];

export const gpsTargetRegionGeneGo_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为GO Term，横坐标为GO Term富集的-log10（p-value）。",
        "因子图：横坐标为rich factor（候选区域注释到GO Term的基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低。"
      ],
      table_notes: [
        "GO.ID：GO编号；",
        "Catergory：GO Term所处的分类；",
        "Term：GO条目；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该GO条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该条目的基因ID；"
      ]
    }
  }
];

export const gpsTargetRegionGeneKegg_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号；",
        "Pathway：Pathway描述；",
        "level1/level2：Pathway在level1或level2水平的分类；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该Pathway条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该patuway的基因ID；",
        "URL：Pathway通路图的链接；"
      ]
    }
  }
];

export const mutMapCalculation_data = [
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：SNP位点所在染色体上的编号；",
        "Pos：SNP位点所在染色体上的物理位置（bp）；",
        "F2DP：突变体混池在该SNP位点上的总测序深度；",
        "F2index：突变体混池在该位点的与野生型亲本不一样的等位基因的频率；"
      ]
    }
  }
];

export const mutMapDistribution_data = [
  {
    title: "分析要求",
    content: ""
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "横坐标为各条染色体的名称及其长度，纵坐标代表SNP-index值，点即为SNP-index，红线为窗口下SNP-index的均值，粉色线为99百分位数对应的阈值线，橙色线为95百分位数对应的阈值线。"
      ],
      table_notes: "无"
    }
  }
];

export const mutMapTarget_data = [
  {
    title: "分析要求",
    content: ""
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "圈图从外到内依次为：Ⅰ：染色体； Ⅱ：SNP_index分布（绿色：默认95%置信线）；",
      table_notes: [
        "Chr：染色体编号",
        "Start：起始碱基在染色体上的位置；",
        "End：终止碱基在染色体上的位置；",
        "Length（bp）：区间长度；"
      ]
    }
  }
];

export const mutMapTargetGo_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为GO Term，横坐标为GO Term富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到GO Term的基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "GO.ID：GO编号；",
        "Catergory：GO Term所处的分类；",
        "Term：GO条目；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该GO条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该条目的基因ID；"
      ]
    }
  }
];

export const mutMapTargetKegg_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号",
        "Pathway：Pathway描述；",
        "level1/level2：Pathway在level1或level2水平的分类；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该Pathway条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该patuway的基因ID；",
        "URL：Pathway通路图的链接；"
      ]
    }
  }
];

export const customCandidateArea_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "Chr：染色体编号；",
        "Start：起始碱基在染色体上的位置；",
        "End：终止碱基在染色体上的位置；",
        "Length（bp）：区间长度；"
      ]
    }
  }
];

export const customCandidateGo_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为GO Term，横坐标为GO Term富集的-log10（p-value）。",
        "因子图：横坐标为rich factor（候选区域注释到GO Term的基因个数/注释到该GO Term的总基因数），纵坐标为GO Term，图中点的大小表示相应term中注释到的基因数目，颜色的深浅表示显著性水平高低。"
      ],
      table_notes: [
        "GO.ID：GO编号；",
        "Catergory：GO Term所处的分类；",
        "Term：GO条目；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该GO条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该条目的基因ID；"
      ]
    }
  }
];

export const customCandidateKegg_data = [
  {
    title: "分析要求",
    content: "选择的候选区域结果，所选择的基因数目大于0"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "柱状图：纵坐标为Pathway，横坐标为Pathway富集的-log10（p-value）；",
        "因子图：横坐标为rich factor（候选区域注释到Pathway的基因个数/注释到该Pathway的总基因数），纵坐标为Pathway，图中点的大小表示相应Pathway中注释到的基因数目，颜色的深浅表示显著性水平高低；"
      ],
      table_notes: [
        "PathwayID：KEGG Pathway编号",
        "Pathway：Pathway描述；",
        "level1/level2：Pathway在level1或level2水平的分类；",
        "Target：候选区域内富集到该GO条目的基因数；",
        "Total：富集到该Pathway条目的总基因数；",
        "Pvalue：富集显著性P值；",
        "adjustPvalue：P值校正值；",
        "Gene：候选区域富集到该patuway的基因ID；",
        "URL：Pathway通路图的链接；"
      ]
    }
  }
];

export const targetSitePrimer_data = [
  {
    title: "分析要求",
    content: ""
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: [
        "ID：位点ID；",
        "FORWARD PRIMER1/2/3(5'-3'):三对引物分别对应的前引物序列；",
        "Tm(C)：退火温度；",
        "Size：产物大小；",
        "REVERSE PRIMER1/2/3(5'-3'):三对引物分别对应的后引物序列；",
        "PRODUCT1/2/3 size(bp):3对引物分别对应的扩增产物大小（默认每个位点会根据引物设计软件输出3对引物，各自的产物分别对应PRODUCT1/2/3）；",
        "Start(bp):扩增产物的起始物理位置（bp）；",
        "End(bp):扩增产物的终止物理位置（bp）；"
      ]
    }
  }
];

export const targetSequence_data = [
  {
    title: "分析要求",
    content: ""
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes:
        "ChrID_Start_End：对应自定义输入的染色体编号、输入的起止物理位置。"
    }
  }
];
