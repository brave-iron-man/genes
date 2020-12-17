import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import echarts from "echarts/lib/echarts";
import "echarts/lib/chart/graph";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/toolbox";
import "echarts/lib/component/title";
import "echarts/lib/component/legend";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  TooltipComponent,
  ThemeSetComponent,
  discreteColorsArr,
  LineStyleComponent,
  CloudTitleComponent,
  FileUploadComponent,
  CustomColorComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerInput = null;
let timerResize = null;

const re = /^(0|[1-9][0-9]{0,1}|100)$/;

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

const nodeSwitchArr = [
  {
    name: "单色",
    value: "moncolor"
  },
  {
    name: "多色",
    value: "multicolor"
  }
];

const radioArr = [
  {
    name: "默认",
    value: "default"
  },
  {
    name: "自定义",
    value: "custom"
  }
];

const lineShapeArr = [
  {
    value: "solid",
    img: require("../../image/straigh_line.png")
  },
  {
    value: "dashed",
    img: require("../../image/short_straight_line.png")
  },
  {
    value: "dotted",
    img: require("../../image/point.png")
  }
];

const nodeLineObj = {
  nodeRadioValue: "nodeSliderInputDisabled",
  lineRadioValue: "lineSliderInputDisabled"
};
export default class ArcDiagram extends Component {
  state = {
    tab: 0,
    width: 0,
    height: 0,
    error: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    links: [],
    nodes: [],
    columns: [],
    dataSource: [],
    categories: [],

    moncolor: "#000",
    lineShape: "solid",
    multicolor: "AAAS",
    lineColor: "#000000",
    nodeSwitch: "multicolor",

    nodeValue: 10,
    lineValue: 10,
    // nodeSliderValue: 10,
    // lineSliderValue: 10,
    // nodeInputDisabled: true,
    // lineInputDisabled: true,
    // nodeSliderDisabled: true,
    // lineSliderDisabled: true,
    nodeRadioValue: "default",
    lineRadioValue: "default",
    nodeSliderInputDisabled: true,
    lineSliderInputDisabled: true,

    nodeShapeArr: [
      {
        title: "圆圈",
        checked: true,
        symbol: "circle",
        icon: "icon-g_circle",
        iconActive: "icon-circle"
      },
      {
        title: "矩形",
        symbol: "rect",
        checked: false,
        icon: "icon-g_rect",
        iconActive: "icon-rect"
      },
      {
        checked: false,
        title: "圆角矩形",
        symbol: "roundRect",
        icon: "icon-g_roundRect",
        iconActive: "icon-roundRect"
      },
      {
        checked: false,
        title: "三角形",
        symbol: "triangle",
        icon: "icon-g_triangle1",
        iconActive: "icon-triangle2"
      },
      {
        checked: false,
        title: "diamond",
        symbol: "rect",
        icon: "icon-g_jiao_diamond",
        iconActive: "icon-jiao_diamond"
      },
      {
        checked: false,
        symbol: "pin",
        title: "大头针",
        icon: "icon-g_pin",
        iconActive: "icon-pin"
      },
      {
        title: "箭头",
        symbol: "arrow",
        checked: false,
        icon: "icon-g_arrow",
        iconActive: "icon-arrow"
      }
    ],

    main_title: "",
    main_title_size: "12",
    main_title_font: "Arial",
    main_title_color: "#000000",

    l_text_size: "12",
    l_text_font: "Arial",
    l_text_color: "#000000",

    legend_text_size: "12",
    legend_text_font: "Arial",
    legend_text_color: "#000000"
  };

