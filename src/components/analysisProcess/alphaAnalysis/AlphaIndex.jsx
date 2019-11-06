import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class AlphaIndex extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 100,
      collapseData: [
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
      ]
    };
  }

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
  };

  render() {
    const { collapseData, current, pageSize, total } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="Alpha多样性指数"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <Icon type="picture" />
                    结果统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">
                  <DownloadComponent />
                  <div className="image-container">
                    <img src={require("../chartImages/u2399.jpg")} alt="" />
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <Icon type="table" />
                    结果统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent />
                  <TableComponent
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    onTableChange={this.onTableChange}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">指数表</span>
                      <Select defaultValue="table1">
                        <Option value="table1">table1</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">分组方案</span>
                      <Select defaultValue="GROUP">
                        <Option value="GROUP">GROUP</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">指数类型</span>
                      <Select defaultValue="Sobs">
                        <Option value="Sobs">Sobs</Option>
                      </Select>
                    </div>
                  </div>
                  <div className="button-container">
                    <div className="form-content-button">运行</div>
                  </div> */}
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="图表设置"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Z轴设置"
                      key="4"
                      style={customPanelStyle}
                    ></Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default AlphaIndex;
