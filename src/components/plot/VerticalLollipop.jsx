import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "./../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  discreteColors_first,
  discreteColors_second
} from "../../utils/colorsSet";
import {
  storageFn,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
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
  MultiCheckedIconComponent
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
const sizeRe = /^(([0-1](\.?|\.[0-9]?))|2)?$/;
const bottomRe = /^((0|[1-9][0-9]*)(\.|(\.\d{0,2})?))?$/;
const markersizeRe = /^(([1-9]|([1-2][0-9]?))(\.?|(\.[0-9]?))|30)?$/;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

const rotateArr = [-90, -60, -45, 0, 45, 60, 90];
const fontSizeArr = [5, 6, 7, 8, 9, 10, 11, 12];
const fontFamilyArr = ["Arial", "Times New Roman", "宋体", "黑体", "simhei"];
const ascendingKeyBool = {
  true: 2,
  false: 1,
  null: 0
};
const ascendingKeyNumber = {
  2: true,
  1: false,
  0: null
};
const ascendingArr = [
  {
    name: "升序",
    value: 2
  },
  {
    name: "降序",
    value: 1
  },
  {
    name: "不排序",
    value: 0
  }
];
const locArr = [
  {
    name: "左对齐",
    value: "left"
  },
  {
    name: "居中",
    value: "center"
  },
  {
    name: "右对齐",
    value: "right"
  }
];

const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-o"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "o"
  },
  {
    name: (
      <IconFont
        icon="icon-T"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "^"
  },
  {
    name: (
      <IconFont
        icon="icon-S"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "s"
  },
  {
    name: (
      <IconFont
        icon="icon-F"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "p"
  },
  {
    name: (
      <IconFont
        icon="icon-P"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "*"
  },
  {
    name: (
      <IconFont
        icon="icon-icon-test"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "+"
  },
  {
    name: (
      <IconFont
        icon="icon-L"
        style={{ color: "#ccc", fontSize: 16, marginLeft: 2 }}
      />
    ),
    value: "D"
  }
];

const lineShapeStatic = [
  {
    value: "solid",
    name: (
      <img
        src={require("../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "dashed",
    name: (
      <img
        src={require("../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "dotted",
    name: <img src={require("../../image/point.png")} style={{ width: 180 }} />
  },
  {
    value: "dashdot",
    name: (
      <img src={require("../../image/dash_dot.png")} style={{ width: 180 }} />
    )
  }
];

export default class VerticalLollipop extends Component {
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
    bottomMax: 0,
    bottomStatus: false,

    sort: false,
    ascending: null,

    markercolor: "#3da9fc",
    marker: "o",
    markersize: 15,
    markeredgecolor: "#094067",
    markeredgewidth: 1.2,

    stems_color: "#969696",
    stems_linestyle: "solid",
    linewidth: 1,

    // baseline: false,
    bottom: 0,
    base_color: "#fcb081",
    base_linestyle: "solid",
    base_linewidth: 1.5,

    loc: "center",
    title: "Main Title",
    title_font: "Arial",
    title_fontsize: 12,
    title_color: "#000000",

    x_title: "X Title",
    x_font: "Arial",
    x_fontsize: 12,
    x_color: "#000000",
    xlabel_rotation: 0,
    xlabel_fontsize: 10,
    xlabel_color: "#000000",
    xlabel_font: "Arial",

    y_title: "Y Title",
    y_font: "Arial",
    y_fontsize: 12,
    y_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("VerticalLollipop")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("VerticalLollipop"))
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
    sessionStorage.removeItem("VerticalLollipop");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.verpop_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input_demo);
            obj = {
              downloadUrl: {
                ...data.output_demo
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input_demo.path,
              plotImg:
                data.output_demo.png.preview + "?random=" + new Date().getTime()
            };
            this.getBottomMax(tableObj.data);
          }
          obj.submitState = 0;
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
            bottomStatus: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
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
            bottomStatus: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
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
    handleFetchPostJson(api.verpop_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.getBottomMax(dataObj.data);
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
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              sessionStorage.setItem(
                "VerticalLollipop",
                JSON.stringify(this.state)
              );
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
    const { submitState, plot_file_path, loading, dataSource, bottomStatus } =
      this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (this.paramsCondition()) {
      return;
    }

    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    if (bottomStatus) {
      this.getBottomMax(dataSource);
    }

    handleFetchPostJson(api.verpop, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg(),
        ...this.numberParams()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            bottomStatus: false,
            downloadUrl: {
              ...data.plot_data
            },
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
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
              sessionStorage.setItem(
                "VerticalLollipop",
                JSON.stringify(this.state)
              );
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
    if (!project_id || loading || this.paramsCondition()) return;
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(api.verpop, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg(),
        ...this.numberParams()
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
              sessionStorage.setItem(
                "VerticalLollipop",
                JSON.stringify(this.state)
              );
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

  numberParams = () => {
    let { bottom, linewidth, markersize, base_linewidth, markeredgewidth } =
      this.state;
    return {
      bottom: Number(bottom),
      linewidth: Number(linewidth),
      markersize: Number(markersize),
      base_linewidth: Number(base_linewidth),
      markeredgewidth: Number(markeredgewidth)
    };
  };

  paramsCondition = () => {
    let { markersize, markeredgewidth, linewidth, bottom, base_linewidth } =
      this.state;
    if (!markersize) {
      message.warning("请输入端点大小！");
      return true;
    } else if (!markeredgewidth) {
      message.warning("请输入端点边缘粗细！");
      return true;
    } else if (!linewidth) {
      message.warning("请输入线条粗细！");
      return true;
    } else if (!bottom && bottom !== 0) {
      message.warning("请输入基准线！");
      return true;
    } else if (!base_linewidth) {
      message.warning("请输入基准线粗细！");
      return true;
    }
  };

  getBottomMax = arr => {
    if (Object.prototype.toString.call(arr) !== "[object Array]") return 0;
    let max = 0;
    arr.forEach(item => {
      if (item.Values > max) {
        max = Number(item.Values);
      }
    });
    this.setState({
      bottomMax: Math.ceil(max)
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
    if (name === "ascending") {
      this.setState({
        sort: !!value,
        ascending: ascendingKeyNumber[value]
      });
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  inputChange = (value, name) => {
    if (name === "markersize") {
      if (!markersizeRe.test(value)) return;
    } else if (
      name === "markeredgewidth" ||
      name === "linewidth" ||
      name === "base_linewidth"
    ) {
      if (!sizeRe.test(value)) return;
    } else if (name === "bottom") {
      if (!(bottomRe.test(value) && value <= this.state.bottomMax)) return;
    }
    this.setState({
      [name]: value
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("markerSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#markerSet-marker-color",
          "markerSet",
          "markercolor"
        );
        this.bindColpickMethods(
          "#markerSet-markeredge-color",
          "markerSet",
          "markeredgecolor"
        );
      });
    }
    if (key.includes("lineSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#lineSet-stems-color",
          "lineSet",
          "stems_color"
        );
      });
    }
    if (key.includes("baseSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#baseSet-base-color", "baseSet", "base_color");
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
        this.bindColpickMethods("#xAxisSet-title-color", "xAxisSet", "x_color");
        this.bindColpickMethods(
          "#xAxisSet-text-color",
          "xAxisSet",
          "xlabel_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#yAxisSet-title-color", "yAxisSet", "y_color");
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
      dirArr,
      iconArr,
      loading,
      columns,
      plotImg,
      bottomMax,
      plot_data,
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
      bottomStatus,
      plot_file_path,
      downloadUrl,

      ...other
    } = this.state;
    return {
      ...other,
      x_fontsize: Number(other.x_fontsize),
      y_fontsize: Number(other.y_fontsize),
      title_fontsize: Number(other.title_fontsize),
      xlabel_fontsize: Number(other.xlabel_fontsize),
      xlabel_rotation: Number(other.xlabel_rotation)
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
      bottomMax,

      sort,
      ascending,

      markercolor,
      marker,
      markersize,
      markeredgecolor,
      markeredgewidth,

      stems_color,
      stems_linestyle,
      linewidth,

      // baseline,
      bottom,
      base_color,
      base_linestyle,
      base_linewidth,

      title,
      loc,
      title_font,
      title_fontsize,
      title_color,

      x_title,
      x_font,
      x_fontsize,
      x_color,
      xlabel_rotation,
      xlabel_fontsize,
      xlabel_color,
      xlabel_font,

      y_title,
      y_font,
      y_fontsize,
      y_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="棒棒糖图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "absolute",
                  top: 20,
                  right: 9,
                  zIndex: 1,
                  display: plotImg.indexOf(".gif") === -1 ? "block" : "none"
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 52,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)",
                  overflow: "auto",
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
                      width: "70%"
                    }}
                    className="pci-box-diagram-zmage"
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
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
            />
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              visible={tableVisible}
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
                  <RadioWordwrap
                    value={ascendingKeyBool[ascending]}
                    labelName="排序方式"
                    radioArr={ascendingArr}
                    radioStyle={{
                      paddingLeft: 25
                    }}
                    radioGroupSubStyle={{
                      marginRight: 0
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "ascending")}
                  />
                </Panel>
                <Panel
                  key="markerSet"
                  header={
                    <TooltipComponent content="端点设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <CustomColorComponent
                    colorBg={markercolor}
                    labelName="颜色"
                    colorClass="markerSet-marker-color"
                    customColorStyle={{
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
                  <SelectComponent
                    labelName="形状"
                    value={marker}
                    selectArr={symbolArr}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210,
                      height: 32
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectChange={value => this.selectChange(value, "marker")}
                  />
                  <InputAddonComponent
                    labelName="大小"
                    value={markersize}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="取值范围[1-30]，默认值15"
                    onChange={e =>
                      this.inputChange(e.target.value, "markersize")
                    }
                  />
                  <CustomColorComponent
                    colorBg={markeredgecolor}
                    labelName="边缘颜色"
                    colorClass="markerSet-markeredge-color"
                    customColorStyle={{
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
                  <InputAddonComponent
                    labelName="边缘粗细"
                    value={markeredgewidth}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="取值范围[0-2]，默认值1.2"
                    onChange={e =>
                      this.inputChange(e.target.value, "markeredgewidth")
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
                  <CustomColorComponent
                    colorBg={stems_color}
                    labelName="颜色"
                    colorClass="lineSet-stems-color"
                    customColorStyle={{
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
                  <SelectComponent
                    labelName="样式"
                    value={stems_linestyle}
                    selectArr={lineShapeStatic}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210,
                      height: 32
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectChange={value =>
                      this.selectChange(value, "stems_linestyle")
                    }
                  />
                  <InputAddonComponent
                    labelName="粗细"
                    value={linewidth}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="取值范围[0-2]，默认值1"
                    onChange={e =>
                      this.inputChange(e.target.value, "linewidth")
                    }
                  />
                </Panel>
                <Panel
                  key="baseSet"
                  header={
                    <TooltipComponent
                      content="基准线设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  {/* <RadioWordwrap
                    value={direction}
                    labelName="基准线"
                    radioArr={dirArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    radioChange={value => this.selectChange(value, "direction")}
                  /> */}
                  <InputAddonComponent
                    labelName="基准线"
                    value={bottom}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder={`默认值0，最大值为${bottomMax}`}
                    onChange={e => this.inputChange(e.target.value, "bottom")}
                  />
                  <CustomColorComponent
                    colorBg={base_color}
                    labelName="颜色"
                    colorClass="baseSet-base-color"
                    customColorStyle={{
                      marginTop: 25,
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
                  <SelectComponent
                    labelName="样式"
                    value={base_linestyle}
                    selectArr={lineShapeStatic}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210,
                      height: 32
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectChange={value =>
                      this.selectChange(value, "base_linestyle")
                    }
                  />
                  <InputAddonComponent
                    labelName="粗细"
                    value={base_linewidth}
                    inputAddonStyle={{
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="取值范围[0-2]，默认值1.5"
                    onChange={e =>
                      this.inputChange(e.target.value, "base_linewidth")
                    }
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
                    familyArr={fontFamilyArr}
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
                  <RadioWordwrap
                    value={loc}
                    labelName="位置"
                    radioArr={locArr}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    radioGroupSubStyle={{
                      marginRight: 0
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "loc")}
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
                    familyArr={fontFamilyArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={x_title}
                    colorBg={x_color}
                    sizeValue={x_fontsize}
                    familyValue={x_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font = type === "size" ? "x_fontsize" : "x_font";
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
                  <ThemeSetRotateComponent
                    sizeArr={fontSizeArr}
                    familyArr={fontFamilyArr}
                    colorBg={xlabel_color}
                    sizeValue={xlabel_fontsize}
                    familyValue={xlabel_font}
                    rotateValue={xlabel_rotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "xlabel_fontsize"
                          : type === "family"
                          ? "xlabel_font"
                          : "xlabel_rotation";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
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
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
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
                    colorBg={y_color}
                    sizeValue={y_fontsize}
                    familyValue={y_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font = type === "size" ? "y_fontsize" : "y_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={fontFamilyArr}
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
