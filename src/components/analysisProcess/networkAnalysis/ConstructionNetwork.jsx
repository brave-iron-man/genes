import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Input } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectAnalysisComponent,
  SelectComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { removeColPickMethod } from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { constructionNetwork_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";

import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];

const long_chapter = "6_network/6.2_network_plot";
const chapter = "network_plot";

class ConstructionNetwork extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,

      chartSet: {
        node_col: "AAAS", //NPG
        edge_col: "BrBG",
        anno_col: "module",
        top_mod: "10",
        level: "phylum",
        top_tax: "10"
      },
      themeSet: {
        m_title_text: "Network Plot",
        m_title_family: "Arial",
        m_title_size: "12",
        m_title_col: "#000000"
      },
      legendSet: {
        l_title_text: "",
        l_title_family: "Arial",
        l_title_size: "12",
        l_title_col: "#000000",
        l_label_family: "Arial",
        l_label_size: "12",
        l_label_col: "#000000"
      },

      base_record: "origin",
      recordArr: [],
      activeKey: "1",
      newPlan: true,
      chartData: [],
      recordValue: "origin",

      topn: ""
    };
  }

  componentDidMount() {
    handleFetchPostJson("imdiv/con_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const recordArr = this.state.recordArr;
        const record = [...res.data.record];
        record.forEach(item => {
          recordArr.push(item.record);
        });
        recordArr.unshift("origin");
        this.setState(
          {
            recordArr: recordArr
          },
          () => {
            // this.sequence({
            //   project_id: this.state.project_id
            // });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  }

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    }
  };

  radioChartChange = value => {
    const { chartSet } = this.state;
    chartSet["anno_col"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, chartSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else {
      legendSet[name] = value;
    }
    this.setState({
      chartSet: chartSet,
      themeSet: themeSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, legendSet } = this.state;

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["m_title_family"] = value;
      } else {
        themeSet["m_title_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["l_title_family"] = value;
        } else {
          legendSet["l_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["l_label_family"] = value;
        } else {
          legendSet["l_label_size"] = value;
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet: themeSet,
          legendSet: legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#color-button", "themeSet", "m_title_col");
      });
    }

    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "l_title_col"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "l_label_col"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  submitClick = () => {
    return false;

    if (this.state.base_record === "origin") {
      message.warning("请选择分析记录号");
      return false;
    }
    handleFetchPostJson("imdiv/path_stats/", {
      project_id: this.state.project_id,
      chapter: "path_stats",
      method: this.state.method,
      base_record: this.state.base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.sequence({
          project_id: this.state.project_id,
          record: res.data.rnumber
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/path_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({}, () => {
          this.setState({
            reSet: false
          });
          this.resizeChange();
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#metabolicPathway");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "metabolicPathway",
      type: type,
      size: [this.state.width, this.state.height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  render() {
    const {
      chartSet,
      themeSet,
      legendSet,
      recordArr,
      base_record,
      newPlan,
      recordValue,
      topn
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="关联网络的构建"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false
                    }}
                  />
                </div>
                <div className="project-overview"></div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview"></div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={constructionNetwork_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="网络数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />
                    <InputAddonAnalysisComponent
                      inputValue={topn}
                      inputAnalysisChange={value => {
                        // this.inputAnalysisChange("otu_freq", value);
                      }}
                      labelName="丰度数目"
                    />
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
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            labelName="图表颜色"
                            selectOptionsArr={[
                              "NPG",
                              "NEJM",
                              "JAMA",
                              "Lancet",
                              "AAAS",
                              "report",
                              "DEF"
                            ]}
                            value={chartSet.node_col}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "node_col"
                              )
                            }
                          />

                          <SelectComponent
                            labelName="线条颜色"
                            selectOptionsArr={[
                              "BrBG",
                              "PiYG",
                              "RdBu",
                              "bl2rd",
                              "gnbu",
                              "matlablike",
                              "Gwr",
                              "Bwr"
                            ]}
                            value={chartSet.edge_col}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "edge_col"
                              )
                            }
                          />

                          <RadioComponent
                            radioArr={[
                              { value: "module", name: "模块化" },
                              { value: "taxon", name: "按物种" },
                              { value: "group", name: "按分组" }
                            ]}
                            value={chartSet.anno_col}
                            labelName="注释方式"
                            radioChartChange={this.radioChartChange}
                          />

                          {chartSet.anno_col === "module" && (
                            <div className="form-details">
                              <span
                                className="form-label"
                                style={{ position: "relative", top: "6px" }}
                              >
                                模块节点数目
                              </span>
                              <div className="form-element">
                                <Input
                                  type="text"
                                  addonBefore={<span>Top</span>}
                                  onChange={e =>
                                    this.inputChartChange(
                                      e.target.value,
                                      "chartSet",
                                      "top_mod"
                                    )
                                  }
                                  value={chartSet.top_mod}
                                  placeholder="1~20之间的整数"
                                />
                              </div>
                            </div>
                          )}

                          {chartSet.anno_col === "taxon" && (
                            <div>
                              <SelectComponent
                                labelName="分类单元水平"
                                selectOptionsArr={[
                                  "phylum",
                                  "class",
                                  "order",
                                  "family",
                                  "genus",
                                  "species"
                                ]}
                                value={chartSet.level}
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "level"
                                  )
                                }
                              />

                              <div className="form-details">
                                <span
                                  className="form-label"
                                  style={{ position: "relative", top: "6px" }}
                                >
                                  分类单元数目
                                </span>
                                <div className="form-element">
                                  <Input
                                    type="text"
                                    addonBefore={<span>Top</span>}
                                    onChange={e =>
                                      this.inputChartChange(
                                        e.target.value,
                                        "chartSet",
                                        "top_tax"
                                      )
                                    }
                                    value={chartSet.top_tax}
                                    placeholder="1~20之间的整数"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="主标题样式"
                          bg_color={themeSet.m_title_col}
                          color_button={"color-button"}
                          isValue={true}
                          inputValue={themeSet.m_title_text}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "m_title_text"
                            )
                          }
                          fontsizeValue={themeSet.m_title_size}
                          isImage={true}
                          fontValue={themeSet.m_title_family}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "title"
                            );
                          }}
                        />
                      </div>
                    </Panel>

                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.l_title_col}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "l_title_text"
                            )
                          }
                          fontsizeValue={legendSet.l_title_size}
                          fontValue={legendSet.l_title_family}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.l_label_col}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          fontsizeValue={legendSet.l_label_size}
                          fontValue={legendSet.l_label_family}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default ConstructionNetwork;
