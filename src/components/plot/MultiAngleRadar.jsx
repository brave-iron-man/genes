import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import * as am5 from "@amcharts/amcharts5";
import * as am5xy from "@amcharts/amcharts5/xy";
import * as am5radar from "@amcharts/amcharts5/radar";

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
const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];

export default class MultiAngleRadar extends Component {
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

    color_name: "JAMA",
    isStack: true,
    slider_visible: true,
    startAngle: 0.5,

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_label_font: "Arial",
    x_label_size: 14,
    x_label_color: "#000000",

    y_label_font: "Arial",
    y_label_size: 14,
    y_label_color: "#000000",
    y_label_visible: true,

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 14
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("MultiAngleRadar")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("MultiAngleRadar")),
          zoomIn: false
        },
        () => {
          this.amchartsFn();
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
    sessionStorage.removeItem("MultiAngleRadar");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=MultiAngleRadar")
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
              plot_data: data.json.plot_data
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.amchartsFn();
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
          this.setState(
            {
              tab: 1,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plot_data: data.plot_data.plot_data
            },
            () => {
              this.amchartsFn();
              sessionStorage.setItem(
                "MultiAngleRadar",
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
      plot_name: "MultiAngleRadar",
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
            plot_data: data.plot_data.plot_data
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
              this.amchartsFn();
              sessionStorage.setItem(
                "MultiAngleRadar",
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
          sessionStorage.setItem("MultiAngleRadar", JSON.stringify(this.state));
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

  // 选择类
  selectChange = (value, name, type) => {
    this.setState(
      {
        [name]: value
      },
      () => {
        this.amchartsFn();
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
          this.amchartsFn();
          clearTimeout(timerSelect);
          timerSelect = setTimeout(() => {
            this.updateFn();
          }, 500);
        }
      );
    }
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
    if (key.includes("xLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xLabelSet-label-color",
          "xLabelSet",
          "x_label_color"
        );
      });
    }
    if (key.includes("yLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yLabelSet-label-color",
          "yLabelSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("legendLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendLabelSet-label-color",
          "legendLabelSet",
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
            this.amchartsFn();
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
        this.amchartsFn();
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
      plot_data,
      category,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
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
    let canvas = document.querySelector("#pci-img-bubble canvas");
    if (!canvas) {
      message.warning("暂无数据！");
      return;
    }

    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "多角度雷达图";
    a.click();
  };

  // 绘图方法
  amchartsFn = () => {
    const {
      plot_data,

      color_name,
      isStack,
      slider_visible,
      startAngle,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,

      y_label_font,
      y_label_size,
      y_label_color,
      y_label_visible,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    if (!plot_data.length) return;
    am5.disposeAllRootElements();
    let root = am5.Root.new("pci-img-bubble");

    let chart = root.container.children.push(
      am5radar.RadarChart.new(root, {
        panX: false,
        panY: false,
        wheelX: "panX",
        wheelY: "zoomX",
        radius: am5.percent(70),
        innerRadius: am5.p50
        // layout: root.verticalLayout
      })
    );

    chart.children.push(
      am5.Label.new(root, {
        text: main_title,
        fontSize: main_title_size,
        fontFamily: main_title_font,
        fill: main_title_color,
        y: 0,
        x: am5.percent(50),
        centerX: am5.percent(50)
      })
    );

    chart.get("colors").set("colors", discreteColorsCollection[color_name]);

    let xRenderer = am5radar.AxisRendererCircular.new(root, {});

    xRenderer.labels.template.setAll({
      textType: "adjusted"
    });

    let xAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(root, {
        maxDeviation: 0,
        categoryField: "category",
        renderer: xRenderer,
        tooltip: am5.Tooltip.new(root, {})
      })
    );

    xAxis.get("renderer").labels.template.setAll({
      fontSize: x_label_size,
      fontFamily: x_label_font,
      fill: x_label_color
      // radius: 20
    });

    let yAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        renderer: am5radar.AxisRendererRadial.new(root, {})
      })
    );

    yAxis.get("renderer").labels.template.setAll({
      visible: y_label_visible,
      fontSize: y_label_size,
      fontFamily: y_label_font,
      fill: y_label_color
    });

    for (let i = 0; i < plot_data.length; i++) {
      let series = chart.series.push(
        am5radar.RadarColumnSeries.new(root, {
          stacked: isStack,
          name: plot_data[i].group,
          xAxis: xAxis,
          yAxis: yAxis,
          // fill: colors[i],
          valueYField: "value",
          categoryXField: "category"
        })
      );

      series.columns.template.setAll({
        tooltipText: "{name}: {valueY}"
      });

      series.data.setAll(plot_data[i].data);
      series.appear(1000);
    }

    let legend = chart.children.push(
      am5.Legend.new(root, {
        layout: root.verticalLayout,
        centerY: am5.percent(50),
        y: am5.percent(50),
        x: am5.percent(90)
      })
    );
    legend.data.setAll(chart.series.values);

    legend.labels.template.setAll({
      fontSize: legend_label_size,
      fill: legend_label_color,
      fontFamily: legend_label_font
    });

    // slider
    let slider = chart.children.push(
      am5.Slider.new(root, {
        visible: slider_visible,
        orientation: "horizontal",
        start: startAngle,
        width: am5.percent(60),
        y: am5.p100,
        centerY: am5.p50,
        centerX: am5.p50,
        x: am5.p50
      })
    );

    slider.events.on("rangechanged", () => {
      let start = slider.get("start");

      let startAngle = 270 - start * 179 - 1;
      let endAngle = 270 + start * 179 + 1;
      chart.setAll({ startAngle: startAngle, endAngle: endAngle });
      yAxis.get("renderer").set("axisAngle", startAngle);
      this.setState(
        {
          startAngle: start
        },
        () => {
          clearTimeout(timerSelect);
          timerSelect = setTimeout(() => {
            this.updateFn();
          }, 500);
        }
      );
    });

    xAxis.data.setAll(plot_data[0].data);

    chart.appear(1000, 100);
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
      isStack,
      slider_visible,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,

      y_label_font,
      y_label_size,
      y_label_color,
      y_label_visible,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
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
              title="多角度雷达图"
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-bubble"
                className={`pci-img-bubble pci-img-am5  ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "90%",
                  minWidth: 500,
                  height: "90%",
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
                    customColor={false}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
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
                  <SingleCheckbox
                    labelName="是否堆叠"
                    checkedName="是"
                    checked={isStack}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "isStack")
                    }
                  />
                  <SingleCheckbox
                    labelName="滑块显示"
                    checkedName="是"
                    checked={slider_visible}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "slider_visible")
                    }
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
                  key="xLabelSet"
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
                    colorClass="xLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_label_size" : "x_label_font";
                      this.selectChange(value, font, "xLabelSet");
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
                  key="yLabelSet"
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
                    colorClass="yLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "xLabelSet");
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

                  <SingleCheckbox
                    labelName="标签值"
                    checkedName="显示"
                    checked={y_label_visible}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "y_label_visible")
                    }
                  />
                </Panel>
                <Panel
                  key="legendLabelSet"
                  header={
                    <TooltipComponent
                      content="图例标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyValue={legend_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="legendLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendLabelSet");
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
