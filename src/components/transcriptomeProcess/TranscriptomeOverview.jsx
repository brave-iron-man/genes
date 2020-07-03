import React, { Component } from "react";
import { Tabs } from "antd";
import TranscriptomeHeaderComponent from "../common/analysisCommon/TranscriptomeHeaderComponent";
const { TabPane } = Tabs;
class TranscriptomeOverview extends Component {
  render() {
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent firstTitle="项目概况" />
        <div className="analysis-content tabs-modify">
          {/* <Tabs defaultActiveKey="1" onChange={this.callback}>
            <TabPane tab="项目信息" key="1">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="样本信息" key="2">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="分析参数" key="3">
              <div className="project-overview other-table-container"></div>
            </TabPane>
            <TabPane tab="参考基因组" key="4">
              <div className="project-overview other-table-container"></div>
            </TabPane>
          </Tabs> */}
        </div>
      </div>
    );
  }
}

export default TranscriptomeOverview;
