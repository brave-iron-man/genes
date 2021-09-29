import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import * as echarts from "echarts";
import echartsGL from "echarts-gl";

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
  gradientColorsArr,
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
  gradientColorsCollectionOther,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  MultiSelectComponent,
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

const blurObj = {
  wireframe_size: 1,
  wireframe_opacity: 1
};
export default class SurfacePlot extends Component {
  state = {
    tab: 0,
    error: "",
    update: false,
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
    plot_data: [],
    dataSource: [],

    colorsArr: gradientColorsCollectionOther["Bwr"],
    color_name: "Bwr",
    projection: "perspective",

    // wireframe: true,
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
    x_title_size: 12,
    x_title_color: "#000000",

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000",

    z_title: "",
    z_title_font: "Arial",
    z_title_size: 12,
    z_title_color: "#000000",

    axis_label_font: "Arial",
    axis_label_size: 12,
    axis_label_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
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
    clearTimeout(timerSelect);
    sessionStorage.removeItem("SurfacePlot");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=Surface3DPlot")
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
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.surfaceChart();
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
          let colorsArr =
            gradientColorsCollectionOther[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorsArr,
              project_id: id,
              submitState: 2,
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
      plot_name: "Surface3DPlot",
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
              this.updateFn();
              this.surfaceChart();
              sessionStorage.setItem("SurfacePlot", JSON.stringify(this.state));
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
          sessionStorage.setItem("SurfacePlot", JSON.stringify(this.state));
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
  collapseChange = key => {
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
  downloadButton = type => {
    this.myEcharts.getImage();
    // this.myEcharts.on("restore ", function () {
    //   console.log(111);
    // });
    // return;
    // const { plot_data } = this.state;
    // if (!plot_data.length) return;
    // let svg = document.querySelector("#pci-img-surface svg");
    // downloadImg(
    //   svg,
    //   "平行线图",
    //   type,
    //   svg.clientWidth,
    //   svg.clientHeight,
    //   handleFetchPostJson,
    //   message
    // );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      columns,
      update,
      line_style,
      line_group,
      lineGroup,
      colorsArr,
      plot_data,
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

  // 绘图方法
  surfaceChart = () => {
    const {
      colorsArr,
      plot_data,

      color_name,
      projection,

      // wireframe,
      wireframe_color,
      wireframe_size,
      wireframe_opacity,
      wireframe_shading,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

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
    let options = {
      tooltip: {},
      backgroundColor: "#fff",
      // title: {
      //   text: main_title,
      //   left: "center",
      //   padding: [30, 0, 0, 0],
      //   textStyle: {
      //     color: main_title_color,
      //     fontFamily: main_title_font,
      //     fontSize: main_title_size
      //   }
      // },
      visualMap: {
        show: false,
        // dimension: 2,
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
        // boxWidth: 90,
        // boxHeight: 90,
        // boxDepth: 90,
        // zlevel: -5,
        viewControl: {
          projection: projection
          // alpha: 50,
          // beta: 20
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
            // show: wireframe,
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
      projection,

      // wireframe,
      wireframe_color,
      wireframe_size,
      wireframe_opacity,
      wireframe_shading,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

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
              title="3D曲面图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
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
                  // top: "50%",
                  // left: "50%",
                  // paddingBottom: 20,
                  // transform: "translate(-50%, -50%)"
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
                    selectValue={color_name}
                    colorArrIcon={gradientColorsArr}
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
                    radioChange={value =>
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
                  {/* <SingleCheckbox
                    labelName="网格线"
                    checkedName="显示"
                    checked={wireframe}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "wireframe")
                    }
                  /> */}

                  {/* <div className={`${wireframe ? "" : " hide"}`}> */}
                  <NodeSizeInput
                    endMax={5}
                    step={0.1}
                    sliderMax={5}
                    labelName="粗细"
                    sliderValue={Number(wireframe_size)}
                    sliderChange={value =>
                      this.selectChange(value, "wireframe_size", "slider")
                    }
                    inputValue={wireframe_size.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "wireframe_size")
                    }
                    inputChange={e =>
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
                    sliderChange={value =>
                      this.selectChange(value, "wireframe_opacity", "slider")
                    }
                    inputValue={wireframe_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "wireframe_opacity")
                    }
                    inputChange={e =>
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
                    selectChange={value =>
                      this.selectChange(value, "wireframe_shading")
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
                    inputChange={e =>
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
