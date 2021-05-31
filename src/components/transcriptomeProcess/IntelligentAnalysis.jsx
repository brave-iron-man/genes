import React, { Component } from "react";
import { Tabs, message, Table, Icon, Tree } from "antd";
import {
  SelectOwnComponent,
  InputAddonComponent
} from "./../common/analysisCommon/FormComponent";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
import "./../../style/intelligentAnalysis";
const { TabPane } = Tabs;
const { TreeNode } = Tree;

const treeData = [
  {
    title: "表达量分析",
    key: "0-0",
    children: [
      {
        title: "表达量分析",
        key: "0-0-0"
      },
      {
        title: "相关性分析",
        key: "0-0-1"
      },
      {
        title: "PCA分析",
        key: "0-0-2"
      }
    ]
  },
  {
    title: "差异分析",
    key: "0-1",
    children: [
      {
        title: "差异分析",
        key: "0-1-0",
        disabled: true
      },
      {
        title: "差异表达分析",
        key: "0-1-1",
        disabled: true
      },
      { title: "差异表达结果统计", key: "0-1-2" },
      { title: "火山图", key: "0-1-3" },
      { title: "聚类分析", key: "0-1-4" },
      { title: "差异基因韦恩图", key: "0-1-5" },
      { title: "基因组圈图", key: "0-1-6" },
      { title: "蛋白网络互作分析", key: "0-1-7" },
      { title: "差异表达转录因子分布", key: "0-1-8" }
    ]
  },
  {
    title: "富集分析",
    key: "0-2",
    children: [
      { title: "GO富集分析", key: "0-2-0" },
      { title: "KEGG富集分析", key: "0-2-1" }
    ]
  }
];
export default class IntelligentAnalysis extends Component {
  state = {
    expandedKeys: ["0-0", "0-1", "0-2"],
    checkedKeys: ["0-1-0", "0-1-1"]
  };

  onCheck = checkedKeys => {
    console.log("onCheck", checkedKeys);
    this.setState({ checkedKeys });
  };

  renderTreeNodes = data =>
    data.map(item => {
      if (item.children) {
        return (
          <TreeNode title={item.title} key={item.key} dataRef={item}>
            {this.renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
      return <TreeNode key={item.key} {...item} />;
    });
  render() {
    const { expandedKeys, checkedKeys } = this.state;
    return (
      <div className="intelligent-analysis-page">
        <TranscriptomeHeaderComponent firstTitle="一键分析" />
        <div className="ia-page-content">
          <Tabs defaultActiveKey="1" className="iap-content-tab">
            <TabPane
              tab={
                <span>
                  <Icon type="apple" />
                  Tab 1
                </span>
              }
              key="1"
              className="iapc-tab-submit"
            >
              <ul className="iapct-submit-ul">
                <li className="iapcts-ul-li1">
                  <div className="iapctsu-li1-title">分析内容</div>
                  <Tree
                    checkable
                    defaultExpandedKeys={expandedKeys}
                    onCheck={this.onCheck}
                    checkedKeys={checkedKeys}
                  >
                    {this.renderTreeNodes(treeData)}
                  </Tree>
                </li>
                <li className="iapcts-ul-li2">
                  <div className="iapctsu-li2-title">样品分组</div>
                </li>
                <li className="iapcts-ul-li3">
                  <div className="iapctsu-li3-title">分析参数</div>
                  <SelectOwnComponent
                    labelName="分析方法"
                    selectArr={["DESeq", "DESeq2", "edgeR"]}
                    selectStyle={{ width: 242, marginLeft: 54 }}
                    selectBoxStyle={{ marginTop: 21 }}
                  />
                  <SelectOwnComponent
                    labelName="显著性检验"
                    selectArr={["pvalue", "padjust"]}
                    selectBoxStyle={{ marginTop: 20, marginBottom: 20 }}
                    selectStyle={{ width: 242, marginLeft: 40 }}
                  />
                  <InputAddonComponent
                    labelName="显著性水平"
                    placeholder="[0, 1] 最多三位小数"
                    inputAddonStyle={{ marginTop: 20 }}
                    inputStyle={{ width: 242, marginLeft: 40 }}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    placeholder="范围上下限制1-100"
                    inputAddonStyle={{ marginTop: 20 }}
                    inputStyle={{ width: 242, marginLeft: 54 }}
                  />
                </li>
              </ul>
            </TabPane>
            <TabPane
              tab={
                <span>
                  <Icon type="android" />
                  Tab 2
                </span>
              }
              key="2"
              className="iapc-tab-view"
            >
              Tab 2
            </TabPane>
          </Tabs>
        </div>
      </div>
    );
  }
}
