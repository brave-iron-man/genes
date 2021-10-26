import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

import { gradualColor, dispersedColor } from "../../utils/tableMethods";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
const lRe = /^([1-4](\.|(\.[0-9])?)|5)?$/;
const sRe = /^([1-9]|[1-4][0-9]?(\.|(\.[0-9])?)|50)?$/;
const xRe = /^([1-9][0-9]*)?$/;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;

const lineRegImg = require("./../../image/show_zuhe.svg");

const dispersedGradual = [
  {
    name: "离散型",
    value: "离散型"
  },
  ...dispersedColor,
  {
    name: "渐变型",
    value: "渐变型"
  },
  ...gradualColor
];

const ciArr = [
  {
    name: "无",
    value: "null"
  },
  {
    name: "0.95",
    value: "95"
  },
  {
    name: "0.99",
    value: "99"
  }
];
const markersArr = [
  {
    name: <IconFont icon="icon-o" style={{ color: "#aaa" }} />,
    value: "o"
  },
  {
    name: <IconFont icon="icon-T" style={{ color: "#aaa" }} />,
    value: "" ^ ","
  },
  {
    name: <IconFont icon="icon-S" style={{ color: "#aaa" }} />,
    value: "s"
  },
  {
    name: <IconFont icon="icon-F" style={{ color: "#aaa" }} />,
    value: "p"
  },
  {
    name: <IconFont icon="icon-P" style={{ color: "#aaa" }} />,
    value: "*"
  },
  {
    name: <IconFont icon="icon-icon-test" style={{ color: "#aaa" }} />,
    value: "+"
  },
  {
    name: <IconFont icon="icon-L" style={{ color: "#aaa" }} />,
    value: "d"
  }
];
const styleArr = ["ticks", "white", "dark", "whitegrid", "darkgrid"];

