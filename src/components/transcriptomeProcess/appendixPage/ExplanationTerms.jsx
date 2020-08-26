import React from "react";

const ExplanationTerms = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">名词解释</div>
          <div className="content-body-details">
            <div className="article-container-title"></div>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>模糊碱基/ N：</span>
              测序中不能确定的碱基，以N表示。一条序列中 N
              越多说明该序列质量越低，一般该种序列需要剔除掉。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>接头/ Adapter：</span>
              接头是测序时在序列两端分别加上的一段人工序列，接头上含有与测序引物互补结合的序列，通过和测序引物结合来对目的片段进行测序。当加上接头后的序列片段比实际测序读长短时，
              3’端会测到接头序列，接头序列在分析之前需要去除掉。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>Read count：</span>
              比对到一个基因上的 Reads 数目。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>转录本 / Transcript：</span>
              是由一条基因通过转录形成的一种或多种可供编码蛋白质的成熟的mRNA。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>Read / Reads：</span>
              测序中每一条序列称为一个 Read
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>Raw Data / Raw Reads：</span>
              去除接头和低质量 Reads 后的数据，后续分析均基于Clean Data。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>
                Clean Data / Clean Reads：
              </span>
              比对到一个基因上的 Reads 数目。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>K-mer：</span>
              K-mer 指一条 Read 被连续切割，逐个碱基划动得到的一序列长度为 K
              的核苷酸序列。K-mer
              频次统计信息用以揭示生物序列中各种子序列的分布规律，是衡量序列相似性的重要工具。
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>
                ф（exon inclusion level）：
              </span>
              表示包含可变剪切事件区域的转录本在包含和跳过可变剪切事件区域的转录本中的百分比
            </p>
            <p className="article-container" style={{ textIndent: "0em" }}>
              <span style={{ fontWeight: "800" }}>嵌合体: </span>
              因接头浓度、PCR 引物浓度或生物学原因，导致原始序列两个 RoI
              之间的接头或引物缺失所形成的嵌合序列。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ExplanationTerms;
