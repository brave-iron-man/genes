import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Input, Upload, Button } from "antd";

import Zmage from "react-zmage";
import $ from "jquery";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import api from "../../fetch/fetch";

import { cloudPlotMsgSuccess, storageFn, columnsData } from "../../utils/utils";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  gradientColor_second,
} from "../../utils/colorsSet";
import { markersArr } from "../../utils/commonData";
import { IconFont } from "../common/IconFontComponent";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
  InputAddComponent,
  SelectInputComponent,
  SingleCheckbox,
  BlankComponent,
  SelectComponent,
  LineStyleComponent,
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle,
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import "../../style/manhattanPlot.less";

import { history } from "../../App";

const { Panel } = Collapse;
let timerInput = null;

const allIntRe = /\d*/;
const cexRe = /^([1-9]*)+(\.\d{0,1})?$/;
const allNumRe = /^-?(0|[1-9]*)+(\.\d{0,10})?$/;
const thresholdlwdRe = /^([1-9]|10)?$/;
const highCexRe = /^(0|[1-9]*)+(\.\d{0,1})?$/;

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
];
const typeArr = [
  {
    icon: "icon-g_manhattan",
    iconActive: "icon-manhattan",
    value: "manhattan",
    title: "普通曼哈顿图",
  },
  {
    icon: "icon-g_ring_manhattan",
    iconActive: "icon-ring_manhattan",
    value: "circular",
    title: "环形曼哈顿图",
  },
  {
    icon: "icon-g_snp",
    iconActive: "icon-snp",
    value: "density",
    title: "snp密度图",
  },
];
const collapseChangeArr = [
  {
    type: "assistSet",
    id: "#manhattan-threshold-color",
    classColor: "threshold_col",
  },
  {
    type: "assistSet",
    id: "#manhattan-signal_col-color",
    classColor: "signal_col",
  },
  {
    type: "assistSet",
    id: "#manhattan-highlight_col-color",
    classColor: "highlight_col",
  },
  {
    type: "assistSet",
    id: "#manhattan-highlight_text_col-color",
    classColor: "highlight_text_col",
  },
];

const imageArr = [
  { img: "straigh_line", value: "solid" },
  { img: "short_straight_line", value: "dashed" },
  { img: "point", value: "dotted" },
  { img: "dash_dot", value: "dotdash" },
  { img: "long_dash", value: "longdash" },
];
const lineShapeArr = [];
imageArr.forEach((item) => {
  let obj = {};
  obj.img = require(`../../image/${item.img}.png`);
  obj.value = item.value;
  lineShapeArr.push(obj);
});

const LOG10Arr = [
  { name: "-log10", value: true },
  { name: "无处理", value: false },
];

const addhighlightArr = [
  { name: "手动添加", value: "text" },
  { name: "粘贴", value: "textArea" },
  { name: "文件", value: "file" },
];

const titlefontdArr = [
  { name: "normal", value: "normal" },
  { name: "bold", value: "bold" },
  { name: "italic", value: "italic" },
];

const blurValueObj = {
  window_size: 1000000,
  cex: 1,
  threshold_lwd: 2,
  signal_cex: 2,
  highlight_cex: 2,
  highlight_text_cex: 2,
  main_title_fontsize: 3,
  y_title_fontsize: 2,
  axislabel_fontsize: 1.5,
};