const blurObj = {
  s: 5,
  // x_bins: 20,
  alpha: 0.8,
  linewidth: 1
};
export default class LineRegPlot extends Component {
  state = {
    tab: 0,
    error: "",
    updateState: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    tableVisible: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",

    columns: [],
    dataSource: [],
    plotImg: "",
    downloadUrl: {},
    submitStatus: true,
    groupShow: false,

    palette: "Set1",
    style: "ticks",
    scatter_color: "#eb7e10",
    x_bins: null,
    markers: "o",
    s: 6,
    alpha: 1,
    line_color: "#11489c",
    linewidth: 1,
    ci: null,
    group_show: false,
    legend_show: false,

    title: "",
    title_font: "Arial",
    title_fontsize: 14,
    title_color: "#756d75",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 10,
    x_title_color: "#756d75",

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 10,
    y_title_color: "#756d75"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("LineRegPlot")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("LineRegPlot"))
      });
    } else {
      this.sampleFn("default");
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("LineRegPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.linereg_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input_demo);
            obj = {
              submitState: 0,
              downloadUrl: {
                ...data.output_demo
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input_demo.path,
              plot_data: data.input_demo.show_data,
              plotImg:
                data.output_demo.png.preview + "?random=" + new Date().getTime()
            };
          }
          obj.sample_path = data.input_demo.path;
          this.setState(obj);
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_data: data.show_data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_data: data.show_data,
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.linereg_preveiw, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 2,
              downloadUrl: {
                ...data.plot_data
              },
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plot_data: data.data_file.show_data,
              groupShow: data.plot_data.group_show,
              submitStatus:
                data.data_file.show_data.length &&
                data.data_file.show_data[0].length !== 2
                  ? true
                  : false,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              sessionStorage.setItem("LineRegPlot", JSON.stringify(this.state));
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { loading, plot_data, group_show, submitState, plot_file_path } =
      this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.linereg, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            downloadUrl: {
              ...data.plot_data
            },
            groupShow: group_show,
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime(),
            submitStatus:
              plot_data.length && plot_data[0].length !== 2 ? true : false
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("LineRegPlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, group_show, loading, linewidth, alpha, s } = this.state;
    if (!project_id || loading) return;
    if (!s) {
      message.warning("散点大小！");
      return;
    }
    // else if (!alpha) {
    //   message.warning("散点透明度！");
    //   return;
    // }
    else if (!linewidth) {
      message.warning("回归线粗细！");
      return;
    }
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中.."
    });
    handleFetchPut(api.linereg, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            downloadUrl: {
              ...data.plot_data
            },
            groupShow: group_show,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          });
          message.success("更新成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
            updateState: 2,
            updateTxt: "更新绘图"
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("LineRegPlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          loading: false
        });
        message.error("更新失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    if (name === "x_bins") {
      if (!xRe.test(value)) return;
    }
    this.setState({
      [name]: name === "ci" ? JSON.parse(value) : value
    });
  };

  inputChange = (value, name) => {
    if (name === "s") {
      if (!sRe.test(value)) return;
    } else if (name === "linewidth") {
      if (!lRe.test(value)) return;
    } else if (name === "alpha") {
      if (!opacityRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputBlur = (value, type) => {
    // if (type === "x_bins" && value < 2) {
    //   this.setState({
    //     [type]: blurObj[type]
    //   });
    // } else
    if (!this.state[type]) {
      this.setState({
        [type]: blurObj[type]
      });
    }
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-scatter-color",
          "chartSet",
          "scatter_color"
        );
        this.bindColpickMethods(
          "#chartSet-line-color",
          "chartSet",
          "line_color"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_title_color"
        );
      });
    }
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
          [name]: "#" + hex
        });
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    let { downloadUrl } = this.state;
    if (!downloadUrl[type]) {
      message.warning("暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      loading,
      columns,
      plotImg,
      cloudFile,
      updateTxt,
      submitTxt,
      plot_data,
      project_id,
      dataSource,
      submitState,
      updateState,
      tableVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      downloadUrl,
      submitStatus,
      groupShow,

      ...other
    } = this.state;
    return {
      ...other,
      s: Number(other.s),
      alpha: Number(other.alpha),
      linewidth: Number(other.linewidth),
      x_bins: other.x_bins ? Number(other.x_bins) : null
    };
  };

  render() {
    const {
      tab,
      error,
      loading,
      submitTxt,
      updateTxt,
      sample_path,
      uploadState,
      updateState,
      submitState,
      tableVisible,
      isFontweight,
      plot_file_path,

      plotImg,
      columns,
      dataSource,
      groupShow,

      palette,
      style,
      scatter_color,
      x_bins,
      markers,
      s,
      alpha,
      line_color,
      linewidth,
      ci,
      group_show,
      legend_show,

      title,
      title_font,
      title_fontsize,
      title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,

      submitStatus
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="线性回归图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-diagram"
                className="pci-img-diagram"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  textAlign: "center"
                }}
              >
                <Spin
                  tip="正在加载中..."
                  spinning={loading}
                  wrapperClassName="spin-loading-lollipop"
                >
                  <Zmage
                    src={plotImg}
                    style={{
                      width: submitStatus ? (groupShow ? "80%" : "65%") : "65%"
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin>
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={true}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
              onCancel={() => this.selectChange(true, "tableVisible")}
            />
            <TableModal
              title="示例数据"
              img={lineRegImg}
              modalStyle={{
                marginBottom: 15
              }}
              visible={tableVisible}
              imgStyle={{ width: "inherit" }}
              modalClass="table-modal-style--width"
              onCancel={() => this.selectChange(false, "tableVisible")}
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectIconColumnStyle
                    colorsArr={dispersedGradual}
                    value={palette}
                    labelName="图表颜色"
                    selectChartChange={value =>
                      this.selectChange(value, "palette")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectBoxStyle={{
                      display: submitStatus ? "flex" : "none",
                      marginTop: 0,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210
                    }}
                  />

                  <SelectComponent
                    labelName="图表样式"
                    value={style}
                    selectArr={styleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: submitStatus ? 25 : 0,
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "style")}
                  />
                  <SingleCheckbox
                    labelName="分组展示"
                    checkedName="分离"
                    checked={group_show}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      display: submitStatus ? "flex" : "none",
                      marginTop: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "group_show")
                    }
                  />
                  <SingleCheckbox
                    labelName="图例"
                    checkedName="显示"
                    checked={legend_show}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      display: submitStatus ? "flex" : "none",
                      marginTop: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "legend_show")
                    }
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    散点设置
                  </div>
                  <CustomColorComponent
                    colorBg={scatter_color}
                    labelName="颜色"
                    colorClass="chartSet-scatter-color"
                    customColorStyle={{
                      display: submitStatus ? "none" : "flex",
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <InputAddonComponent
                    inputValue={x_bins}
                    labelName="数量"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 35,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    // onBlur={e => this.inputBlur(e.target.value, "x_bins")}
                    onChange={e => this.selectChange(e.target.value, "x_bins")}
                    placeholder="默认所有"
                  />
                  <SelectComponent
                    labelName="形状"
                    value={markers}
                    selectArr={markersArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 0
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    selectChange={value => this.selectChange(value, "markers")}
                  />
                  <NodeSizeInput
                    endMax={50}
                    step={0.1}
                    startMin={1}
                    sliderMin={1}
                    sliderMax={50}
                    labelName="大小"
                    sliderValue={Number(s)}
                    sliderChange={value =>
                      this.selectChange(value, "s", "slider")
                    }
                    inputValue={s.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "s");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "s", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                      marginTop: -6,
                      paddingLeft: 10
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    // startMin={0.1}
                    // sliderMin={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(alpha)}
                    sliderChange={value =>
                      this.selectChange(value, "alpha", "slider")
                    }
                    inputValue={alpha.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "alpha");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "alpha", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                      marginTop: -6,
                      paddingLeft: 10
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />

                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    回归线设置
                  </div>
                  <CustomColorComponent
                    colorBg={line_color}
                    labelName="颜色"
                    colorClass="chartSet-line-color"
                    customColorStyle={{
                      display: submitStatus ? "none" : "flex",
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <NodeSizeInput
                    endMax={5}
                    step={0.1}
                    startMin={1}
                    sliderMin={1}
                    sliderMax={5}
                    labelName="粗细"
                    sliderValue={Number(linewidth)}
                    sliderChange={value =>
                      this.selectChange(value, "linewidth", "slider")
                    }
                    inputValue={linewidth.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "linewidth");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "linewidth", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                      marginTop: -6,
                      paddingLeft: 10
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    置信度设置
                  </div>
                  <RadioWordwrap
                    value={JSON.stringify(ci)}
                    labelName="置信度"
                    radioArr={ciArr}
                    radioStyle={{
                      paddingLeft: 35,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    radioChange={value => this.selectChange(value, "ci")}
                  />
                </Panel>

                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={title}
                    colorBg={title_color}
                    sizeValue={title_fontsize}
                    familyValue={title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "title_fontsize" : "title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyArr={familyStaticArr}
                    familyValue={x_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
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
