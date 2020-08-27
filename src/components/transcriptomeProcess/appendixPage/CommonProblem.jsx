import React from "react";

const CommonProblem = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">常见问题</div>
          <div className="content-body-details">
            <div className="article-container-title"></div>
            <p className="article-container">
              <a>问：结果文件中 static 和 images 文件夹是干什么的？</a>
            </p>
            <p className="article-container">
              答：static
              文件夹下是网页格式所需的静态文件，不包含结果相关内容，static
              下的文件请不要改动，否则将会影响网页报告的内容展示。在 images
              文件夹下有所有图片的 png 格式，其所属分析内容及对应 pdf
              在每一章节下的“结果文件”中均写明了，如果修改或移动 images
              文件夹及里面的内容同样也会影响网页报告的内容展示。
            </p>
            <p className="article-container">
              <a>
                问：当 PCA
                分析、样本相关性检验和聚类分析热图的聚类结果不同时哪个更可靠？
              </a>
            </p>
            <p className="article-container">
              答：PCA
              分析和样本相关性检验均基于样品所有基因的表达量，而聚类热图是基于差异基因的表达量对样品和基因双向聚类，两者针对的问题不同。而如果
              PCA 和样品相关性检验的聚类结果不一致，则以 PCA 聚类结果为准，因为
              PCA
              分析中会保留对样品贡献大的基因的信息，而样品相关性检验则对所有基因作相同的处理，PCA
              聚类结果更精确。
            </p>
            <p className="article-container">
              <a>
                问：为什么派森诺在差异分析时使用 p value 而不使用 校正后的 p
                value 来筛选？
              </a>
            </p>
            <p className="article-container">
              答：因为 DESeq2 的 p value 计算方法已经非常严格了，使用 p value
              足以作为筛选标准，如果使用校正后的 p value
              来筛选可能筛选出较少的差异基因 / LncRNA /
              CircRNA，甚至没有。如果筛选出的差异基因 / LncRNA / CircRNA
              数目较多，可以通过调整 p value 来减少筛选出的差异基因的数目。
            </p>
            <p className="article-container">
              <a>
                问：能否修改筛选条件以获得不同数目的差异基因 / LncRNA /
                CircRNA？
              </a>
            </p>
            <p className="article-container">
              答：可以，差异表达是一个相对的概念，可通过修改筛选条件获取期望的差异基因
              / LncRNA / CircRNA 数目，不过一般推荐使用 pvalue &lt; 0.05 和
              |log2FoldChange|&gt;1。
            </p>
            <p className="article-container">
              <a>问：能否只使用部分基因 / LncRNA / CircRNA 做差异分析？</a>
            </p>
            <p className="article-container">
              答：不能，差异分析是基于所有基因 / LncRNA / CircRNA
              作为背景做的，如果使用部分基因 / LncRNA / CircRNA
              做差异分析，则会丢失整体的信息，如测序深度、reads
              分布特征等，从而产生偏差。
            </p>
            <p className="article-container">
              <a>
                问：为什么有的基因 / LncRNA / CircRNA
                在两个样本中表达量差别很大，却不属于显著差异的基因 / LncRNA /
                CircRNA ？
              </a>
            </p>
            <p className="article-container">
              答：因为显著差异是一个基于统计学的概念，不能直观地通过表达量的大小来判断基因
              / LncRNA / CircRNA
              是否显著差异，而需要在整体的基础上进行计算后判断。
            </p>
            <p className="article-container">
              <a>
                问：聚类分析热图能否调整基因 / LncRNA / CircRNA 或样品的顺序？
              </a>
            </p>
            <p className="article-container">
              答：不能，聚类分析热图是根据表达量自动聚类形成的，相似的基因 /
              LncRNA / CircRNA 或样品会被聚在一起，其结果代表了样品或基因 /
              LncRNA / CircRNA 间的距离。
            </p>
            <p className="article-container">
              <a>问：GO 功能富集和 GO 功能分类有何区别？</a>
            </p>
            <p className="article-container">
              答：GO 功能分类是将基因注释到相应功能的 GO 分类下，而 GO
              功能富集分析则是将功能相似的基因集通过统计学检验算法富集到一起，从而方便研究具有某一类功能的基因。
            </p>
            <p className="article-container">
              <a>
                问：为什么派森诺在差异基因 KEGG
                富集分析结果中只提供代谢通路图的链接而不直接提供代谢通路图？
              </a>
            </p>
            <p className="article-container">
              答：第一，图片格式所占空间会很大；第二，在链接到的 KEGG
              网页上会提供更丰富的内容，鼠标悬停在节点上会出现该节点的编号等信息，点击节点将会跳转到节点的详细信息，还可通过选择物种查看相应物种特有的代谢通路，如果想保存代谢通路图，则可用鼠标右键点击图片保存。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CommonProblem;
