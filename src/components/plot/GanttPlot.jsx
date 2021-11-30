import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";
import * as G2 from "@antv/g2";
import $ from "jquery";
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

let timer = null;
let timerSelect = null;
const lineRe = /^([1-9]|10)?$/;
const areaRe = /^(0(\.[0-9]?)?|1)?$/;
const rotateArr = [0, 30, 45, 60, 90, 270];

export default class GanttPlot extends Component {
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
    plot_data: [
      {
        task: "task0",
        startTime: "2018-04-12",
        endTime: "2018-04-15",
        status: "运行成功"
      },
      {
        task: "task1",
        startTime: "2018-04-13",
        endTime: "2018-04-16",
        status: "运行成功"
      },
      {
        task: "task2",
        startTime: "2018-04-14",
        endTime: "2018-04-17",
        status: "运行成功"
      },
      {
        task: "task3",
        startTime: "2018-04-15",
        endTime: "2018-04-18",
        status: "运行成功"
      },
      {
        task: "task4",
        startTime: "2018-04-16",
        endTime: "2018-04-19",
        status: "运行成功"
      },
      {
        task: "task5",
        startTime: "2018-04-17",
        endTime: "2018-04-20",
        status: "运行失败"
      },
      {
        task: "task6",
        startTime: "2018-04-17",
        endTime: "2018-04-20",
        status: "运行成功"
      },
      {
        task: "task7",
        startTime: "2018-04-16",
        endTime: "2018-04-19",
        status: "运行成功"
      },
      {
        task: "task8",
        startTime: "2018-04-15",
        endTime: "2018-04-18",
        status: "运行成功"
      },
      {
        task: "task9",
        startTime: "2018-04-14",
        endTime: "2018-04-17",
        status: "运行成功"
      },
      {
        task: "task10",
        startTime: "2018-04-13",
        endTime: "2018-04-16",
        status: "运行成功"
      },
      {
        task: "task11",
        startTime: "2018-04-12",
        endTime: "2018-04-15",
        status: "运行成功"
      }
    ],
    legendColor: [],
    modalVisible: false,
    colorArr: discreteColorsCollection["Lancet"],

    color_name: "Lancet",

    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",

    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000",

    data_label_visible: true,
    data_label_font: "Arial",
    data_label_size: 12,
    data_label_color: "#000000",

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 12
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("GanttPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("GanttPlot")),
          zoomIn: false
        },
        () => {
          this.g2Fn();
        }
      );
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
    sessionStorage.removeItem("GanttPlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=GanttPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
              ...this.legendColorFn(data.json.plot_data)
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.g2Fn();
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
              colorArr,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.plot_data.plot_data,
              plot_file_path: data.data_file.path,
              ...this.legendColorFn(data.plot_data.plot_data)
            },
            () => {
              this.g2Fn();
              sessionStorage.setItem("GanttPlot", JSON.stringify(this.state));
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
    handleFetchPostJson(api.common_plot, {
      data_file: plot_file_path,
      plot_name: "GanttPlot",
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
            plot_data: data.plot_data.plot_data,
            ...this.legendColorFn(data.plot_data.plot_data)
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
              this.g2Fn();
              sessionStorage.setItem("GanttPlot", JSON.stringify(this.state));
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
          sessionStorage.setItem("GanttPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  legendColorFn = data => {
    let arr = [];
    let legendColor = [];
    let { colorArr } = this.state;
    data.forEach(item => {
      arr.push(item.status);
    });
    arr = Array.from(new Set(arr));
    arr.forEach((item, index) => {
      legendColor.push({
        name: item,
        selected: !index,
        color: colorArr[index % colorArr.length]
      });
    });
    return { legendColor };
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
    let obj = {};
    let { legendColor } = this.state;
    if (name === "color_name") {
      let colorArr = discreteColorsCollection[value];
      legendColor.forEach((item, index) => {
        item.selected = !index;
        item.color = colorArr[index % colorArr.length];
      });
      obj = {
        colorArr,
        legendColor
      };
    }

    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        this.g2Fn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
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
          "#yAxisSet-label-color",
          "yAxisSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("dataLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#dataLabelSet-label-color",
          "dataLabelSet",
          "data_label_color"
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
            this.g2Fn();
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
        this.g2Fn();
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
        color_name,
        legendColor: category_color
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.g2Fn();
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
      "甘特图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 绘图方法
  g2Fn = () => {
    const {
      colorArr,
      plot_data,

      color_name,
      x_label_font,
      x_label_size,
      x_label_color,

      y_label_font,
      y_label_size,
      y_label_color,

      data_label_font,
      data_label_size,
      data_label_color,
      data_label_visible,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    document.querySelector("#pci-img-bubble").innerHTML = "";
    plot_data.forEach(function (obj) {
      obj.range = [obj.startTime, obj.endTime];
    });

    var chart = new G2.Chart({
      forceFit: true,
      renderer: "svg",
      padding: [20, 100, 40],
      container: "pci-img-bubble",
      // height: window.innerHeight,
      height: document.querySelector("#pci-img-bubble").offsetHeight
    });
    chart.source(plot_data);
    chart.coord().transpose().scale(1, -1);
    chart.axis("task", {
      label: {
        textStyle: {
          fill: x_label_color,
          fontSize: x_label_size,
          fontFamily: x_label_font
        }
      }
    });
    chart.axis("range", {
      label: {
        textStyle: {
          fill: y_label_color,
          fontSize: y_label_size,
          fontFamily: y_label_font
        }
      }
    });

    chart.legend({
      textStyle: {
        fill: legend_label_color,
        fontSize: legend_label_size,
        fontFamily: legend_label_font
      }
    });
    if (data_label_visible) {
      chart
        .interval()
        .position("task*range")
        .color("status", colorArr)
        .label("status", {
          textStyle: {
            fill: data_label_color,
            fontSize: data_label_size,
            fontFamily: data_label_font
          }
        });
    } else {
      chart.interval().position("task*range").color("status", colorArr);
    }

    chart.render();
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
      x_label_font,
      x_label_size,
      x_label_color,

      y_label_font,
      y_label_size,
      y_label_color,

      data_label_font,
      data_label_size,
      data_label_color,
      data_label_visible,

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
              title="甘特图"
              helpBool={true}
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
                  transform: "translate(-50%, -50%)",
                  background: "#fff"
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
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent
                      content="X轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
                    <TooltipComponent
                      content="Y轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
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
                  key="dataLabelSet"
                  header={
                    <TooltipComponent
                      content="数据标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="是否显示"
                    checkedName="是"
                    checked={data_label_visible}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    singleBoxStyle={{
                      marginBottom: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "data_label_visible")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={data_label_color}
                    sizeValue={data_label_size}
                    familyValue={data_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="dataLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "data_label_size" : "data_label_font";
                      this.selectChange(value, font, "dataLabelSet");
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