const stateObj = {
  plot_type: "manhattan",
  LOG10: true,
  color_name: "Refresh",
  pch: "scatter",
  cex: 1,
  chr_density_color: "PiYG",
  draw_density: true,
  window_size: 1000000,
  threshold: [],
  thresholdDetails: "", //不需要传
  threshold_col: "#FF0000",
  threshold_lty: "dashed",
  threshold_lwd: 2,
  amplify: true,
  signal_col: "#FF0000",
  signal_cex: 2,
  signal_pch: "scatter",
  add_method: "text",
  highlightDetails: "", //不需要传
  highlight: [],
  highlight_str: "",
  highlight_cex: 2,
  highlight_pch: "scatter",
  highlight_col: "#FF0000",
  show_highlight_text: true,
  highlight_text_col: "#FF0000",
  highlight_text_cex: 2,
  main_title: "Manhattan Plot",
  main_title_fontsize: 3,
  main_title_font: "normal",
  y_title: "-log10(Pvalue)",
  y_title_fontsize: 2,
  axislabel_fontsize: 1.5,
};
export default class ManhattanPlot extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",
    updateTxt: "更新绘图",
    columns: [],
    dataSource: [],
    groupColumns: [],
    groupDataSource: [],
    plot_data: [],
    activeKey: [],
    ...JSON.parse(JSON.stringify(stateObj)),
  };

  componentDidMount() {
    const { state } = this.props.location;
    let storageState = sessionStorage.getItem("ManhattanPlot");
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (storageState) {
      this.setState(
        {
          loading: false,
          ...JSON.parse(storageState),
        },
        () => {
          this.collapseChange(this.state.activeKey);
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("ManhattanPlot");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.ManhattanPlot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj1 = columnsData(data.data);
            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj1.columns,
              dataSource: tableObj1.data,
              plot_file_path: data.data.data_path,
              plotImg:
                data.sample_data.png.preview +
                "?random=" +
                new Date().getTime(),
            };
          }
          obj.submitState = 0;
          this.setState(obj);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path, highlight } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    let params = this.saveArg();

    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.ManhattanPlot, {
      data: plot_file_path,
      plot_param: {
        ...params,
        highlight: highlight.toString(),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          this.setState({
            submitState: 1,
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              this.storageSetItem();
            }
          }
        );
      })
      .catch((err) => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false,
        });
      });
  };

  // 更新;
  updateFn = () => {
    const {
      project_id,
      loading,
      highlight_str,
      threshold,
      add_method,
      highlight,
      plot_type,
      draw_density,
    } = this.state;
    if (!project_id || loading) return;
    let params = this.saveArg();

    this.setState({
      updateState: 1,
      updateTxt: "更新中...",
    });
    handleFetchPut(cloudApi.ManhattanPlot, {
      project_id: project_id,
      plot_param: {
        ...params,
        // highlight: highlight_str,
        highlight: add_method === "file" ? highlight_str : highlight.toString(),
        threshold: threshold.map(Number),
        draw_density: plot_type === "density" ? true : draw_density,
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
            updateState: 2,
            updateTxt: "更新绘图",
          },
          () => {
            if (data.code === 2000) {
              this.storageSetItem();
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          updateState: 2,
          loading: false,
          updateTxt: "更新绘图",
        });
        message.error("更新失败！");
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.ManhattanPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data);
          let highlightStr = data.param_data.highlight;
          let highlightArr;
          if (data.param_data.add_method === "text") {
            if (highlightStr !== "") {
              highlightArr = highlightStr.split(",");
            } else {
              highlightArr = [];
            }
          } else if (data.param_data.add_method === "textArea") {
            highlightStr = highlightStr.replace(/,/g, "\n");
          }
          this.setState(
            {
              tab: 1,
              tab1: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data,
              },
              ...data.param_data,
              // highlight: highlightArr,
              highlight:
                data.param_data.add_method === "text"
                  ? highlightArr
                  : highlightStr,
              highlight_str: data.param_data.highlight_str,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
            },
            () => {
              this.storageSetItem();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取失败！");
      });
  };

  // 下载
  downloadButton = (type) => {
    let { downloadUrl } = this.state;

    if (!downloadUrl[type] || !downloadUrl[type].down_url) {
      message.warning(type === "result_zip" ? "请重新提交绘图" : "暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  // 项目id回调
  projectCallBack = (value, type) => {
    history.replace(location.pathname);
    if (type == "change") {
      if (value == "") {
        this.stateChange({
          project_id: "",
          ...JSON.parse(JSON.stringify(stateObj)),
        });
      } else {
        this.resultPreview(value);
      }
    } else if (value) {
      this.stateChange({
        project_id: "",
      });
    }
  };
  stateChange = (params) => {
    this.setState({
      ...params,
      updateState: 0,
      activeKey: [],
    });
    this.sampleFn("default");
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 上传文件回调
  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });

    collapseChangeArr.forEach((item) => {
      if (key.includes(item.type)) {
        this.setState({}, () => {
          this.bindColpickMethods(item.id, item.type, item.classColor);
        });
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }
        this.setState({
          [name]: "#" + hex,
        });
        $(el).colpickHide();
      },
    });
  };

  storageSetItem = () => {
    sessionStorage.setItem("ManhattanPlot", JSON.stringify(this.state));
  };

  // 输入框
  inputChange = (value, name) => {
    if (name === "window_size") {
      if (!allIntRe.test(value)) return;
    } else if (name === "cex" || name === "signal_cex") {
      if (!cexRe.test(value)) return;
    } else if (name === "thresholdDetails") {
      if (!allNumRe.test(value)) return;
    } else if (name === "threshold_lwd") {
      if (!thresholdlwdRe.test(value)) return;
    } else if (
      name === "highlight_cex" ||
      name === "highlight_text_cex" ||
      name === "main_title_fontsize" ||
      name === "y_title_fontsize" ||
      name === "axislabel_fontsize"
    ) {
      if (!highCexRe.test(value)) return;
    }

    this.setState({
      [name]: value,
    });
  };
  onChange = (e) => {
    this.setState({
      value: e.target.value,
    });
  };

  // 输入框失焦
  blurChange = (value, key) => {
    if (key === "window_size") {
      if (
        !(value && allIntRe.test(value) && value <= 10000000 && value >= 50000)
      ) {
        value = blurValueObj[key];
      }
    } else if (key === "cex" || key === "signal_cex") {
      if (!(value && cexRe.test(value) && value >= 1.0 && value <= 5.0)) {
        value = blurValueObj[key];
      }
    } else if (key === "threshold_lwd") {
      if (!(value && thresholdlwdRe.test(value))) {
        value = blurValueObj[key];
      }
    } else if (
      key === "highlight_cex" ||
      key === "highlight_text_cex" ||
      key === "main_title_fontsize" ||
      key === "y_title_fontsize" ||
      key === "axislabel_fontsize"
    ) {
      if (!(value && highCexRe.test(value) && value >= 0.5 && value <= 5.0)) {
        value = blurValueObj[key];
      }
    }

    this.setState({
      [key]: value,
    });
  };

  //   输入框
  addLine = () => {
    let { threshold, thresholdDetails } = this.state;

    if (
      threshold.length < 5 &&
      thresholdDetails &&
      threshold.indexOf(thresholdDetails) === -1
    ) {
      threshold.push(thresholdDetails);
    } else {
      message.warning(
        threshold.length >= 5
          ? "该阈值最多不能超过5个！"
          : thresholdDetails
          ? "该阈值线已存在！"
          : "阈值不能为空！"
      );
      return;
    }

    this.setState({
      threshold,
      thresholdDetails: "",
    });
  };

  // 高亮点 手动添加输入框
  inputScatter = (e) => {
    this.setState({
      highlightDetails: e.target.value,
    });
  };
  inputChangeScatter = (e) => {
    let { highlight } = this.state;
    highlight = e.target.value;
    this.setState({
      highlight,
    });
  };

  addScatter = () => {
    let { highlight, highlightDetails } = this.state;
    if (highlightDetails && highlight.indexOf(highlightDetails) === -1) {
      highlight.push(highlightDetails);
    } else {
      message.warning(highlightDetails ? "该散点已存在！" : "散点值不能为空！");
      return;
    }
    this.setState({
      highlight,
      highlightDetails: "",
    });
  };

  deleteClick = (index) => {
    let { threshold } = this.state;

    threshold.splice(index, 1);
    this.setState({
      threshold,
    });
  };

  highDeleteClick = (index) => {
    let { highlight } = this.state;
    highlight.splice(index, 1);

    this.setState({
      highlight,
    });
  };
  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    if (name === "add_method") {
      obj.highlightDetails = "";
      obj.highlight = value === "text" ? [] : "";
      obj.highlight_str = "";
    } else if (name === "plot_type") {
      this.setState({
        ...JSON.parse(JSON.stringify(stateObj)),
      });
    }
    this.setState({
      ...obj,
      [name]: value,
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plot_file_path1,
      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      downloadUrl,
      project_id,
      updateTxt,
      groupColumns,
      groupDataSource,
      activeKey,
      plot_data,
      highlightDetails,
      thresholdDetails,

      ...other
    } = this.state;

    let obj = {};
    let keys = [
      "window_size",
      "cex",
      "threshold_lwd",
      "signal_cex",
      "highlight_cex",
      "highlight_text_cex",
      "main_title_fontsize",
      "y_title_fontsize",
      "axislabel_fontsize",
    ];
    keys.forEach((item) => {
      obj[item] = Number(other[item]);
    });

    return {
      ...other,
      ...obj,
    };
  };

  linkBtn = () => {
    history.push("/chart/InterManhattanPlot");
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      plot_file_path,
      plotImg,
      updateTxt,
      submitState,
      dataSource,
      columns,
      project_id,
      activeKey,

      plot_type,
      LOG10,
      color_name,
      pch,
      cex,
      draw_density,
      chr_density_color,
      window_size,
      threshold,
      thresholdDetails,
      threshold_col,
      threshold_lty,
      threshold_lwd,
      amplify,
      signal_col,
      signal_cex,
      signal_pch,
      add_method,
      highlight,
      highlight_str,
      highlightDetails,
      highlight_cex,
      highlight_pch,
      highlight_col,
      show_highlight_text,
      highlight_text_col,
      highlight_text_cex,
      main_title,
      main_title_fontsize,
      main_title_font,
      y_title,
      y_title_fontsize,
      axislabel_fontsize,
    } = this.state;

    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: (file) => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          message.warning("文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          message.warning("文件最大不超过50M！");
          return false;
        }
      },
      onError() {
        message.error("文件上传失败");
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then((res) => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/uploadlocal/", formData)
                  .then((res) => {
                    if (res.data.code === 2000) {
                      let highlight_str = this.state.highlight_str;
                      highlight_str = res.data.file_save_path;
                      this.setState({
                        highlight_str,
                      });
                      message.success("文件上传成功");
                    } else {
                      message.error(
                        (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      );
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch((err) => {
            message.error(err);
          });
      },
    };

    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadButton={this.downloadButton}
              downloadArr={downloadArr}
              linkStatus={true}
              linkBtn={this.linkBtn}
              lintTxt={"体验交互曼哈顿图"}
            />

            <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack,
              }}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-diagram"
                className="pci-img-diagram"
                style={{
                  position: "absolute",
                  width: "100%",
                  textAlign: "center",
                  height: "calc(100% - 44px)",
                  overflow: "hidden",
                }}
              >
                <div
                  className="charts"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    height: "100%",
                    overflow: "auto",
                  }}
                >
                  <Spin
                    tip="正在加载中..."
                    spinning={loading}
                  >
                    <Zmage
                      src={plotImg}
                      style={{
                        width: "74%",
                      }}
                      className="pcii-diagram-zmage"
                    />
                  </Spin>
                </div>
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent
              tabFn={this.tabFn}
              tab={tab}
            />
            {/* 文件上传 */}

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon
                    type="caret-right"
                    rotate={isActive ? 90 : 0}
                  />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="图表设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <MultiCheckedIconOtherComponent
                    labelName="图表类型"
                    iconArr={typeArr}
                    checkedValue={plot_type}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 15,
                      marginBottom: 20,
                    }}
                    iconStyle={{
                      fontSize: 34,
                    }}
                    iconContainerStyle={{
                      marginBottom: 25,
                      marginRight: 15,
                      marginTop: 5,
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 5,
                      marginTop: 0,
                      marginBottom: 0,
                      alignItems: "center",
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "plot_type")
                    }
                  />
                  <div
                    className={`isShow ${
                      plot_type === "density" ? "hide" : ""
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={color_name}
                      labelName="图表颜色"
                      colorsArr={chartColorsArr}
                      selectChartChange={(value) =>
                        this.selectChange(value, "color_name")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 5,
                        marginBottom: 24,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16,
                      }}
                      labelNameStyle={{
                        marginRight: 30,
                      }}
                    />
                  </div>

                  <div
                    className={`isShow ${
                      plot_type === "manhattan" ? "" : "hide"
                    }`}
                  >
                    <SelectInputComponent
                      selectValue={pch}
                      inputValue={cex}
                      labelName="散点样式"
                      placeholder="取值范围[0,5]"
                      selectArr={markersArr}
                      selectInputBox={{
                        paddingLeft: 5,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                      }}
                      selectStyle={{
                        width: 75,
                      }}
                      inputStyle={{
                        width: 122,
                      }}
                      selectChange={(value) => this.selectChange(value, "pch")}
                      inputChange={(e) =>
                        this.inputChange(e.target.value, "cex")
                      }
                      onBlur={(e) => this.blurChange(e.target.value, "cex")}
                    />
                  </div>
                  <div
                    className={`isShow ${
                      plot_type === "circular" ? "" : "hide"
                    }`}
                  >
                    <InputAddonComponent
                      labelName="散点大小"
                      value={cex}
                      placeholder="取值范围[0,5]"
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 10,
                        marginBottom: 20,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 2,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                        display: "block",
                        width: 86,
                      }}
                      onChange={(e) => this.inputChange(e.target.value, "cex")}
                      onBlur={(e) => this.blurChange(e.target.value, "cex")}
                    />
                  </div>
                  <div
                    className={`isShow ${
                      plot_type === "density" ? "hide" : ""
                    }`}
                  >
                    <SingleCheckbox
                      labelName="染色体密度图"
                      checkedName="显示"
                      checked={draw_density}
                      labelNameStyle={{
                        marginRight: 18,
                        paddingLeft: 0,
                      }}
                      singleBoxStyle={{
                        marginTop: 10,
                        marginBottom: 25,
                      }}
                      checkedChange={(e) =>
                        this.selectChange(e.target.checked, "draw_density")
                      }
                    />
                  </div>
                  <div className={`isShow ${draw_density ? "" : "hide"}`}>
                    <div
                      className={`isShow ${
                        plot_type === "density" ? "hide" : ""
                      }`}
                    >
                      <SelectIconColumnStyle
                        value={chr_density_color}
                        labelName="密度图颜色"
                        colorsArr={gradientColor_second}
                        selectChartChange={(value) =>
                          this.selectChange(value, "chr_density_color")
                        }
                        selectBoxStyle={{
                          marginTop: 10,
                          paddingLeft: 5,
                          marginBottom: 24,
                        }}
                        selectStyle={{
                          width: 210,
                          marginLeft: 12,
                        }}
                        labelNameStyle={{
                          marginRight: 20,
                        }}
                      />
                      <InputAddonComponent
                        labelName="窗口大小"
                        value={window_size}
                        inputAddonStyle={{
                          paddingLeft: 5,
                          marginTop: 10,
                          marginBottom: 20,
                        }}
                        inputStyle={{
                          width: 210,
                          marginLeft: 2,
                        }}
                        labelNameStyle={{
                          marginRight: 15,
                          display: "block",
                          width: 86,
                        }}
                        placeholder="取值范围[50000-10000000],默认值1000000"
                        onChange={(e) =>
                          this.inputChange(e.target.value, "window_size")
                        }
                        onBlur={(e) =>
                          this.blurChange(e.target.value, "window_size")
                        }
                      />
                    </div>
                  </div>
                  <div
                    className={`isShowChr ${
                      plot_type === "density" ? "" : "hide"
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={chr_density_color}
                      labelName="密度图颜色"
                      colorsArr={gradientColor_second}
                      selectChartChange={(value) =>
                        this.selectChange(value, "chr_density_color")
                      }
                      selectBoxStyle={{
                        marginTop: 10,
                        paddingLeft: 5,
                        marginBottom: 24,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 12,
                      }}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                    />
                    <InputAddonComponent
                      labelName="窗口大小"
                      value={window_size}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 10,
                        marginBottom: 20,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 2,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                        display: "block",
                        width: 86,
                      }}
                      placeholder="取值范围[50000-10000000],默认值1000000"
                      onChange={(e) =>
                        this.inputChange(e.target.value, "window_size")
                      }
                      onBlur={(e) =>
                        this.blurChange(e.target.value, "window_size")
                      }
                    />
                  </div>
                  <div
                    className={`isShow ${
                      plot_type === "density" ? "hide" : ""
                    }`}
                  >
                    <RadioWordwrap
                      value={LOG10}
                      labelName="数据处理"
                      tooltipStatus={true}
                      title="第四列数据若不在0-1范围内,log数据处理将不生效"
                      radioArr={LOG10Arr}
                      radioStyle={{
                        paddingLeft: 5,
                        marginTop: 0,
                        marginBottom: 15,
                      }}
                      radioGroupSubStyle={{
                        marginBottom: 10,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20,
                      }}
                      radioChange={(value) => this.selectChange(value, "LOG10")}
                    />
                  </div>
                </Panel>

                <Panel
                  // className="header-new-location-set"
                  className={`isShow ${
                    plot_type === "density" ? "hide" : "header-new-location-set"
                  }`}
                  key="assistSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="辅助设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    阈值线
                  </div>
                  <InputAddComponent
                    labelName="阈值"
                    tooltipHintStatus={true}
                    title="最多支持添加5条阈值线"
                    value={thresholdDetails}
                    plusStatus={true}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 180,
                      marginLeft: 15,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    disabled={threshold.length >= 5 ? true : false}
                    onChange={(e) =>
                      this.inputChange(e.target.value, "thresholdDetails")
                    }
                    onPlusClick={this.addLine}
                  />
                  <BlankComponent
                    labelName="阈值线"
                    labelNameStyle={{
                      marginRight: 62,
                    }}
                    blackArr={threshold}
                    deleteClick={(index) => this.deleteClick(index)}
                  />
                  <CustomColorComponent
                    colorBg={threshold_col}
                    labelName="颜色"
                    colorClass="manhattan-threshold-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 5,
                      marginBottom: 10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                  <InputAddonComponent
                    labelName="线条粗细"
                    value={threshold_lwd}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 20,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[1-10],默认值2"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "threshold_lwd")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "threshold_lwd")
                    }
                  />
                  <LineStyleComponent
                    lineShapeArr={lineShapeArr}
                    value={threshold_lty}
                    lineStyleBox={{ paddingLeft: 5, marginBottom: 20 }}
                    labelNameStyle={{
                      marginRight: 45,
                    }}
                    selectStyle={{
                      width: 210,
                    }}
                    selectImgStyle={{ width: 180 }}
                    selectChange={(value) =>
                      this.selectChange(value, "threshold_lty")
                    }
                  />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    显著点
                  </div>
                  <SingleCheckbox
                    labelName="突出显示"
                    checkedName="显示"
                    checked={amplify}
                    labelNameStyle={{
                      marginRight: 18,
                      paddingLeft: 0,
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "amplify")
                    }
                  />
                  <div className={`isShow ${amplify ? "" : "hide"}`}>
                    <SelectInputComponent
                      selectValue={signal_pch}
                      inputValue={signal_cex}
                      labelName="散点样式"
                      placeholder="取值范围[1,5]"
                      selectArr={markersArr}
                      selectInputBox={{
                        paddingLeft: 5,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                      }}
                      selectStyle={{
                        width: 75,
                      }}
                      inputStyle={{
                        width: 122,
                      }}
                      selectChange={(value) =>
                        this.selectChange(value, "signal_pch")
                      }
                      inputChange={(e) =>
                        this.inputChange(e.target.value, "signal_cex")
                      }
                      onBlur={(e) =>
                        this.blurChange(e.target.value, "signal_cex")
                      }
                    />
                    <CustomColorComponent
                      colorBg={signal_col}
                      labelName="颜色"
                      colorClass="manhattan-signal_col-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 5,
                        marginBottom: 20,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 15,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 0,
                        background: "#fff",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    高亮点
                  </div>
                  <RadioWordwrap
                    value={add_method}
                    labelName="添加方式"
                    radioArr={addhighlightArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 0,
                      marginBottom: 15,
                    }}
                    radioGroupSubStyle={{
                      marginBottom: 10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "add_method")
                    }
                  />

                  {add_method == "text" && (
                    <div className="manhattan-add-highlight-box">
                      <div className="manhattan-text-box">
                        <div className="manhattan-text-title-box">选择散点</div>

                        <Input
                          value={highlightDetails}
                          className="manhattan-title-input-style"
                          onChange={this.inputScatter}
                          placeholder="请输入要高亮的散点"
                        />

                        <div onClick={this.addScatter}>
                          <IconFont
                            icon="icon-add_group"
                            style={{
                              fontSize: "25px",
                              marginLeft: "7px",
                              cursor: "pointer",
                            }}
                          />
                        </div>
                      </div>
                      <div className="manhattan-highlight-box">
                        <div className="manhattan-text-title-box">高亮散点</div>
                        <div className="manhattan-highlight-list-container">
                          {highlight.length > 0 &&
                            highlight.map((item, index) => {
                              return (
                                <div
                                  className="highlight-list-box"
                                  key={item}
                                >
                                  <div className="highlight-list">{item}</div>
                                  <div
                                    onClick={() => {
                                      this.highDeleteClick(index);
                                    }}
                                  >
                                    <IconFont icon="icon-delete" />
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  )}

                  {add_method == "textArea" && (
                    <div className="manhattan-textArea-box">
                      <div className="manhattan-textArea-inpuBox"></div>
                      <Input.TextArea
                        value={highlight}
                        onChange={this.inputChangeScatter}
                        placeholder={`一行一个ID,如下：\nScatter1\nScatter2\nScatter3`}
                        style={{ height: "120px", width: "215px" }}
                        className="manhattan-textArea-input"
                      />
                    </div>
                  )}

                  {add_method == "file" && (
                    <div>
                      <div className="manhattan-file-box">
                        <div className="manhattan-file-inputBox"></div>

                        <Upload {...uploadProps}>
                          <Button icon="upload">上传文件</Button>
                        </Upload>
                      </div>
                      <div>
                        <Input
                          // value={highlight}
                          value={highlight_str}
                          disabled={true}
                          style={{
                            width: "210px",
                            marginLeft: "110px",
                            marginTop: "20px",
                          }}
                          placeholder="文件路径"
                        />
                      </div>
                    </div>
                  )}

                  <SelectInputComponent
                    selectValue={highlight_pch}
                    inputValue={highlight_cex}
                    labelName="散点样式"
                    placeholder="取值范围[0.5,5]"
                    selectArr={markersArr}
                    selectInputBox={{
                      paddingLeft: 5,
                      marginBottom: 25,
                      marginTop: 20,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                    }}
                    selectStyle={{
                      width: 75,
                    }}
                    inputStyle={{
                      width: 122,
                    }}
                    selectChange={(value) =>
                      this.selectChange(value, "highlight_pch")
                    }
                    inputChange={(e) =>
                      this.inputChange(e.target.value, "highlight_cex")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "highlight_cex")
                    }
                  />
                  <CustomColorComponent
                    colorBg={highlight_col}
                    labelName="颜色"
                    colorClass="manhattan-highlight_col-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 5,
                      marginBottom: 20,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                  <div
                    className={`isShow ${
                      plot_type === "manhattan" ? "" : "hide"
                    }`}
                  >
                    <SingleCheckbox
                      labelName="名称显示"
                      checkedName="显示"
                      checked={show_highlight_text}
                      labelNameStyle={{
                        marginRight: 18,
                        paddingLeft: 0,
                      }}
                      singleBoxStyle={{
                        marginTop: 10,
                        marginBottom: 20,
                      }}
                      checkedChange={(e) =>
                        this.selectChange(
                          e.target.checked,
                          "show_highlight_text"
                        )
                      }
                    />
                    <div
                      className={`isShow ${show_highlight_text ? "" : "hide"}`}
                    >
                      <InputAddonComponent
                        labelName="名称字号"
                        value={highlight_text_cex}
                        inputAddonStyle={{
                          paddingLeft: 5,
                          marginTop: 10,
                          marginBottom: 10,
                        }}
                        inputStyle={{
                          width: 210,
                          marginLeft: 2,
                        }}
                        labelNameStyle={{
                          marginRight: 15,
                          display: "block",
                          width: 86,
                        }}
                        placeholder="取值范围[0.5-5],默认值2"
                        onChange={(e) =>
                          this.inputChange(e.target.value, "highlight_text_cex")
                        }
                        onBlur={(e) =>
                          this.blurChange(e.target.value, "highlight_text_cex")
                        }
                      />
                      <CustomColorComponent
                        colorBg={highlight_text_col}
                        labelName="名称颜色"
                        colorClass="manhattan-highlight_text_col-color"
                        customColorStyle={{
                          marginTop: 25,
                          paddingLeft: 5,
                          marginBottom: 20,
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 15,
                        }}
                        customTemplatStyle={{
                          width: 210,
                          marginLeft: 0,
                          background: "#fff",
                        }}
                      />
                    </div>
                  </div>
                </Panel>

                <Panel
                  // className="header-new-location-set"
                  className={`isShow ${
                    plot_type === "circular"
                      ? "hide"
                      : "header-new-location-set"
                  }`}
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    文本样式
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入图表的主标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />
                  <SelectComponent
                    labelName="样式"
                    value={main_title_font}
                    selectArr={titlefontdArr}
                    selectChange={(value) =>
                      this.selectChange(value, "main_title_font")
                    }
                    selectStyle={{
                      marginLeft: 15,
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 5,
                    }}
                    labelNameStyle={{
                      marginRight: 60,
                    }}
                  />
                  <InputAddonComponent
                    labelName="字号"
                    value={main_title_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 10,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[0.5-5],默认值3"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "main_title_fontsize")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  // className={`isShow ${
                  //   plot_type === "manhattan"
                  //     ? "header-new-location-set"
                  //     : "hide"
                  // }`}
                  key="YSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="Y轴设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div
                    className={`isShow ${
                      plot_type === "manhattan" ? "" : "hide"
                    }`}
                  >
                    <InputAddonComponent
                      labelName="标题"
                      value={y_title}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 10,
                        marginBottom: 24,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 2,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                        display: "block",
                        width: 86,
                      }}
                      placeholder="请输入图表的主标题"
                      onChange={(e) =>
                        this.inputChange(e.target.value, "y_title")
                      }
                    />
                    <InputAddonComponent
                      labelName="标题字号"
                      value={y_title_fontsize}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 20,
                        marginBottom: 10,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 2,
                      }}
                      labelNameStyle={{
                        marginRight: 15,
                        display: "block",
                        width: 86,
                      }}
                      placeholder="取值范围[0.5-5],默认值2"
                      onChange={(e) =>
                        this.inputChange(e.target.value, "y_title_fontsize")
                      }
                      onBlur={(e) =>
                        this.blurChange(e.target.value, "y_title_fontsize")
                      }
                    />
                  </div>

                  <InputAddonComponent
                    labelName="标签字号"
                    value={axislabel_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 10,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[0.5-5],默认值1.5"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "axislabel_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "axislabel_fontsize")
                    }
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateFn}
                updateState={updateState}
                updateTxt={updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
