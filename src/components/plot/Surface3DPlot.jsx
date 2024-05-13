import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";
import * as echarts from "echarts";
// import "echarts-gl";
import "../../../node_modules/echarts-gl/dist/echarts-gl.min.js";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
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
import { getUrlParam } from "../../utils/commonMethod";
import {
  NodeSizeInput,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  gradientColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  ThemeSetRotateComponent,
  gradientColorsCollectionOther
} from "../common/plotCommon/PlotComponent";
import { RadioWordwrap } from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import { history } from "../../App";
import $ from "jquery";
const { Panel } = Collapse;

let timerSelect = null;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const sizeRe = /^(([0-4](\.|(\.\d{0,1})?))|5)?$/;

const projectionArr = [
  {
    name: "透视投影",
    value: "perspective"
  },
  {
    name: "正交投影",
    value: "orthographic"
  }
];

const wireframeShading = [
  {
    name: "方案一",
    value: "color"
  },
  {
    name: "方案二",
    value: "lambert"
  },
  {
    name: "方案三",
    value: "realistic"
  }
];

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];
const blurObj = {
  wireframe_size: 1,
  wireframe_opacity: 1
};
export default class SurfacePlot extends Component {
  state = {
    tab: 0,
    update: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",

    zoomIn: false,
    columns: [],
    plot_data: [],
    dataSource: [],

    colorsArr: gradientColorsCollectionOther["Bwr"],
    color_name: "Bwr",
    projection: "perspective",

    wireframe_color: "#222222",
    wireframe_size: 1,
    wireframe_opacity: 1,
    wireframe_shading: "color",

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 14,
    x_title_color: "#000000",

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 14,
    y_title_color: "#000000",

    z_title: "",
    z_title_font: "Arial",
    z_title_size: 14,
    z_title_color: "#000000",

    axis_label_font: "Arial",
    axis_label_size: 12,
    axis_label_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    let project_id = getUrlParam("project_id");
    if (project_id) {
      this.sampleFn("preview");
      this.resultPreview(project_id);
      this.setState({
        project_id: project_id
      });
    } else if (sessionStorage.getItem("SurfacePlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("SurfacePlot")),
          zoomIn: false
        },
        () => {
          this.surfaceChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timerSelect);
    sessionStorage.removeItem("SurfacePlot");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.Surface3DPlot)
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
              plot_file_path: data.data.data_path
            };
          }
          this.setState(obj, () => {
            if (type === "default") {
              this.surfaceChart();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("获取数据失败！");
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.Surface3DPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorsArr =
            gradientColorsCollectionOther[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorsArr,
              project_id: id,
              submitState: 1,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plot_data: data.plot_data.plot_data
            },
            () => {
              this.surfaceChart();
              sessionStorage.setItem("SurfacePlot", JSON.stringify(this.state));
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("获取失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { plot_file_path } = this.state;
    if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.Surface3DPlot, {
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
            submitState: data.code === 2000 ? 1 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.surfaceChart();
              sessionStorage.setItem("SurfacePlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(() => {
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
    handleFetchPut(cloudApi.Surface3DPlot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("SurfacePlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    if (name === "color_name") {
      obj = {
        colorsArr: gradientColorsCollectionOther[value]
      };
    }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.surfaceChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    if (name === "wireframe_size") {
      if (!sizeRe.test(value)) return;
    } else if (name === "wireframe_opacity") {
      if (!opacityRe.test(value)) return;
    }
    this.setState(
      {
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.surfaceChart();
          this.updateFn();
          clearTimeout(timerSelect);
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
          this.surfaceChart();
          this.updateFn();
        }
      );
    }
  };
  // 图表展开折叠
  collapseChange = (key) => {
    if (key.includes("wireframeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#wireframeSet-color",
          "wireframeSet",
          "wireframe_color"
        );
      });
    }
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
    if (key.includes("zAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#zAxisSet-title-color",
          "zAxisSet",
          "z_title_color"
        );
      });
    }
    if (key.includes("axisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#axisSet-label-color",
          "axisSet",
          "axis_label_color"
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
            this.updateFn();
            this.surfaceChart();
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
        this.myEcharts.dispose();
        this.surfaceChart();
      }
    );
  };

  // 下载
  downloadButton = () => {
    let canvas = document.querySelector("#pci-img-surface canvas");
    if (!canvas) {
      message.warning("暂无数据！");
      return;
    }

    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "3D曲面图";
    a.click();
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      zoomIn,
      columns,
      update,
      line_style,
      line_group,
      lineGroup,
      colorsArr,
      plot_data,
      project_id,
      dataSource,
      submitState,
      plot_file_path,
      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 绘图方法
  surfaceChart = () => {
    const {
      colorsArr,
      plot_data,
      projection,

      wireframe_color,
      wireframe_size,
      wireframe_opacity,
      wireframe_shading,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,

      z_title,
      z_title_font,
      z_title_size,
      z_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color
    } = this.state;

    if (!plot_data.length) return;

    let container = document.querySelector("#pci-img-surface");
    this.myEcharts = echarts.init(container);
    this.myEcharts.clear();
    console.log(plot_data);

    let options = {
      tooltip: {},
      backgroundColor: "#fff",
      visualMap: {
        show: false,
        min: -1,
        max: 1,
        inRange: {
          color: colorsArr
        }
      },
      xAxis3D: {
        type: "value",
        name: x_title,
        nameTextStyle: {
          color: x_title_color,
          fontFamily: x_title_font,
          fontSize: x_title_size
        }
      },
      yAxis3D: {
        type: "value",
        name: y_title,
        nameTextStyle: {
          color: y_title_color,
          fontFamily: y_title_font,
          fontSize: y_title_size
        }
      },
      zAxis3D: {
        type: "value",
        name: z_title,
        nameTextStyle: {
          color: z_title_color,
          fontFamily: z_title_font,
          fontSize: z_title_size
        }
      },
      grid3D: {
        boxWidth: 90,
        boxHeight: 90,
        boxDepth: 90,
        top: -70,
        left: "2.5%",
        viewControl: {
          projection: projection
        },
        axisLine: {
          lineStyle: {
            width: 1,
            color: "#555"
          }
        },
        axisLabel: {
          textStyle: {
            color: axis_label_color,
            fontFamily: axis_label_font,
            fontSize: axis_label_size
          }
        }
      },
      series: [
        {
          type: "surface",
          name: "surface",
          wireframe: {
            show: true,
            lineStyle: {
              color: wireframe_color,
              width: wireframe_size
            }
          },
          itemStyle: {
            opacity: wireframe_opacity
          },
          shading: wireframe_shading,
          data: plot_data
        }
      ]
    };
    this.myEcharts.setOption(options);
    // echarts自适应
    window.onresize = this.myEcharts.resize;
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  render() {
    const {
      tab,
      submitState,
      plot_file_path,
      zoomIn,
      columns,
      dataSource,
      color_name,
      projection,

      wireframe_color,
      wireframe_size,
      wireframe_opacity,
      wireframe_shading,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,

      z_title,
      z_title_font,
      z_title_size,
      z_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color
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
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div
              style={{ display: "flex", alignItems: "center" }}
              className="pc-item1-img"
            >
              <div
                id="pci-img-surface"
                className={`pci-img-surface ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "100%",
                  minWidth: 500,
                  height: "100%"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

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

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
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
                    selectValue={color_name}
                    colorArrIcon={gradientColorsArr}
                    selectChange={(value) =>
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
                  <RadioWordwrap
                    value={projection}
                    labelName="投影方式"
                    radioArr={projectionArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "projection")
                    }
                  />
                </Panel>
                <Panel
                  key="wireframeSet"
                  header={
                    <TooltipComponent content="曲面设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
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
                    网格线
                  </div>

                  <NodeSizeInput
                    endMax={5}
                    step={0.1}
                    sliderMax={5}
                    labelName="粗细"
                    sliderValue={Number(wireframe_size)}
                    sliderChange={(value) =>
                      this.selectChange(value, "wireframe_size", "slider")
                    }
                    inputValue={wireframe_size.toString()}
                    inputBlur={(e) =>
                      this.inputBlur(e.target.value, "wireframe_size")
                    }
                    inputChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "wireframe_size",
                        "input"
                      )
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
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />

                  <CustomColorComponent
                    colorBg={wireframe_color}
                    labelName="颜色"
                    colorClass="wireframeSet-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 9
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  {/* </div> */}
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
                    曲面
                  </div>
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(wireframe_opacity)}
                    sliderChange={(value) =>
                      this.selectChange(value, "wireframe_opacity", "slider")
                    }
                    inputValue={wireframe_opacity.toString()}
                    inputBlur={(e) =>
                      this.inputBlur(e.target.value, "wireframe_opacity")
                    }
                    inputChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "wireframe_opacity",
                        "input"
                      )
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: -3
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 215
                    }}
                    inputWrapStyle={{
                      width: 215
                    }}
                  />
                  <SelectComponent
                    labelName="样式"
                    value={wireframe_shading}
                    selectArr={wireframeShading}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginLeft: 5,
                      marginRight: 0
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25
                    }}
                    selectChange={(value) =>
                      this.selectChange(value, "wireframe_shading")
                    }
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
                    inputChange={(e) =>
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
                    inputChange={(e) =>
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
                <Panel
                  key="zAxisSet"
                  header={
                    <TooltipComponent content="Z轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={z_title}
                    colorBg={z_title_color}
                    sizeValue={z_title_size}
                    familyValue={z_title_font}
                    colorClass="zAxisSet-title-color"
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "z_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "z_title_size" : "z_title_font";
                      this.selectChange(value, font, "zAxisSet");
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
                <Panel
                  key="axisSet"
                  header={
                    <TooltipComponent
                      content="坐标轴设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="标签样式"
                    colorBg={axis_label_color}
                    sizeValue={axis_label_size}
                    familyArr={familyStaticArr}
                    familyValue={axis_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="axisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "axis_label_size" : "axis_label_font";
                      this.selectChange(value, font, "axisSet");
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
