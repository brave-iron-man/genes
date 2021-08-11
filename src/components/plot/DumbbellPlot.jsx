import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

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
const opacityRe = /^((0(\.|(\.\d{0,2})?))|1)?$/;
const middleSizeRe = /^(([0-4](\.?|\.[0-9]?))|5)?$/;
const bigSizeRe =
  /^(([1-4]\d{0,2}(\.|(\.\d?))?)|([5-9][0-9]?(\.|(\.\d?))?)|500)?$/;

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

const markArr = [
  {
    name: "是",
    value: true
  },
  {
    name: "否",
    value: false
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
  // {
  //   name: (
  //     <IconFont
  //       icon="icon-triangle3"
  //       style={{ color: "#ccc", fontSize: 16, marginLeft: 4 }}
  //     />
  //   ),
  //   value: ">"
  // }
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

export default class DumbbellPlot extends Component {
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

    sort: true,
    ascending: true,

    marker: "o",
    markeralpha: 1,
    markersize: 100,
    markeredgewidth: 1,
    markercolor1: "#3da9fc",
    markercolor2: "#ff824d",
    markeredgecolor: "#094067",

    linealpha: 1,
    linewidth: 1,
    stems_linestyle: "solid",
    stems_linecolor: "#696969",

    mark: true,
    mark_group: "",
    mark_size: 200,
    mark_linewidth: 2,
    mark_edgewidth: 1,
    mark_linecolor: "#969696",
    mark_linestyle: "dashdot",
    mark_edgecolor: "#2b2b2b",

    loc: "center",
    title: "Main Title",
    title_font: "Arial",
    title_fontsize: 12,
    title_color: "#000000",

    x_font: "Arial",
    x_fontsize: 12,
    x_title: "X Title",
    x_color: "#000000",

    y_font: "Arial",
    y_fontsize: 12,
    y_title: "Y Title",
    y_color: "#000000",

    markGroup: [],
    markGroupOrigin: [],
    markGroupState: false
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("MatchstickPlot")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("MatchstickPlot"))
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
    sessionStorage.removeItem("MatchstickPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.dumbbell_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input_demo);
            const markGroup = this.markGroupFn(data.input_demo.show_data);
            obj = {
              markGroup,
              downloadUrl: {
                ...data.output_demo
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input_demo.path,
              mark_group: markGroup[0],
              plotImg:
                data.output_demo.png.preview + "?random=" + new Date().getTime()
            };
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
          const markGroupOrigin = this.markGroupFn(data.show_data);
          stateObj = {
            submitState: 0,
            markGroupOrigin,
            uploadState: true,
            markGroupState: true,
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
        const markGroupOrigin = this.markGroupFn(data.show_data);
        this.setState(
          {
            submitState: 0,
            markGroupOrigin,
            uploadState: true,
            isFontweight: true,
            markGroupState: true,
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
    handleFetchPostJson(api.dumbbell_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          const markGroup = this.markGroupFn(data.data_file.show_data);
          this.setState(
            {
              tab: 1,
              markGroup,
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
                "MatchstickPlot",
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
    let markObj = {};
    const {
      loading,
      submitState,
      plot_file_path,
      markGroupState,
      markGroupOrigin
    } = this.state;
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
    if (markGroupState) {
      markObj = {
        mark_group: markGroupOrigin[0]
      };
      this.setState({
        ...markObj,
        markGroupState: false,
        markGroup: markGroupOrigin
      });
    }

    handleFetchPostJson(api.dumbbell, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg(),
        ...this.numberParams(),
        ...markObj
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
            markGroupState: false,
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
                "MatchstickPlot",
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
    handleFetchPut(api.dumbbell, {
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
                "MatchstickPlot",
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
    let {
      linewidth,
      linealpha,
      mark_size,
      markersize,
      markeralpha,
      mark_linewidth,
      mark_edgewidth,
      markeredgewidth
    } = this.state;
    return {
      linewidth: Number(linewidth),
      linealpha: Number(linealpha),
      mark_size: Number(mark_size),
      markersize: Number(markersize),
      markeralpha: Number(markeralpha),
      mark_linewidth: Number(mark_linewidth),
      mark_edgewidth: Number(mark_edgewidth),
      markeredgewidth: Number(markeredgewidth)
    };
  };

  paramsCondition = () => {
    let {
      linewidth,
      linealpha,
      mark_size,
      markersize,
      markeralpha,
      mark_linewidth,
      mark_edgewidth,
      markeredgewidth
    } = this.state;

    if (!markeralpha) {
      message.warning("请输入端点透明度！");
      return true;
    } else if (!linealpha) {
      message.warning("请输入线条透明度！");
      return true;
    } else if (!markersize) {
      message.warning("请输入端点大小！");
      return true;
    } else if (!markeredgewidth) {
      message.warning("请输入端点边缘粗细！");
      return true;
    } else if (!linewidth) {
      message.warning("请输入线条粗细！");
      return true;
    } else if (!mark_size) {
      message.warning("请输入标记分组端点大小！");
      return true;
    } else if (!mark_linewidth) {
      message.warning("请输入标记分组线条粗细！");
      return true;
    } else if (!mark_edgewidth) {
      message.warning("请输入标记分组端点边缘粗细！");
      return true;
    }
  };

  // 标记组
  markGroupFn = arr => {
    if (Object.prototype.toString.call(arr) !== "[object Array]") return [];
    arr = arr.slice(1);
    let markGroup = [];
    arr.forEach(item => {
      markGroup.push(item[0]);
    });
    return markGroup;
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
    if (name === "markersize" || name === "mark_size") {
      if (!bigSizeRe.test(value)) return;
    } else if (
      name === "markeredgewidth" ||
      name === "linewidth" ||
      name === "mark_edgewidth"
    ) {
      if (!sizeRe.test(value)) return;
    } else if (name === "mark_linewidth") {
      if (!middleSizeRe.test(value)) return;
    } else if (name === "markeralpha" || name === "linealpha") {
      if (!opacityRe.test(value)) return;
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
          "#markerSet-markerleft-color",
          "markerSet",
          "markercolor1"
        );
        this.bindColpickMethods(
          "#markerSet-markerright-color",
          "markerSet",
          "markercolor2"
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
          "stems_linecolor"
        );
      });
    }
    if (key.includes("markSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#markSet-markedge-color",
          "markSet",
          "mark_edgecolor"
        );
        this.bindColpickMethods(
          "#markSet-markline-color",
          "markSet",
          "mark_linecolor"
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
      plot_file_path,
      downloadUrl,
      markGroup,
      markGroupOrigin,
      markGroupState,

      ...other
    } = this.state;
    return {
      ...other,
      x_fontsize: Number(other.x_fontsize),
      y_fontsize: Number(other.y_fontsize),
      title_fontsize: Number(other.title_fontsize)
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

      sort,
      ascending,

      marker,
      markersize,
      // markercolor,
      markercolor1,
      markercolor2,
      markeredgecolor,
      markeredgewidth,
      markeralpha,

      stems_linecolor,
      stems_linestyle,
      linewidth,
      linealpha,

      mark,
      mark_group,
      mark_linecolor,
      mark_linestyle,
      mark_linewidth,
      mark_edgewidth,
      mark_size,
      // mark_color,
      mark_edgecolor,

      title,
      loc,
      title_font,
      title_fontsize,
      title_color,

      x_title,
      x_font,
      x_fontsize,
      x_color,

      y_title,
      y_font,
      y_fontsize,
      y_color,

      markGroup
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="哑铃图"
              helpBool={true}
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
                  <SelectComponent
                    labelName="形状"
                    value={marker}
                    selectArr={symbolArr}
                    selectBox={{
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
                    placeholder="取值范围[1-500]，默认值120"
                    onChange={e =>
                      this.inputChange(e.target.value, "markersize")
                    }
                  />
                  <CustomColorComponent
                    colorBg={markercolor1}
                    labelName="左边颜色"
                    colorClass="markerSet-markerleft-color"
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
                  <CustomColorComponent
                    colorBg={markercolor2}
                    labelName="右边颜色"
                    colorClass="markerSet-markerright-color"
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

                  <CustomColorComponent
                    colorBg={markeredgecolor}
                    labelName="边缘颜色"
                    colorClass="markerSet-markeredge-color"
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
                    placeholder="取值范围[0-2]，默认值1"
                    onChange={e =>
                      this.inputChange(e.target.value, "markeredgewidth")
                    }
                  />

                  <NodeSizeInput
                    endMax={1}
                    step={0.01}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(markeralpha)}
                    sliderChange={value =>
                      this.selectChange(value, "markeralpha", "slider")
                    }
                    inputValue={markeralpha.toString()}
                    inputChange={e =>
                      this.inputChange(e.target.value, "markeralpha", "input")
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
                      marginTop: -7
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    inputStyle={{ width: 62 }}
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
                    colorBg={stems_linecolor}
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
                  <NodeSizeInput
                    endMax={1}
                    step={0.01}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(linealpha)}
                    sliderChange={value =>
                      this.selectChange(value, "linealpha", "slider")
                    }
                    inputValue={linealpha.toString()}
                    inputChange={e =>
                      this.inputChange(e.target.value, "linealpha", "input")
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
                      marginTop: -7
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    inputStyle={{ width: 62 }}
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
                  key="markSet"
                  header={
                    <TooltipComponent
                      content="标记分组设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <RadioWordwrap
                    value={mark}
                    labelName="标记分组"
                    radioArr={markArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: mark ? 25 : 0
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "mark")}
                  />
                  <div className={`${mark ? "" : " hide"}`}>
                    <SelectComponent
                      labelName="标记组"
                      value={mark_group}
                      selectArr={markGroup}
                      selectBox={{
                        marginTop: 25,
                        marginBottom: 25,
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
                        this.selectChange(value, "mark_group")
                      }
                    />
                    <div
                      style={{
                        marginLeft: 25,
                        paddingTop: 25,
                        borderTop: "1px solid rgba(0, 0, 0, 0.1)"
                      }}
                    >
                      端点设置
                    </div>
                    <CustomColorComponent
                      colorBg={mark_edgecolor}
                      labelName="边缘颜色"
                      colorClass="markSet-markedge-color"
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
                    <InputAddonComponent
                      labelName="大小"
                      value={mark_size}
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
                      placeholder="取值范围[1-500]，默认值200"
                      onChange={e =>
                        this.inputChange(e.target.value, "mark_size")
                      }
                    />
                    <InputAddonComponent
                      labelName="边缘粗细"
                      value={mark_edgewidth}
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
                        this.inputChange(e.target.value, "mark_edgewidth")
                      }
                    />
                    <div
                      style={{
                        marginLeft: 25,
                        paddingTop: 25,
                        borderTop: "1px solid rgba(0, 0, 0, 0.1)"
                      }}
                    >
                      线条设置
                    </div>
                    <CustomColorComponent
                      colorBg={mark_linecolor}
                      labelName="颜色"
                      colorClass="markSet-markline-color"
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
                      value={mark_linestyle}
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
                        this.selectChange(value, "mark_linestyle")
                      }
                    />
                    <InputAddonComponent
                      labelName="粗细"
                      value={mark_linewidth}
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
                      placeholder="取值范围[1-5]，默认值2"
                      onChange={e =>
                        this.inputChange(e.target.value, "mark_linewidth")
                      }
                    />
                  </div>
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
