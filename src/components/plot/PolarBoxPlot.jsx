import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Highcharts from "highcharts";
import HighchartsMore from "highcharts/highcharts-more";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  downloadImg,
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
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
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
HighchartsMore(Highcharts);

let timer = null;
let timerSelect = null;
const lineRe = /^([1-9]|10)?$/;
const areaRe = /^(0(\.[0-9]?)?|1)?$/;
const rotateArr = [0, 30, 45, 60, 90, 270];

const typeArr = [
  {
    icon: "icon-polyline",
    iconActive: "icon-g_polyline",
    value: "line",
    title: "线图"
  },
  {
    icon: "icon-g_polyline_area",
    iconActive: "icon-polyline_area",
    value: "area",
    title: "面积图"
  }
];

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
    value: "dot"
  },
  {
    name: (
      <img
        src={require("./../../image/plot_spacing.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "dash"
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

const blurObj = {
  line_width: 1,
  symbol_radius: 4,
  fillOpacity: 0.2
};

export default class PolarBoxPlot extends Component {
  state = {
    tab: 0,
    error: "",
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    zoomIn: false,
    columns: [],
    dataSource: [],
    plot_data: [],
    category: [],
    legendColor: [],
    modalVisible: false,
    colorArr: discreteColorsCollection["NPG"],

    color_name: "NPG",
    type: "line",
    line_style: "solid",
    line_width: 1,
    symbol_radius: 4,
    fillOpacity: 0.4,

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",
    x_title: "",
    x_title_font: "Arial",
    x_title_size: 12,
    x_title_color: "#000000",
    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotate: 0,

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000",
    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000",

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 12
  };

  componentDidMount() {
    const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id
    //   });
    // } else if (sessionStorage.getItem("PolarBoxPlot")) {
    //   this.setState(
    //     {
    //       ...JSON.parse(sessionStorage.getItem("PolarBoxPlot")),
    //       zoomIn: false
    //     },
    //     () => {
    //       this.highchartsFn();
    //     }
    //   );
    // } else {
    //   this.sampleFn("default");
    // }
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
    sessionStorage.removeItem("PolarBoxPlot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=PolarBoxPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              plot_data: data.json.plot_data.node,
              category: data.json.plot_data.category,
              ...this.dataFn(data.json.plot_data.node, colorArr)
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.highchartsFn();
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
          let dataObj = columnsData(data);
          stateObj = {
            submitState: 0,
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              colorArr: colorArr,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plot_data: data.plot_data.plot_data.node,
              category: data.plot_data.plot_data.category,
              ...this.dataFn(data.plot_data.plot_data.node, colorArr)
            },
            () => {
              this.highchartsFn();
              sessionStorage.setItem(
                "PolarBoxPlot",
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
    const { colorArr, submitState, plot_file_path } = this.state;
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
    handleFetchPostJson(api.common_plot, {
      data_file: plot_file_path,
      plot_name: "PolarBoxPlot",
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
            project_id: data.project_id,
            plot_data: data.plot_data.plot_data.node,
            category: data.plot_data.plot_data.category,
            ...this.dataFn(data.plot_data.plot_data.node, colorArr)
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.highchartsFn();
              sessionStorage.setItem(
                "PolarBoxPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("PolarBoxPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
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

  dataFn = (arr, color) => {
    let legendColor = [];
    arr.forEach((item, index) => {
      legendColor.push({
        name: item.name,
        selected: !index,
        color: color[index % color.length]
      });
    });
    return { legendColor };
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { plot_data } = this.state;
    if (name === "color_name") {
      obj = {
        colorArr: discreteColorsCollection[value],
        ...this.dataFn(plot_data, discreteColorsCollection[value])
      };
    }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        this.highchartsFn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          this.highchartsFn();
          clearTimeout(timerSelect);
          timerSelect = setTimeout(() => {
            this.updateFn();
          }, 500);
        }
      );
    }
  };

  inputChange = (value, type) => {
    if (type === "line_width" || type === "symbol_radius") {
      if (!lineRe.test(value)) return;
    } else if (type === "fillOpacity") {
      if (!areaRe.test(value)) return;
    }
    this.setState(
      {
        [type]: value
      },
      () => {
        this.highchartsFn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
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
        this.bindColpickMethods(
          "#xAxisSet-label-color",
          "xAxisSet",
          "x_label_color"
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
        this.bindColpickMethods(
          "#yAxisSet-label-color",
          "yAxisSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-label-color",
          "legendSet",
          "legend_label_color"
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
            this.highchartsFn();
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.highchartsFn();
      }
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, category_color, color_name) => {
    let obj = {};
    let color = discreteColorsCollection[color_name];
    if (type === "ok") {
      let colorArr = [];
      if (category_color.length >= color.length) {
        category_color.forEach(item => {
          colorArr.push(item.color);
        });
      } else {
        color.forEach((item, index) => {
          colorArr.push(
            category_color.length - 1 >= index
              ? category_color[index].color
              : item
          );
        });
      }
      obj = {
        colorArr,
        color_name
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.highchartsFn();
          this.updateFn();
        }
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      columns,
      colorArr,
      plot_data,
      cloudFile,
      category,
      submitTxt,
      project_id,
      dataSource,
      legendColor,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-bubble svg");
    downloadImg(
      svg,
      "极坐标箱线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 绘图方法
  highchartsFn = () => {
    const {
      colorArr,
      category,
      plot_data,

      color_name,
      type,
      line_style,
      line_width,
      symbol_radius,
      fillOpacity,
      main_title,
      main_title_font,
      main_title_size,
      main_title_color,
      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_font,
      y_label_size,
      y_label_color,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    Highcharts.error = function (code) {
      this.chartPlot = "failed";
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: 20
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    this.chartPlot = "successed";
    this.chartInstance = Highcharts.chart("pci-img-bubble", {
      chart: {
        type: type
      },
      credits: {
        enabled: false
      },
      colors: colorArr,
      exporting: {
        enabled: false
      },
      legend: {
        enabled: true,
        layout: "vertical",
        align: "right",
        verticalAlign: "middle",
        itemStyle: {
          color: legend_label_color,
          fontSize: legend_label_size + "px",
          fontFamily: legend_label_font
        }
      },
      title: {
        text: main_title,
        style: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size + "px"
        }
      },
      xAxis: {
        categories: category,
        title: {
          text: x_title,
          style: {
            color: x_title_color,
            fontFamily: x_title_font,
            fontSize: x_title_size + "px"
          }
        },
        labels: {
          style: {
            color: x_label_color,
            fontFamily: x_label_font,
            fontSize: x_label_size + "px"
          },
          rotation: x_label_rotate
        },
        tickWidth: 1,
        tickColor: "#666",
        lineWidth: 1,
        lineColor: "#666"
      },
      yAxis: {
        title: {
          text: y_title,
          style: {
            color: y_title_color,
            fontFamily: y_title_font,
            fontSize: y_title_size + "px"
          }
        },
        labels: {
          style: {
            color: y_label_color,
            fontFamily: y_label_font,
            fontSize: y_label_size + "px"
          }
        },
        tickWidth: 1,
        tickColor: "#666",
        lineWidth: 1,
        lineColor: "#666",
        gridLineWidth: 0
      },
      plotOptions: {
        series: {
          fillOpacity: Number(fillOpacity),
          dashStyle: line_style,
          lineWidth: Number(line_width),
          label: {
            connectorAllowed: false
          },
          marker: {
            radius: Number(symbol_radius)
          }
        }
      },
      series: plot_data,
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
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

      zoomIn,
      columns,
      dataSource,

      color_name,
      type,
      line_style,
      line_width,
      symbol_radius,
      fillOpacity,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,
      y_label_font,
      y_label_size,
      y_label_color,

      legend_label_color,
      legend_label_font,
      legend_label_size,

      legendColor,
      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={legendColor}
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="极坐标箱线图"
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-bubble"
                className={`pci-img-bubble ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  height: "80%",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)"
                }}
              ></div>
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
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    customColorChange={this.customColorChange}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图形样式"
                    iconArr={typeArr}
                    checkedValue={type}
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
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "type")
                    }
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    // startMin={0.1}
                    // sliderMin={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(fillOpacity)}
                    sliderChange={value =>
                      this.selectChange(value, "fillOpacity", "slider")
                    }
                    inputValue={fillOpacity.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "fillOpacity");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "fillOpacity", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      display: type === "area" ? "flex" : "none",
                      marginTop: 30,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 9,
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
                  <SelectComponent
                    labelName="线条样式"
                    value={line_style}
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
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "line_style")
                    }
                  />
                  <InputAddonComponent
                    inputValue={line_width}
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
                    onBlur={e => this.inputBlur(e.target.value, "line_width")}
                    onChange={e =>
                      this.inputChange(e.target.value, "line_width")
                    }
                    placeholder="默认值为1，区间为[1-10]"
                  />
                  <InputAddonComponent
                    inputValue={symbol_radius}
                    labelName="点的大小"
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
                    onBlur={e =>
                      this.inputBlur(e.target.value, "symbol_radius")
                    }
                    onChange={e =>
                      this.inputChange(e.target.value, "symbol_radius")
                    }
                    placeholder="默认值为1，区间为[1-10]"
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
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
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
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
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
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotate}
                    colorClass="xAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "rotate"
                          ? "x_label_rotate"
                          : "x_label_font";
                      this.selectChange(value, font, "xAxisSet");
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
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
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
                  <ThemeSetRotateComponent
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateHide={true}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_size"
                          : type === "rotate"
                          ? "y_label_rotate"
                          : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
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
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyValue={legend_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateHide={true}
                    colorClass="legendSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : type === "rotate"
                          ? "legend_label_rotate"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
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
