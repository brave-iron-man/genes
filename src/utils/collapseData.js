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
        "2. vsearch: 表中第一列为样本的ID；第二列为原始数据中能同时匹配到正向和反向引物的序列量；第三列为拼接后的序列量；第四列为去除低质量序列后的数据量；第五列为聚类后去除嵌合体后序列量，即为高质量序列量；第六列为去除singleton后的序列量。"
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
    content: "绘制箱线图需要分组数大于等2，且各分组的样本数大于等于2。"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "每个panel对应一种alpha多样性指数,在其顶端灰色区域标识。每个panel中，横坐标为分组标签，纵坐标为相应alpha多样性指数的值。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值值(1.5倍的IQR范围之内的极值)；在上下边缘的外部的点，表示异常值。多样性指数标签下的数字为Kruskal-Wallis检验的P值。当分组数小于等于4组时，默认绘制dunn’s test事后检验的显著性标记。",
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
        "1. 柱坐标样本得分表：第一列表示样本名，第二列表示这些样本所属的分组，之后三列表示这些样本在第一、二和三主坐标上的得分。",
        "2. 矩阵矩阵表：行列分别表示样本名，其间单元格中的数值为相应两个样本之间距离（距离矩阵的类型依据距离算法参数的选择而定）。"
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
        "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。由于NMDS采用等级排序，因此可近似认为两点之间的距离越近(远)，表明两个样本中微生物群落的差异越小(大)。我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
      table_notes: [
        "1. 柱坐标样本得分表：第一列表示样本名，第二列表示这些样本所属的分组，之后二或三列表示这些样本在NMDS的第一、二和/或第三维度上的得分。",
        "2. 矩阵矩阵表：行列分别表示样本名，其间单元格中的数值为相应两个样本之间距离（距离矩阵的类型依据距离算法参数的选择而定）。"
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
        "选择不同的分组，显示的图片分别展示该分组内样本间距离的分布箱线图以及该分组样本于其余各分组的样本间距离的箱线图。箱线图中，各符号含义如下：箱的上下端线，上下四分位数(Interquartile range，IQR)；中位线，中位数；上下边缘，最大值和最小值(1.5倍的IQR范围之内的极值)；在上下边缘的外部的点，表示异常值。",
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
        "1. PCA图：每个点代表一个样本，不同颜色的点指示不同分组。此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。我们提供了三种样本排序图展示方式，其中带椭圆形虚线圈的为95%置信椭圆(即若该分组含有100个样本，则会有95个落在该椭圆内)。",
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
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation:
        "以上两图分别采用ASV/OTU在分组A或B出现频次大于等于0.5(默认值)作为条件，对metagenomeSeq分析结果进行过滤。图中，横坐标为ASV/OTU按照其英文分类学信息名称(从门到种的信息)的排序；纵坐标为-log10(adj-Pvalue)值，差异越显著，Y轴位置越高。坐标系内每个圆点或圈代表1个ASV/OTU，大小代表其相对丰度(以log2(CPM/n)为单位；CPM: copy per million；n：sample number)，虚线分隔了显著差异(以上)与不显著的ASV/OTU，显著差异的点用彩色圆点或圆环标志，不显著的用灰色圆环表示，该分组内显著上调的用彩色实心圆点显示。图中，圆点的颜色标识其门水平名称并标注于图底部(显著上调的点数前10的门)；对显著上调的点数排在前15的目(默认值)，添加灰度背景，且该目的名称标注于图顶部。通过上图，我们可以找出各分组显著上调的ASV/OTU,以及上调较多的门和目。",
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
    content: "分组≥2，且每组样本数≥3"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: [
        "1. OPLS-DA图：每个点代表一个样本，不同颜色的点指示不同分组。此时建议做投影分析，即两点在坐标轴上的投影距离越近，表明这两个样本间的物种丰度组成在相应维度中越相似。然而，对OPLS-DA分析的样本排序图，我们建议主要关注样本组间的分离度，分离度越高则表明分类效果越好，即物种载荷图中找到的标志物种越有效。我们提供了三种样本排序图展示方式，其中带椭圆形虚线圈的为95%置信椭圆(即若该分组含有100个样本，则会有95个落在该椭圆内)。",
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
    content: "无"
  },
  {
    title: "分析要求",
    content: "无"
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
    content: "无"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];

export const metabolicPathway_data = [
  {
    title: "功能简介",
    content:
      "KEGG数据库的核心为生物代谢通路分析数据库(KEGG Pathway Database，http://www.genome.jp/kegg/pathway.html)，其中将代谢通路归为6大类，包括代谢(Metabolism)、遗传信息处理(Genetic Information Processing)、环境信息处理(Environmental Information Processing)、细胞进程(Cellular Processes)、生物体系统(Organismal Systems)和人类疾病(Human Diseases)，每一类代谢通路又被进一步划分为多个等级。目前，第二等级一共包括45种代谢通路子功能，第三等级即对应代谢通路图，而第四等级则对应代谢通路上各个KO (KEGG orthologous groups，KEGG直系同源基因簇)的具体注释信息。MetaCyc是生命科学领域内已通过实验数据阐明的最大的代谢参考数据库。目前，它包含了来自3009种不同生物体的2722个途径。MetaCyc包含了参与初级和次级代谢的各种通路以及相关代谢物，生物化学反应，酶和基因等信息，旨在通过存储具有代表性的实验验证的代谢通路，来对所有生命的代谢过程进行分类。COG数据库（http://www.ncbi.nlm.nih.gov/COG/）最早创建于1997年，一直是功能注释的主流工具。COG依赖完整的微生物基因组，从而可以可靠地分类大多数直系同源基因和旁系同源基因，直系同源基因簇通常具有相同的功能。目前COG数据库由4631个直系同源基因簇（COG）组成，分为26个功能类别。"
  },
  {
    title: "分析要求",
    content: "无"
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
    title: "功能简介",
    content:
      "在获得代谢通路的丰度数据后，我们可以尝试找出组间具有显著差异代谢通路。这里我们使用metagenomeSeq的方法。"
  },
  {
    title: "分析要求",
    content: "每组样本数≥3"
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
    title: "功能简介",
    content: "无"
  },
  {
    title: "分析要求",
    content: "无"
  },
  {
    title: "图表注解",
    content: {
      graphic_annotation: "无",
      table_notes: "无"
    }
  }
];
