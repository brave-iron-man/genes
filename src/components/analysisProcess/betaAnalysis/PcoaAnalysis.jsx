import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import { checkBoxChangeMethod } from "../../../utils/tableMethods";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class PcoaAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 100,
      analysisMethod: "Jaccard",
      graphicStyle: "common",
      collapseData: [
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
      ],
      plainOptions: [
        "columns1",
        "columns2",
        "columns3",
        "columns4",
        "columns5"
      ],
      columns: [
        {
          title: "columns1",
          dataIndex: "columns1",
          align: "center"
        },
        {
          title: "columns2",
          dataIndex: "columns2",
          align: "center"
        },
        {
          title: "columns3",
          dataIndex: "columns3",
          align: "center"
        },
        {
          title: "columns4",
          dataIndex: "columns4",
          align: "center"
        },
        {
          title: "columns5",
          dataIndex: "columns5",
          align: "center"
        }
      ],
      dataSource: [],
      columns_backend: []
    };
  }

  componentDidMount() {
    this.setState({
      columns_backend: this.state.columns
    });
  }

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
  };

  downloadImage = value => {};

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState({
      columns: new_columns
    });
  };

  downloadClick = value => {};

  submitClick = () => {};

  render() {
    const {
      collapseData,
      analysisMethod,
      graphicStyle,
      total,
      current,
      pageSize,
      plainOptions,
      dataSource,
      columns
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="距离矩阵与PCoA分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    结果统计图
                  </span>
                }
                key="1"
              >
                <div className="project-overview">
                  <DownloadComponent downloadImage={this.downloadImage} />
                  <div className="image-container">
                    <img src={require("../chartImages/u176.png")} alt="" />
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    结果统计表
                  </span>
                }
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    downloadClick={this.downloadClick}
                  />
                  <TableComponent
                    current={current}
                    pageSize={pageSize}
                    total={total}
                    onTableChange={this.onTableChange}
                    columns={columns}
                    dataSource={dataSource}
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
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">分析方法</span>
                      <Select
                        defaultValue={analysisMethod}
                        onChange={value =>
                          this.selectChange("analysisMethod", value)
                        }
                      >
                        <Option value="Jaccard">Jaccard</Option>
                        <Option value="Bray-Curtis">Bray-Curtis</Option>
                        <Option value="unweighted UniFrac">
                          unweighted UniFrac
                        </Option>
                        <Option value="weighted UniFrac">
                          weighted UniFrac
                        </Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">图形样式</span>
                      <Select
                        defaultValue={graphicStyle}
                        onChange={value =>
                          this.selectChange("graphicStyle", value)
                        }
                      >
                        <Option value="common">common</Option>
                        <Option value="ellipse">ellipse</Option>
                        <Option value="hull">hull</Option>
                      </Select>
                    </div>
                  </div>
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  </div>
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
export default PcoaAnalysis;
