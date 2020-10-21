import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Input } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectAnalysisComponent,
  SelectComponent,
  InputAddonAnalysisComponent,
  RadioComponent,
  IconFoldComponent,
  SelectIconColumnComponent,
  SelectIconComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { removeColPickMethod } from "../../../utils/tableMethods";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { constructionNetwork_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
import { history } from "../../../App";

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
  }
];
const long_chapter = "6_network/6.2_network_plot";
const chapter = "network_plot";

const colorArr = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const colorArr1 = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};

class VisualizeNetwork extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      img_data: "",
      png_url: "",
      pdf_url: "",
      svg_url: "",
      gml_url: "",
      chartSet: {
        node_col: "first_color", //NPG
        edge_col: "first_color",
        anno_col: "module",
        top_mod: "10",
        level: "phylum",
        top_tax: "10"
      },
      themeSet: {
        m_title_text: "Network Plot",
        m_title_family: "serif",
        m_title_size: "12",
        m_title_col: "#000000"
      },
      legendSet: {
        l_title_text: "",
        l_title_family: "serif",
        l_title_size: "12",
        l_title_col: "#000000",
        l_label_family: "serif",
        l_label_size: "12",
        l_label_col: "#000000"
      },
      nodeCount: "",
      listRecord: [],
      base_record: "origin",
      recordArr: [],
      activeKey: "1",
      newPlan: true,
      chartData: [],
      recordValue: "origin",
      topn: "",
      treat_detail: [],
      isFold: false,
      submitDisable: false,
      runBool: false
    };
  }

  componentDidMount() {
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    handleFetchPostJson("imdiv/con_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const recordArr = this.state.recordArr;
        const record = [...res.data.record];
        let topn = 100;
        record.forEach(item => {
          recordArr.push(item.record);
        });
        if (record[0].json_data.nodeCount > 100) {
          topn = 100;
        }
        if (record[0].json_data.nodeCount <= 100) {
          topn = record[0].json_data.nodeCount;
        }
        this.state.recordArr = recordArr;
        this.state.listRecord = record;
        this.state.nodeCount = record[0].json_data.nodeCount;
        this.state.topn = topn;
        this.state.originRecord = record;
        // this.setState(
        //   {
        //     recordArr: recordArr,
        //     listRecord: record,
        //     nodeCount: record[0].json_data.nodeCount,
        //     topn: topn,
        //     originRecord: record
        //   },
        //   () => {
        this.sequence({
          ...requestParams,
          project_id: this.state.project_id
        });
        //   }
        // );
      } else {
        this.setState({
          submitDisable: true
        });
        // message.error(res.data.message);
      }
    });
    this.networkPlotPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        console.log(this.props);
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
        console.log(this.props);
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id
      });
      // }
    });
  }

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  selectChange = (name, value) => {
    const listRecord = this.state.listRecord;
    const index = this.state.recordArr.indexOf(value);
    let topn = 100;

    if (listRecord[index].json_data.nodeCount > 100) {
      topn = 100;
    }
    if (listRecord[index].json_data.nodeCount <= 100) {
      topn = listRecord[index].json_data.nodeCount;
    }
    this.setState({
      [name]: value,
      nodeCount: listRecord[index].json_data.nodeCount,
      topn: topn,
      treat_detail: this.state.originRecord[this.state.recordArr.indexOf(value)]
        .treat_detail
    });
  };

  inputAnalysisChange = (name, value) => {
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
    PubSub.unsubscribe(this.networkPlotPubSub);
  }

  submitClick = () => {
    const { chartSet, themeSet, legendSet, runBool } = this.state;
    if (runBool) return;
    const chartSet_backup = {};
    chartSet_backup["node_col"] = colorArr[chartSet.node_col];
    chartSet_backup["edge_col"] = colorArr1[chartSet.edge_col];
    chartSet_backup["anno_col"] = chartSet.anno_col;
    if (chartSet.anno_col === "module") {
      chartSet_backup["top_mod"] = chartSet.top_mod;
    } else if (chartSet.anno_col === "taxon") {
      chartSet_backup["level"] = chartSet.level;
      chartSet_backup["top_tax"] = chartSet.top_tax;
    }
    const plot_data = Object.assign({}, themeSet, legendSet, chartSet_backup);

    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/network/", {
      project_id: this.state.project_id,
      chapter: chapter,
      method: this.state.method,
      base_record:
        this.state.base_record === "origin" ? null : this.state.base_record,
      topn: this.state.topn,
      plot_data: plot_data
    })
      .then(res => {
        if (res && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          let index = store
            .getState()
            .paramData.param_record.findIndex(
              (item, i) => item.record === res.data.rnumber
            );
          if (
            res.data.is_async ||
            (res.data.is_async !== false && index === -1)
          ) {
            message.success(
              `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
            );
          } else if (res.data.is_async === false) {
            message.success(`分析成功，记录号为：${res.data.rnumber}`);
            this.setState({
              recordValue: res.data.rnumber
            });
            this.sequence({
              record: res.data.rnumber,
              project_id: this.state.project_id
            });
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 获取绘图数据
  sequence = params => {
    handleFetchPostJson("imdiv/network_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          img_data: res.data.result.img_data,
          png_url: res.data.result.png_url,
          pdf_url: res.data.result.pdf_url,
          svg_url: res.data.result.svg_url,
          gml_url: res.data.result.gml_url,
          topn: res.data.topn,
          base_record:
            res.data.base_record == null ? "origin" : res.data.base_record,
          treat_detail: res.data.treat_detail
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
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
    if (this.state[`${type}_url`] !== null) {
      window.location.href = this.state[`${type}_url`];
    } else {
      message.info("暂不支持下载");
    }
  };

  updateChart = () => {
    const { chartSet, themeSet, legendSet } = this.state;
    const chartSet_backup = {};
    chartSet_backup["node_col"] = colorArr[chartSet.node_col];
    chartSet_backup["edge_col"] = colorArr1[chartSet.edge_col];
    chartSet_backup["anno_col"] = chartSet.anno_col;
    if (chartSet.anno_col === "module") {
      chartSet_backup["top_mod"] = chartSet.top_mod;
    } else if (chartSet.anno_col === "taxon") {
      chartSet_backup["level"] = chartSet.level;
      chartSet_backup["top_tax"] = chartSet.top_tax;
    }
    const plot_data = Object.assign({}, themeSet, legendSet, chartSet_backup);

    let params = {
      project_id: this.state.project_id,
      record:
        this.state.recordValue === "origin" ? null : this.state.recordValue,
      plot_data: plot_data
    };
    handleFetchPostJson("imdiv/network_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        message.success("绘制成功，稍后手动刷新！");
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
    });
  };

  downloadMoreFile = () => {
    if (this.state.gml_url !== null) {
      window.location.href = this.state.gml_url;
    } else {
      message.info("暂不支持下载");
    }
  };

  storageButton = () => {
    const { project_id, recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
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
      topn,
      nodeCount,
      img_data,
      submitDisable,
      runBool
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="关联网络的绘制"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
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
                      refresh: true,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false,
                      analysisType: "diversity",
                      reload: () => {
                        this.sequence(
                          {
                            project_id: this.state.project_id,
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                </div>
                <div className="project-overview image-chart-container">
                  <Zmage
                    src={img_data + `?key=${new Date().getTime()}`}
                    style={{ width: "90%" }}
                  />
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <a onClick={this.downloadMoreFile}>点击下载gml文件</a>
                  ，可在gephi、Cytoscape软件中打开，可尝试通过改变节点颜色来注释该节点的各种拓扑学属性。
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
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
                      labelName="分析数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                      tipContents='该分析数据来自于"关联网络的构建"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />
                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />
                    <InputAddonAnalysisComponent
                      inputValue={topn}
                      inputAnalysisChange={value => {
                        this.inputAnalysisChange("topn", value);
                      }}
                      labelName="丰度数目"
                      placeholder={`1~${nodeCount}内整数`}
                      isDisabled={nodeCount > 100 ? false : true}
                      tipContents="图中只展示丰度最高的n个节点（去除与其他节点都不相关的节点）"
                    />
                  </div>
                </div>
                <div className="button-container">
                  {submitDisable ? (
                    <div className="form-content-button-disabled">运行</div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      {runBool ? (
                        <span>
                          <Icon type="loading" style={{ marginRight: 5 }} />
                          运行中
                        </span>
                      ) : (
                        "运行"
                      )}
                    </div>
                  )}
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
                          <SelectIconColumnComponent
                            value={chartSet.node_col}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "node_col"
                              )
                            }
                          />

                          <SelectIconComponent
                            value={chartSet.edge_col}
                            labelName="线条颜色"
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
                          isImage={true}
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
                          isImage={true}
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

export default VisualizeNetwork;