  componentDidMount() {
    // this.container = document.getElementById("pc-img-box-diagram");
    // this.setState({
    //   width: this.container.clientWidth,
    //   height: this.container.clientHeight
    // });
    // const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id
    //   });
    // } else if (sessionStorage.getItem("arcDiagram")) {
    //   this.setState(
    //     {
    //       ...JSON.parse(sessionStorage.getItem("arcDiagram"))
    //     },
    //     () => {
    //       this.drawFn();
    //     }
    //   );
    // } else {
    //   this.sampleFn("default");
    // }
    // $(window).bind("resize", this.resizeFn);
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
    clearTimeout(timerInput);
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("arcDiagram");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.arc_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              plotData: data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.drawFn();
            }
          });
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
            uploadState: true,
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.arc_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plotData: data.plot_data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.drawFn();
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

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        this.drawFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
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
    let obj = {};
    if (name === "nodeRadioValue" || name === "lineRadioValue") {
      if (value === "default") {
        obj[nodeLineObj[name]] = true;
      } else {
        obj[nodeLineObj[name]] = false;
      }
      obj[name] = value;
    } else if (type === "input") {
      if (value.length && !re.test(value)) return;
      obj[name] = value;
    } else if (type === "themeSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "main_title_font" : "main_title_size"] = value;
    } else if (type === "labelSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "l_text_font" : "l_text_size"] = value;
    } else if (type === "legendSet" && (name === "family" || name === "size")) {
      obj[name === "family" ? "legend_text_font" : "legend_text_size"] = value;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      // this.updateFn(sortValue);
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { nodeShapeArr } = this.state;
    nodeShapeArr.forEach((item, i) => {
      nodeShapeArr[i].checked = false;
    });
    nodeShapeArr[index].checked = true;
    this.setState(
      {
        nodeShapeArr
      },
      () => {
        // this.drawFn();
        // this.updateFn();
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chart-set-color", "chartSet", "moncolor");
        this.bindColpickMethods(
          "#chart-set-line-color",
          "chartSet",
          "lineColor"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#label-set-color", "labelSet", "l_text_color");
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legend-set-color",
          "legendSet",
          "legend_text_color"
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
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            // this.updateFn();
            // this.drawFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // echarts绘图
  echartsFn = () => {
    const {
      links,
      nodes,
      moncolor,
      lineColor,
      lineValue,
      lineShape,
      nodeSwitch,
      categories,
      multicolor,
      main_title,
      nodeShapeArr,
      main_title_size,
      main_title_color,
      main_title_font,
      legend_text_size,
      legend_text_font,
      legend_text_color
    } = this.state;
    let nodeObj = {};
    let lineObj = {};
    if (nodeSwitch !== "multicolor") {
      nodeObj = {
        color: moncolor
      };

      lineObj = {
        color: lineColor
      };
    }
    let index = nodeShapeArr.findIndex((item, i) => item.checked === true);
    let symbol = index === -1 ? "circle" : nodeShapeArr[index].symbol;
    var container = document.getElementById("pc-img-box-diagram");
    myEcharts = echarts.init(container, null, { renderer: "svg" });
    options = {
      color: discreteColorsCollection[multicolor],
      title: {
        text: main_title,
        left: "center",
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size + "px"
        }
      },
      tooltip: {},
      legend: {
        show: categories.length ? true : false,
        top: "center",
        right: "0px",
        bottom: "auto",
        orient: "vertical",
        textStyle: {
          color: legend_text_color,
          fontFamily: legend_text_font,
          fontSize: legend_text_size + "px"
        }
      },
      animationDurationUpdate: 1500,
      animationEasingUpdate: "quinticInOut",
      series: [
        {
          width: "30%",
          name: "graph",
          type: "graph",
          layout: "circular",
          roam: true,
          label: {
            position: "right",
            formatter: "{b}"
          },
          circular: {
            rotateLabel: true
          },
          data: nodes,
          links: links,
          categories: categories,
          symbol: symbol,
          itemStyle: {
            ...nodeObj
          },
          lineStyle: {
            ...lineObj,
            color: "source",
            curveness: 0.3,
            width: lineValue,
            type: lineShape
          }
        }
      ]
    };
    myEcharts.setOption(options);
    // echarts自适应
    window.onresize = myEcharts.resize;
    // 下面写法可以让多个图例自适应
    // window.onresize = function(){
    //     myEcharts.resize();
    // }
  };

  // 下载
  downloadButton = type => {
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "交互弧线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      width,
      height,
      columns,
      plotData,
      cloudFile,
      submitTxt,
      dataSource,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.arc, {
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              plotData: data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.drawFn();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("arcDiagram", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = value => {
    const { sort, project_id, chartTypeArr } = this.state;
    if (!project_id) return;
    handleFetchPut(api.arc, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (value) {
            if (chartTypeArr[0].checked) {
              this.updateX(value);
              this.updateX(sort);
            } else {
              this.updateY(sort);
            }
          } else {
            this.drawFn();
          }
          history.replace(location.pathname);
          sessionStorage.setItem("arcDiagram", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      columns,
      dataSource,

      moncolor,
      lineColor,
      multicolor,
      lineShape,
      nodeSwitch,
      nodeShapeArr,

      nodeValue,
      lineValue,
      nodeRadioValue,
      lineRadioValue,
      nodeSliderInputDisabled,
      lineSliderInputDisabled,

      main_title,
      main_title_size,
      main_title_font,
      main_title_color,

      l_text_size,
      l_text_font,
      l_text_color,

      legend_text_size,
      legend_text_font,
      legend_text_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="交互环形相关图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "fixed",
                  top: 175,
                  right: 515,
                  zIndex: 1
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={nodeSwitch}
                    radioArr={nodeSwitchArr}
                    labelName="节点颜色"
                    radioChange={value =>
                      this.selectChange(value, "nodeSwitch", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginLeft: 25,
                      marginRight: 20
                    }}
                  />

                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={multicolor}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "multicolor", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      opacity: 0
                    }}
                    chartColorsBox={{
                      display: nodeSwitch === "multicolor" ? "flex" : "none",
                      paddingLeft: 25,
                      marginTop: 15,
                      marginBottom: 25
                    }}
                    selectStyle={{
                      width: 230
                    }}
                  />

                  <CustomColorComponent
                    colorBg={moncolor}
                    colorClass="chart-set-color"
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      opacity: 0
                    }}
                    customColorStyle={{
                      display: nodeSwitch === "multicolor" ? "none" : "flex",
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    radioArr={radioArr}
                    radioValue={nodeRadioValue}
                    radioChange={e =>
                      this.selectChange(
                        e.target.value,
                        "nodeRadioValue",
                        "chartSet"
                      )
                    }
                    sliderValue={Number(nodeValue)}
                    sliderDisabled={nodeSliderInputDisabled}
                    sliderChange={value =>
                      this.selectChange(value, "nodeValue", "slider")
                    }
                    inputValue={nodeValue.toString()}
                    inputDisabled={nodeSliderInputDisabled}
                    inputChange={e =>
                      this.selectChange(e.target.value, "nodeValue", "input")
                    }
                  />

                  <MultiCheckedIconComponent
                    labelName="节点形状"
                    iconArr={nodeShapeArr}
                    multiChange={(value, index) =>
                      this.multiChange(value, index)
                    }
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20,
                      paddingLeft: 25,
                      alignItems: "inherit"
                    }}
                    multiCheckedIconWrap={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginTop: 5,
                      marginRight: 20,
                      whiteSpace: "nowrap"
                    }}
                    iconContainerStyle={{
                      marginBottom: 15
                    }}
                  />

                  <CustomColorComponent
                    labelName="线条颜色"
                    colorBg={lineColor}
                    colorClass="chart-set-line-color"
                    customColorStyle={{
                      paddingLeft: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    labelName="线条粗细"
                    radioArr={radioArr}
                    iconLeft="icon-fine"
                    iconRight="icon-Crude"
                    radioValue={lineRadioValue}
                    radioChange={e =>
                      this.selectChange(
                        e.target.value,
                        "lineRadioValue",
                        "chartSet"
                      )
                    }
                    sliderValue={Number(lineValue)}
                    sliderDisabled={lineSliderInputDisabled}
                    sliderChange={value =>
                      this.selectChange(value, "lineValue", "slider")
                    }
                    inputValue={lineValue.toString()}
                    inputDisabled={lineSliderInputDisabled}
                    inputChange={e =>
                      this.selectChange(e.target.value, "lineValue", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                  />

                  <LineStyleComponent
                    value={lineShape}
                    lineShapeArr={lineShapeArr}
                    selectChange={value =>
                      this.selectChange(value, "lineShape")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    selectStyle={{
                      width: 230
                    }}
                    lineStyleBox={{
                      marginTop: 10,
                      paddingLeft: 25
                    }}
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="theme-set-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "themeSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    colorClass="label-set-color"
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "labelSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_text_color}
                    sizeValue={legend_text_size}
                    colorClass="legend-set-color"
                    familyValue={legend_text_font}
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "legendSet")
                    }
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
