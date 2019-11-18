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
  dataReorganization,
  pagingMethod,
  searchMethod
} from "../../../utils/tableMethods";
import {
  pcoaAnalysisBray,
  pcoaAnalysisJaccard,
  pcoaAnalysisUnweighted,
  pcoaAnalysisWeighted
} from "../data";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Option } = Select;

class PcoaAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      pageSize: 10,
      total: 0,
      analysisMethod: "Jaccard",
      downloadOptions: ["CSV", "TXT", "XLS"],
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
      graphicStyle: "common",
      graphicStyleOptions: [
        {
          name: "common",
          value: "common"
        },
        {
          name: "ellipse",
          value: "ellipse"
        },
        {
          name: "hull",
          value: "hull"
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
              "图中每个点代表一个样本，不同颜色的点指示不同的样本(组)。坐标轴括号中的百分比代表了对应的坐标轴所能解释的样本差异数据(距离矩阵)的比例。为了作图美观，默认设置两个坐标轴的物理单位长度比值为1(与其解释度比值不同)，此时建议做投影分析(不能直接看距离)，即两点在坐标轴上的投影距离越近，表明这两个样本在相应维度中的群落组成越相似。有的图中，我们提供了椭圆形虚线圈，其为95%置信椭圆(即该样本组100个样本中会有95个落在其中)。",
            table_notes: "无"
          }
        }
      ],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      reSet: false,
      isImage: true
    };
  }

  componentDidMount() {
    this.changeData(this.state.analysisMethod);
  }

  //切换数据源的方法
  changeData = value => {
    let originalResponse;
    if (value === "Jaccard") {
      originalResponse = dataReorganization(pcoaAnalysisJaccard);
    } else if (value === "Bray-Curtis") {
      originalResponse = dataReorganization(pcoaAnalysisBray);
    } else if (value === "unweighted UniFrac") {
      originalResponse = dataReorganization(pcoaAnalysisUnweighted);
    } else {
      originalResponse = dataReorganization(pcoaAnalysisWeighted);
    }
    this.setState({
      columns: originalResponse.columns,
      searchOriginalData: originalResponse.data,
      originalData: originalResponse.data,
      columns_backend: originalResponse.columns,
      plainOptions: originalResponse.plainOptions,
      total: originalResponse.data.length
    });
    this.getData(originalResponse.data, 1, 10);
  };

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.getData(arr, 1, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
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

  downloadImage = value => {};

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

  submitClick = () => {
    this.changeData(this.state.analysisMethod);
    this.setState(
      {
        reSet: true
      },
      () => {
        this.setState({
          reSet: false
        });
      }
    );
  };

  render() {
    const {
      analysisMethodOptions,
      graphicStyleOptions,
      collapseData,
      analysisMethod,
      graphicStyle,
      total,
      current,
      pageSize,
      plainOptions,
      dataSource,
      columns,
      reSet,
      isImage,
      downloadOptions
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
                    {isImage ? (
                      <div className="image">
                        <img src={require("../chartImages/u176.png")} alt="" />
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
                    reSet={reSet}
                    downloadOptions={downloadOptions}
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
                      <span className="form-content-label">图形样式</span>
                      <Select
                        defaultValue={graphicStyle}
                        onChange={value =>
                          this.selectChange("graphicStyle", value)
                        }
                      >
                        {graphicStyleOptions.map(item => {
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
export default PcoaAnalysis;
