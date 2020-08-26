import React from "react";
import { Table } from "antd";
const columns = [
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
const data = [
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
const SoftwareIntroduction = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">所用软件介绍</div>
          <div className="content-body-details">
            <div className="article-container-title"></div>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                bordered
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SoftwareIntroduction;
