import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  pagingMethod,
  searchMethod
} from "../../../utils/tableMethods";
import { differenceAnalysisData } from "../data";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class DifferenceAnalysis extends Component {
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
      checkMethod: "permanova",
      checkMethodOptions: [
        {
          name: "permanova",
          value: "permanova"
        },
        {
          name: "anosim",
          value: "anosim"
        },
        {
          name: "permdisp",
          value: "permdisp"
        }
      ],
      sampleSelection: "A",
      sampleSelectionOptions: [
        {
          name: "A",
          value: "A"
        },
        {
          name: "B",
          value: "B"
        },
        {
          name: "C",
          value: "C"
        },
        {
          name: "D",
          value: "D"
        }
      ],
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
              "该网页分三部分，第一部分“Overview”显示了当前分析使用的方法，相关参数，以及总体显著性(p-value)；第二部分“Group significance plots”展示了所有可能的分组间样本距离的箱线图，图片名及x轴标签标识了计算距离的样本组对；第三部分则展示了每对组间比较的显著性(p-value)。图中的箱形图，其边框代表上下四分位数间距(Interquartile range，IQR)，横线代表中位值，上下触须分别代表上下四分位以外的1.5倍IQR范围，圆点表示超过范围的潜在异常值。",
            table_notes: "无"
          }
        }
      ],
      plainOptions: [
        "Group 1",
        "Group 2",
        "Sample size",
        "Permutations",
        "R",
        "p-value",
        "q-value"
      ],
      columns: [
        {
          title: "Group 1",
          dataIndex: "Group1",
          align: "center"
        },
        {
          title: "Group 2",
          dataIndex: "Group2",
          align: "center"
        },
        {
          title: "Sample size",
          dataIndex: "Sample_size",
          align: "center"
        },
        {
          title: "Permutations",
          dataIndex: "Permutations",
          align: "center"
        },
        {
          title: "R",
          dataIndex: "R",
          align: "center"
        },
        {
          title: "p-value",
          dataIndex: "p_value",
          align: "center"
        },
        {
          title: "q-value",
          dataIndex: "q_value",
          align: "center"
        }
      ],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchOriginalData: [],
      searchValue: "",
      isImage: true
    };
  }

  componentDidMount() {
    this.getData(
      differenceAnalysisData,
      this.state.current,
      this.state.pageSize
    );
    this.setState({
      columns_backend: this.state.columns,
      originalData: differenceAnalysisData,
      total: differenceAnalysisData.length,
      searchOriginalData: differenceAnalysisData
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

  downloadClick = value => {};

  downloadImage = value => {};

  submitClick = () => {};

  render() {
    const {
      analysisMethodOptions,
      checkMethodOptions,
      sampleSelectionOptions,
      collapseData,
      analysisMethod,
      checkMethod,
      sampleSelection,
      total,
      current,
      pageSize,
      columns,
      plainOptions,
      dataSource,
      isImage
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="组间差异显著性分析"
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
                    {isImage ? (
                      <div className="image">
                        <img src={require("../chartImages/u3557.png")} alt="" />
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
                    <div className="element-detail">
                      <span className="form-content-label">检验方法</span>
                      <Select
                        defaultValue={checkMethod}
                        onChange={value =>
                          this.selectChange("checkMethod", value)
                        }
                      >
                        {checkMethodOptions.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">样本选择</span>
                      <Select
                        defaultValue={sampleSelection}
                        onChange={value =>
                          this.selectChange("sampleSelection", value)
                        }
                      >
                        {sampleSelectionOptions.map(item => {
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
export default DifferenceAnalysis;
