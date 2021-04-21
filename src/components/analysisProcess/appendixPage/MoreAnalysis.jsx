import React from "react";
import { Table, message } from "antd";
import { storageFn } from "../../../utils/utils";
import { history } from "../../../App";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}

const columns4 = [
  {
    title: "插件名",
    dataIndex: "name",
    width: "200px"
  },
  {
    title: "主要功能",
    dataIndex: "methods"
  },
  {
    title: "网站地址",
    dataIndex: "contents",
    render: (value, row, index) => {
      return (
        <a target="_blank" rel="noopener noreferrer" href={value}>
          {value}
        </a>
      );
    }
  }
];

const dataSource4 = [
  {
    key: "1",
    name: "Deblur",
    methods: "序列去噪、功能上与dada2插件接近",
    contents: "https://github.com/biocore/deblur"
  },
  {
    key: "2",
    name: "fragment-insertion",
    methods: "基于参考的建树，可实现不同扩增区域样本的beta多样性分析。",
    contents: "https://github.com/QIIME2/q2-fragment-insertion-Curtis"
  },
  {
    key: "3",
    name: "gneiss",
    methods: "一种基于blance trees的差异物种分析方法",
    contents: "https://biocore.github.io/gneiss/"
  },
  {
    key: "4",
    name: "composition",
    methods: "可调用ANCOM进行差异物种分析",
    contents: "	https://github.com/QIIME2/q2-composition"
  },
  {
    key: "5",
    name: "longitudinal",
    methods: "时间序列分析模块",
    contents: "https://docs.QIIME2.org/2019.7/plugins/available/longitudinal/"
  },
  {
    key: "6",
    name: "quality-control",
    methods: "使用mock数据进行评估技术的准确度",
    contents:
      "https://docs.QIIME2.org/2019.7/plugins/available/quality-control/"
  },
  {
    key: "7",
    name: "ITSxpress",
    methods: "裁剪ITS序列保守区以提高注释准确度",
    contents:
      "https://forum.QIIME2.org/t/q2-itsxpress-a-tutorial-on-a-qiime-2-plugin-to-trim-its-sequences/5780"
  },
  {
    key: "8",
    name: "q2-ghost-tree",
    methods: "高可变区建树插件",
    contents: "https://github.com/JTFouquier/q2-ghost-tree"
  }
];

const MoreAnalysis = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body" style={{ paddingTop: "20px" }}>
          <div className="top-title">更多分析的可能性</div>
          <div className="content-body-details">
            {/* <div className="article-container-title">Alpha多样性指数简介</div> */}
            <p className="article-container">
              在QIIME2中，每一个特定的功能都是由一个插件完成的，而QIIME2的本体其实是将这些插件的输入与输出统一为QZA和QZV的文件格式，进而可以衔接起来。QIIME2的脚本命令一般由四部分组成，即qiime
              + 插件名 + 功能名 + 参数。
            </p>
            <p className="article-container">
              比如本报告分析流程中提及的dada2，phylogeny，core-diversity等等，其实就是QIIME2的插件。一些插件是实现完整分析流程所必须的，而另一些则可以满足更多更个性化的分析需求。
            </p>
            <p className="article-container">
              这里我们对除本分析流程已使用的插件之外的其他插件做一个简要介绍：
            </p>

            <div className="article-container">
              <Table
                columns={columns4}
                dataSource={dataSource4}
                pagination={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MoreAnalysis;
