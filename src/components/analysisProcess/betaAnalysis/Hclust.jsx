import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import $ from "jquery";
import PubSub from "pubsub-js";
import { history } from "../../../App";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { UPGMA_data } from "../../../utils/collapseData";
import {
  SelectIconColumnComponent,
  valueArr,
  MultiCheckboxComponent,
  MultiSelectComponent,
  Transparency,
  SelectComponent,
  SelectAnalysisComponent,
  RadioWordwrap,
  ColpickComponent,
  InputAddonComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const reD = /^([1-9][0-9]*)*$/;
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
const fontFamilyArr = ["sans", "serif", "mono"];

const fontsizeArr = [
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];

const valueName = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const nameValue = {
  AAAS: "first_color",
  Lancet: "second_color",
  NEJM: "third_color",
  JAMA: "fourth_color",
  report: "fifth_color",
  DEF: "sixth_color",
  NPG: "seventh_color"
};

const chartSet = {
  // color_name: "first_color"
  color_name1: "AAAS",
  color_name2: "NPG",
  bar: "1",
  top: "10",
  taxa_italic: "italic"
};
const themeSet = {
  main_title: "Hierarchical clustering analysis",
  main_title_font: "sans",
  main_title_size: "16",
  main_title_color: "#000000",
  subtitle1: "Tree plot",
  subtitle2: "Bar plot",
  subtitle_font: "sans",
  subtitle_size: "14",
  subtitle_color: "#000000",
  subtitle_bk: "#808080"
};
const xAxisSet = {
  x_text_font: "sans",
  x_text_size: "10",
  x_text_color: "#000000"
};
const yAxisSet = {
  y_text_font: "sans",
  y_text_size: "10",
  y_text_color: "#000000"
};
const legendSet = {
  legend_title: "Taxa",
  legend_title_font: "sans",
  legend_title_size: "14",
  legend_title_color: "#000000",
  legend_title2: "Groups",
  legend_title_font2: "sans",
  legend_title_size2: "14",
  legend_title_color2: "#000000",
  legend_text_font: "sans",
  legend_text_size: "12",
  legend_text_font2: "sans",
  legend_text_size2: "12",
  legend_text_color: "#000000",
  legend_text_color2: "#000000"
};
const long_chapter = "4_beta_div/4.3_hclust";
const chapter = "hclust";
class Hclust extends Component {
  constructor(props) {
    super(props);
    this.state = {
      reSet: false,
      isFold: false,
      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      xAxisSet: {
        ...xAxisSet
      },
      yAxisSet: {
        ...yAxisSet
      },
      legendSet: {
        ...legendSet
      },
      checkedArr: [
        {
          checked: false,
          txt: "添加样品名"
        },
        {
          checked: false,
          txt: "添加网格线"
        }
      ],
      runBool: false,
      updateBool: false,
      img_data: "",
      download: {},
      tre_url: "",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      dm: "bray_curtis",
      method: "average",
      taxa: "genus",
      isTree: true,
      delGroup: ""
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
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
    this.hclustRecord({
      ...requestParams,
      project_id: this.project_id
    });
    this.methodsFn();
    this.hclustPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.hclustRecord({
        ...requestParams,
        project_id: this.project_id
      });
      // }
    });
  }
  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.hclustPubSub);
  }
  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };
  selectChartChange = (value, obj_name, name) => {
    let { chartSet } = this.state;
    if (obj_name === "chartSet") {
      if (name === "top" && value.length && !reD.test(value)) {
        return;
      }
      if (name === "color_name1" || name === "color_name2") {
        chartSet[name] = valueName[value];
      } else {
        chartSet[name] = value;
      }
    }

    this.setState({
      chartSet
    });
  };

  // 图表样式
  checkboxChartChange = (checked, index) => {
    let { checkedArr } = this.state;
    checkedArr[index].checked = checked;
    this.setState({
      checkedArr
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    }
    this.setState({
      themeSet,
      legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;

    if (obj_name === "themeSet") {
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
        } else {
          themeSet["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet["subtitle_font"] = value;
        } else {
          themeSet["subtitle_size"] = value;
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (type === "font") {
        xAxisSet["x_text_font"] = value;
      } else {
        xAxisSet["x_text_size"] = value;
      }
    } else if (obj_name === "yAxisSet") {
      if (type === "font") {
        yAxisSet["y_text_font"] = value;
      } else {
        yAxisSet["y_text_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
        } else {
          legendSet["legend_title_size"] = value;
        }
      } else if (style === "tag") {
        if (type === "font") {
          legendSet["legend_title_font2"] = value;
        } else {
          legendSet["legend_title_size2"] = value;
        }
      } else if (style === "species") {
        if (type === "font") {
          legendSet.legend_text_font = value;
        } else {
          legendSet.legend_text_size = value;
        }
      } else {
        if (type === "font") {
          legendSet.legend_text_font2 = value;
        } else {
          legendSet.legend_text_size2 = value;
        }
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet,
          legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-theme-title",
          "themeSet",
          "main_title_color"
        );
        this.bindColpickMethods(
          "#color-button-theme-text",
          "themeSet",
          "subtitle_color"
        );
        this.bindColpickMethods(
          "#color-button-theme-subtitle_bk",
          "themeSet",
          "subtitle_bk"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_title_color2"
        );
        this.bindColpickMethods(
          "#color-button-legend-species",
          "legendSet",
          "legend_text_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-group",
          "legendSet",
          "legend_text_color2"
        );
      });
    }
  };

  downloadTables = () => {
    window.location.href = this.state.tre_url;
  };
  submitClick = () => {
    let smap = [];
    let {
      treat,
      resultArr,
      dm,
      method,
      taxa,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      runBool
    } = this.state;
    if (!resultArr.length || runBool) {
      return;
    } else if (!(chartSet.top >= 5 && chartSet.top <= 50)) {
      message.warn("请输入正确的物种数！");
      return;
    }

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      dm,
      method,
      taxa
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length <= 1 || (arr.length >= 2 && smap.length < 3)) {
      message.warn("分组不能少于两个且总样品数不能少于3个！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.hclust, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      dm,
      method,
      taxa,
      plot_data: {
        ...chartSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet
      }
    })
      .then(res => {
        if (res && res.data && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          if (res.data.is_async) {
            message.success(
              <span
                style={{
                  display: "inline-block",
                  textAlign: "left",
                  verticalAlign: "top"
                }}
              >
                分析任务已提交，请稍后选择刷新！ <br />
                <span style={{ marginLeft: -25 }}>
                  记录号为：{res.data.rnumber}
                </span>
              </span>
            );
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            this.hclustRecord(
              {
                project_id: this.project_id,
                record: res.data.rnumber
              },
              "run"
            );
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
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
        message.error("运行失败，请重新提交！");
      });
  };

  // 获取数据
  hclustRecord = (params, type) => {
    let obj = type
      ? {}
      : {
          chartSet: {
            ...chartSet
          },
          themeSet: {
            ...themeSet
          },
          xAxisSet: {
            ...xAxisSet
          },
          yAxisSet: {
            ...yAxisSet
          },
          legendSet: {
            ...legendSet
          }
        };
    handleFetchPostJson(processApi.hclust_record, params)
      .then(res => {
        if (res.data.code === 2000) {
          let download = {
            png: res.data.show_data.png_url,
            pdf: res.data.show_data.pdf_url,
            svg: res.data.show_data.svg_url
          };
          this.setState({
            ...obj,
            download,
            dm: res.data.dm,
            taxa: res.data.taxa,
            method: res.data.method,
            tre_url: res.data.show_data.tre_url,
            img_data:
              res.data.show_data.img_data + `?key=${new Date().getTime()}`
          });
          if (type === "update") {
            message.success(`更新成功！`);
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 数据更新
  hclusPlot = () => {
    let {
      recordValue,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      updateBool
    } = this.state;
    if (updateBool) return;
    if (!(chartSet.top >= 5 && chartSet.top <= 50)) {
      message.warn("请输入正确的物种数！");
      return;
    }
    this.setState({
      updateBool: true
    });
    handleFetchPostJson(processApi.hclust_plot, {
      project_id: this.project_id,
      record: recordValue === "origin" ? null : recordValue,
      plot_data: {
        ...chartSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet
      }
    })
      .then(res => {
        if (res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          let obj =
            recordValue === "origin"
              ? {
                  project_id: this.project_id
                }
              : {
                  project_id: this.project_id,
                  record: recordValue
                };
          this.hclustRecord(obj, "update");
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          updateBool: false
        });
      })
      .catch(err => {
        this.setState({
          updateBool: false
        });
        message.error("更新失败，请重新提交！");
      });
  };

  // 更新
  updateChart = () => {
    this.hclusPlot();
  };

  // 距离算法内容判断
  methodsFn = () => {
    handleFetchPostJson(processApi.tree, {
      project_id: this.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        // PubSub.publish("delRecordAnalysis", {
        //   analysisType: "diversity"
        // });
        let isTreeArr = [];
        res.data.table.forEach(item => {
          if (item.name === "unrooted_tree.tre" && item.url !== null) {
            isTreeArr.push(item.name);
          }
          if (item.name === "rooted_tree.tre" && item.url !== null) {
            isTreeArr.push(item.name);
          }
        });

        if (
          isTreeArr.indexOf("unrooted_tree.tre") !== -1 &&
          isTreeArr.indexOf("rooted_tree.tre") !== -1
        ) {
          this.setState({
            isTree: true
          });
        } else {
          this.setState({
            isTree: false
          });
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    // console.log(value);
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.hclustRecord(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { download } = this.state;
    location.href = download[type];
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };
  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState({
          width: clientWidth * 1.0,
          height: clientHeight * 0.8
        });
      }
    }
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  storageButton = () => {
    const { recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.project_id
    };
    this.setState({
      delGroup: value
    });
    this.hclustRecord(params);
  };

  render() {
    const {
      recordValue,
      newPlan,
      activeKey,
      treat,
      resultArr,
      dm,
      method,
      taxa,
      checkedArr,
      reSet,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      img_data,
      runBool,
      updateBool,
      isTree,
      delGroup
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="层次聚类分析"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="1">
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
                key="1"
              >
                <div
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  <Zmage src={img_data} style={{ width: "100%" }} />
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
                key="2"
              >
                <div className="project-overview left-process-overview">
                  <a onClick={this.downloadTables}>点击下载层次聚类树文件</a>
                  <div style={{ marginTop: "20px" }}>
                    <p>
                      树文件以Newick格式保存(
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href="https://en.wikipedia.org/wiki/Newick_format"
                      >
                        https://en.wikipedia.org/wiki/Newick_format
                      </a>
                      )
                    </p>
                    <div>
                      可使用如下等软件打开
                      <div style={{ marginLeft: "10px" }}>
                        <p>
                          MEGA (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://www.megasoftware.net/"
                          >
                            http://www.megasoftware.net/
                          </a>
                          )
                        </p>
                        <p>
                          FigTree (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://tree.bio.ed.ac.uk/software/figtree/"
                          >
                            http://tree.bio.ed.ac.uk/software/figtree/
                          </a>
                          )
                        </p>
                        <p>
                          TopiaryExplorer ({" "}
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href="http://topiaryexplorer.sourceforge.net/"
                          >
                            http://topiaryexplorer.sourceforge.net/
                          </a>
                          )
                        </p>
                      </div>
                    </div>
                  </div>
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
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={UPGMA_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={dm}
                        selectOptionsArr={
                          isTree
                            ? [
                                "weighted_unifrac",
                                "jaccard",
                                "unweighted_unifrac",
                                "bray_curtis"
                              ]
                            : ["jaccard", "bray_curtis"]
                        }
                        labelName="距离算法"
                        selectChange={value => this.selectChange("dm", value)}
                        isValue={true}
                      />
                      <SelectAnalysisComponent
                        value={method}
                        selectOptionsArr={[
                          "ward.D",
                          "ward.D2",
                          "single",
                          "complete",
                          "average",
                          "mcquitty",
                          "median",
                          "centroid"
                        ]}
                        labelName="聚类方式"
                        selectChange={value =>
                          this.selectChange("method", value)
                        }
                        isValue={true}
                      />
                    </div>
                    <SelectAnalysisComponent
                      value={taxa}
                      selectOptionsArr={[
                        "phylum",
                        "class",
                        "order",
                        "family",
                        "genus",
                        "species"
                      ]}
                      labelName="分类学水平"
                      selectChange={value => this.selectChange("taxa", value)}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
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
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          {/* <SelectComponent
                            labelName="物种颜色"
                            defaulBool={true}
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_name1}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name1"
                              )
                            }
                          /> */}
                          <SelectIconColumnComponent
                            ponent
                            labelName="物种颜色"
                            value={nameValue[chartSet.color_name1]}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name1"
                              )
                            }
                          />
                          {/* <SelectComponent
                            labelName="分组颜色"
                            defaulBool={true}
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_name2}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name2"
                              )
                            }
                          /> */}
                          <SelectIconColumnComponent
                            labelName="分组颜色"
                            value={nameValue[chartSet.color_name2]}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name2"
                              )
                            }
                          />
                          <RadioWordwrap
                            {...{
                              labelName: "柱状图",
                              value: chartSet.bar,
                              radioChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bar"
                                ),
                              radioArr: [
                                { name: "显示", value: "1" },
                                { name: "不显示", value: "0" }
                              ],
                              labelNameStyle: {
                                fontFamily: "PingFang-SC-Medium, PingFang-SC",
                                fontWeight: 500,
                                color: "rgba(0, 0, 0, 0.6)",
                                marginRight: 48
                              },
                              radioStyle: {
                                marginTop: 15
                              }
                            }}
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "物种数",
                              inputValue: chartSet.top,
                              placeholder: "取值范围：5-50",
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "top"
                                ),
                              inputAddonStyle: {
                                marginTop: 30
                              },
                              inputStyle: {
                                marginLeft: 48
                              }
                            }}
                          />
                          <RadioWordwrap
                            {...{
                              labelName: "物种名斜体",
                              value: chartSet.taxa_italic,
                              radioChange: value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "taxa_italic"
                                ),
                              radioArr: [
                                { name: "是", value: "italic" },
                                { name: "否", value: "plain" }
                              ],
                              labelNameStyle: {
                                fontFamily: "PingFang-SC-Medium, PingFang-SC",
                                fontWeight: 500,
                                color: "rgba(0, 0, 0, 0.6)",
                                marginRight: 20
                              },
                              radioStyle: {
                                marginTop: 30
                              }
                            }}
                          />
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
                          isImage={true}
                          isValue={true}
                          inputValue={themeSet.main_title}
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button-theme-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "title"
                            );
                          }}
                        />

                        <div>副标题样式</div>
                        <InputAddonComponent
                          {...{
                            labelName: "标题1",
                            inputValue: themeSet.subtitle1,
                            toolTipBool: true,
                            toolTip: "none值时不显示副标题",
                            onChange: e =>
                              this.inputChartChange(
                                e.target.value,
                                "themeSet",
                                "subtitle1"
                              ),
                            inputAddonStyle: {
                              marginTop: 30,
                              marginBottom: 30
                            },
                            inputStyle: {
                              marginLeft: 54,
                              marginRight: 5
                            }
                          }}
                        />
                        <InputAddonComponent
                          {...{
                            labelName: "标题2",
                            inputValue: themeSet.subtitle2,
                            onChange: e =>
                              this.inputChartChange(
                                e.target.value,
                                "themeSet",
                                "subtitle2"
                              ),
                            inputAddonStyle: {
                              marginTop: 30,
                              marginBottom: 30
                            },
                            inputStyle: {
                              marginLeft: 54
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftValue: themeSet.subtitle_font,
                            selectRightValue: themeSet.subtitle_size,
                            selectLeftArr: ["sans", "serif", "mono"],
                            selectRightArr: ["12", "13", "14", "15", "16"],
                            selectLeftChange: value =>
                              this.selecteOtherChange(
                                value,
                                "font",
                                "themeSet",
                                "tag"
                              ),
                            selectRightChange: value =>
                              this.selecteOtherChange(
                                value,
                                "fontSize",
                                "themeSet",
                                "tag"
                              ),
                            selectStyle: {
                              marginLeft: 62
                            },
                            selectContainer: {
                              marginBottom: 16
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={themeSet.subtitle_color}
                            color_button={"color-button-theme-text"}
                            label_name="颜色"
                          />
                        </div>
                        {/* <TitleModalComponent
                          modalTitle="副标题样式"
                          bg_color={themeSet.subtitle_color}
                          color_button={"color-button-theme-text"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "themeSet", "subtitle")
                          }
                          fontsizeValue={themeSet.subtitle_size}
                          fontValue={themeSet.subtitle_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "tag"
                            );
                          }}
                        /> */}
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={themeSet.subtitle_bk}
                            color_button={"color-button-theme-subtitle_bk"}
                            label_name="背景颜色"
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          type="tag"
                          isImage={true}
                          modalTitle="标签格式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis"}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "xAxisSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          type="tag"
                          isImage={true}
                          modalTitle="标签格式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxis"}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "yAxisSet");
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
                        {/* 物种图例 */}
                        <TitleModalComponent
                          modalTitle="分组图例"
                          isImage={true}
                          isValue={true}
                          inputValue={legendSet.legend_title2}
                          bg_color={legendSet.legend_title_color2}
                          color_button={"color-button-legend-text"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title2"
                            )
                          }
                          fontsizeValue={legendSet.legend_title_size2}
                          fontValue={legendSet.legend_title_font2}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "标签字体",
                            selectLeftValue: legendSet.legend_text_font2,
                            selectRightValue: legendSet.legend_text_size2,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: ["10", "11", "12", "13", "14"],
                            selectLeftChange: value =>
                              this.selecteOtherChange(
                                value,
                                "font",
                                "legendSet",
                                "group"
                              ),
                            selectRightChange: value =>
                              this.selecteOtherChange(
                                value,
                                "size",
                                "legendSet",
                                "group"
                              ),
                            selectStyle: {
                              marginLeft: 34
                            },
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            },
                            selectContainer: {
                              marginTop: 10,
                              marginBottom: 15
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={legendSet.legend_text_color2}
                            color_button={"color-button-legend-group"}
                            label_name="颜色"
                          />
                        </div>
                        <TitleModalComponent
                          modalTitle="物种图例"
                          isImage={true}
                          isValue={true}
                          inputValue={legendSet.legend_title}
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "标签字体",
                            selectLeftValue: legendSet.legend_text_font,
                            selectRightValue: legendSet.legend_text_size,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: ["10", "11", "12", "13", "14"],
                            selectLeftChange: value =>
                              this.selecteOtherChange(
                                value,
                                "font",
                                "legendSet",
                                "species"
                              ),
                            selectRightChange: value =>
                              this.selecteOtherChange(
                                value,
                                "size",
                                "legendSet",
                                "species"
                              ),
                            selectStyle: {
                              marginLeft: 34
                            },
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            },
                            selectContainer: {
                              marginTop: 10,
                              marginBottom: 15
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={legendSet.legend_text_color}
                            color_button={"color-button-legend-species"}
                            label_name="颜色"
                          />
                        </div>
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    {updateBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        更新中
                      </span>
                    ) : (
                      "更新绘图"
                    )}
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
export default Hclust;
