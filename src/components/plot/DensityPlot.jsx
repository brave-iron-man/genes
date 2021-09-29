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
const gridsizeRe = /^([1-9][0-9]*)?$/;
const alphaRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const bwJustRe = /^(([0-4](\.|(\.\d{0,1})?))|5)?$/;
const linewidthRe = /^(([0-2](\.|(\.\d{0,1})?))|3)?$/;
const densityImg = require("./../../image/density_data.svg");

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

const multipleArr = [
  {
    icon: "icon-g_density_stratification",
    iconActive: "icon-density_stratification",
    value: "layer",
    title: "分层"
  },
  {
    icon: "icon-g_density_packing",
    iconActive: "icon-density_packing",
    value: "stack",
    title: "堆叠"
  },

  {
    icon: "icon-g_density_percentage",
    iconActive: "icon-density_percentage",
    value: "fill",
    title: "百分比"
  }
];

const logScale = [
  {
    name: "无",
    value: "null"
  },
  {
    name: "log10",
    value: "10"
  }
];

const logScaleObj = {
  null: null,
  10: 10
};

const linestyleArr = [
  {
    name: (
      <img
        src={require("./../../image/plot_line.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "solid"
  },
  {
    name: (
      <img src={require("./../../image/plot_dot.svg")} style={{ width: 180 }} />
    ),
    value: "dotted"
  },
  {
    name: (
      <img
        src={require("./../../image/plot_spacing.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "dashed"
  },
  {
    name: (
      <img
        src={require("./../../image/long_dash.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "dashdot"
  }
];

// const styleArr = ["ticks", "white", "dark", "whitegrid", "darkgrid"];

const blurObj = {
  gridsize: 200,
  alpha: 0.6,
  linewidth: 1,
  bw_adjust: 1
};
export default class DensityPlot extends Component {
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
    plot_data: [],
    plotImg: "",
    downloadUrl: {},
    submitStatus: false,

    color: "#2e9ec7",
    palette: "tab20",
    linewidth: 1,
    linestyle: "solid",
    log_scale: null,
    bw_adjust: 1,
    shade: true,
    cumulative: false,
    gridsize: 200,
    alpha: 0.6,
    // style: "ticks",
    multiple: "layer",

    title: "",
    title_font: "Arial",
    title_fontsize: 14,
    title_color: "#000000",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 12,
    x_title_color: "#000000",

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("DensityPlot")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("DensityPlot"))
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
    sessionStorage.removeItem("DensityPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.density_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default" || type === "reset") {
            const tableObj = columnsData(data.input_demo);
            obj = {
              submitState: 0,
              downloadUrl: {
                ...data.output_demo
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.input_demo.show_data,
              plot_file_path: data.input_demo.path
            };
            if (type === "default") {
              obj.plotImg =
                data.output_demo.png.preview +
                "?random=" +
                new Date().getTime();
            }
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
    handleFetchPostJson(api.density_preveiw, {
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
              plot_data: data.data_file.show_data,
              plot_file_path: data.data_file.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
              submitStatus:
                data.data_file.show_data.length &&
                data.data_file.show_data[0].length !== 1
                  ? true
                  : false
            },
            () => {
              sessionStorage.setItem("DensityPlot", JSON.stringify(this.state));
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
    const { loading, plot_data, submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (this.condition()) return;
    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.density, {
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
            submitStatus: true,
            downloadUrl: {
              ...data.plot_data
            },
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime(),
            submitStatus:
              plot_data.length && plot_data[0].length !== 1 ? true : false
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
              sessionStorage.setItem("DensityPlot", JSON.stringify(this.state));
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
    const { project_id, loading } = this.state;
    if (!project_id || loading) return;
    if (this.condition()) return;
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中.."
    });
    handleFetchPut(api.density, {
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
              sessionStorage.setItem("DensityPlot", JSON.stringify(this.state));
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

  condition = () => {
    let { bw_adjust, linewidth, gridsize, alpha } = this.state;
    if (bw_adjust < 0.5) {
      message.warning("请输入正确的平滑度！");
      return true;
    } else if (linewidth < 1) {
      message.warning("请输入正确的线条粗细！");
      return true;
    } else if (gridsize < 3) {
      message.warning("请输入正确的统计点数！");
      return true;
    } else if (!alpha) {
      message.warning("请输入透明度！");
      return true;
    }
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
      this.sampleFn("reset");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    this.setState({
      [name]: name === "log_scale" ? logScaleObj[value] : value
    });
  };

  inputChange = (value, name) => {
    if (name === "alpha") {
      if (!alphaRe.test(value)) return;
    } else if (name === "linewidth") {
      if (!linewidthRe.test(value)) return;
    } else if (name == "gridsize") {
      if (!gridsizeRe.test(value)) return;
    } else if (name === "bw_adjust") {
      if (!bwJustRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputBlur = (value, type) => {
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
        this.bindColpickMethods("#chartSet-palette-color", "chartSet", "color");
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
      plot_data,
      submitStatus,

      ...other
    } = this.state;
    return {
      ...other,
      gridsize: Number(other.gridsize),
      alpha: Number(other.alpha),
      linewidth: Number(other.linewidth),
      bw_adjust: Number(other.bw_adjust),
      title_fontsize: Number(other.title_fontsize),
      x_title_size: Number(other.x_title_size),
      y_title_size: Number(other.y_title_size)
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

      // style,
      color,
      multiple,
      log_scale,
      cumulative,
      linewidth,
      bw_adjust,
      gridsize,
      palette,
      alpha,
      shade,
      linestyle,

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
              title="密度图"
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
                      width: "75%"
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
              modalStyle={{
                marginBottom: 15
              }}
              img={densityImg}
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

                  <CustomColorComponent
                    colorBg={color}
                    labelName="颜色"
                    colorClass="chartSet-palette-color"
                    customColorStyle={{
                      display: submitStatus ? "none" : "flex",
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />

                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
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
                      marginTop: -6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图形样式"
                    iconArr={multipleArr}
                    checkedValue={multiple}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 10
                    }}
                    iconStyle={{
                      fontSize: 40
                    }}
                    iconContainerStyle={{
                      // marginBottom: 15,
                      marginRight: 24
                    }}
                    multiCheckedIconStyle={{
                      display: submitStatus ? "flex" : "none",
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "multiple")
                    }
                  />
                  {/* <SelectComponent
                    labelName="图表风格"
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
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "style")}
                  /> */}
                  <SingleCheckbox
                    labelName="填充"
                    checkedName="显示"
                    checked={shade}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "shade")
                    }
                  />
                </Panel>
                <Panel
                  key="dataSet"
                  header={
                    <TooltipComponent content="数据设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <RadioWordwrap
                    value={JSON.stringify(log_scale)}
                    labelName="数据处理"
                    radioArr={logScale}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "log_scale")}
                  />
                  <InputAddonComponent
                    inputValue={gridsize}
                    labelName="统计点数"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "gridsize")}
                    onChange={e => this.inputChange(e.target.value, "gridsize")}
                    placeholder="默认值为200，最小值为3"
                  />
                  <SingleCheckbox
                    labelName="累计分布"
                    checkedName="显示"
                    checked={cumulative}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "cumulative")
                    }
                  />
                </Panel>
                <Panel
                  key="lineSet"
                  header={
                    <TooltipComponent content="线条设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectComponent
                    labelName="线条样式"
                    value={linestyle}
                    selectArr={linestyleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "linestyle")
                    }
                  />
                  <InputAddonComponent
                    inputValue={linewidth}
                    labelName="线条粗细"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "linewidth")}
                    onChange={e =>
                      this.inputChange(e.target.value, "linewidth")
                    }
                    placeholder="默认值为1，区间为[1-3]"
                  />
                  <InputAddonComponent
                    inputValue={bw_adjust}
                    labelName="平滑度"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "bw_adjust")}
                    onChange={e =>
                      this.inputChange(e.target.value, "bw_adjust")
                    }
                    placeholder="默认值为5，区间为[0.5-5]"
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
