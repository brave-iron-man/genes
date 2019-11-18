import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod
} from "../../../utils/tableMethods";
import { adonisAnalysisData } from "../data";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class AdonisAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 0,
      analysisMethod: "Jaccard",
      analysisMethodOptions: [
        {
          name: "Jaccard",
          value: "Jaccard"
        },
        {
          name: "Bray-Curtis",
          value: "Bray-Curtis"
        },
        {
          name: "unweighted UniFrac",
          value: "unweighted UniFrac"
        },
        {
          name: "weighted UniFrac",
          value: "weighted UniFrac"
        }
      ],
      collapseData: [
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
      ],
      plainOptions: [
        "Df",
        "SumsOfSqs",
        "MeanSqs",
        "F.Model",
        "R2",
        "Pr(>F)",
        "#"
      ],
      columns: [
        {
          title: "Df",
          dataIndex: "Df",
          align: "center"
        },
        {
          title: "SumsOfSqs",
          dataIndex: "SumsOfSqs",
          align: "center"
        },
        {
          title: "MeanSqs",
          dataIndex: "MeanSqs",
          align: "center"
        },
        {
          title: "F.Model",
          dataIndex: "F_Model",
          align: "center"
        },
        {
          title: "R2",
          dataIndex: "R2",
          align: "center"
        },
        {
          title: "Pr(>F)",
          dataIndex: "Pr",
          align: "center"
        },
        {
          title: "#",
          dataIndex: "L",
          align: "center"
        }
      ],
      dcolumns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: "",
      isImage: false
    };
  }

  componentDidMount() {
    this.getData(adonisAnalysisData, this.state.current, this.state.pageSize);
    this.setState({
      columns_backend: this.state.columns,
      originalData: adonisAnalysisData,
      total: adonisAnalysisData.length,
      searchOriginalData: adonisAnalysisData
    });
  }

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.getData(arr, 1, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  selectChange = value => {
    this.setState({
      analysisMethod: value
    });
  };

  onTableChange = (current, pageSize) => {
    this.setState({
      current: current,
      pageSize: pageSize
    });
    this.getData(this.state.searchOriginalData, current, pageSize);
  };

  getData = (data, current, pageSize) => {
    let response = pagingMethod(data, current, pageSize);
    this.setState({
      dataSource: response.dataSource,
      total: data.length,
      current: response.current,
      pageSize: response.pageSize
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  downloadImage = value => {};

  downloadClick = value => {};

  submitClick = () => {};

  render() {
    const {
      analysisMethodOptions,
      collapseData,
      analysisMethod,
      current,
      pageSize,
      total,
      plainOptions,
      dataSource,
      columns,
      isImage
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="Adonis差异分析"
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
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <img src="" alt="" />
                      </div>
                    ) : (
                      <div>
                        <img
                          className="no-image"
                          src={require("../../../image/no_image.png")}
                        />
                        <div className="bottom-text">暂无图片</div>
                      </div>
                    )}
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
                    searchChange={this.searchChange}
                  />
                  <TableComponent
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    onTableChange={this.onTableChange}
                    dataSource={dataSource}
                    columns={columns}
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
                        onChange={this.selectChange}
                      >
                        {analysisMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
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
export default AdonisAnalysis;
