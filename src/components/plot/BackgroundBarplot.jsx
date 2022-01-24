import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import * as echarts from "echarts";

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
  heatMapColor,
  RadioWordwrap,
  heatMapcoloArr,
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
const opacityRe = /^((0(\.|(\.\d{0,2})?))|1)?$/;

const rotateArr = [0, 30, 45, 60, 90];
const blurObj = {
  bg_opacity: 0.05
};

const singleLinear = [
  {
    name: "单色",
    value: "single"
  },
  {
    name: "渐变色",
    value: "linear"
  }
];

const sortArr = [
  {
    name: "不排序",
    value: "no"
  },
  {
    name: "按数值",
    value: "number"
  },
  {
    name: "按名称",
    value: "name"
  }
];

const sortMethod = (data, value) => {
  let category = [];
  let plot_data = [];
  data.sort((a, b) => {
    return a[value] - b[value];
  });
  data.forEach(item => {
    category.push(item.name);
    plot_data.push(item.value);
  });
  return {
    category,
    plot_data
  };
};
export default class BackgroundBarplot extends Component {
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
    plotData: [],
    plot_data: [],
    category: [],
    linearArr: [],
    dataSource: [],
    categoryOrigin: [],
    modalVisible: false,

    color_type: "single",
    single_color: "#188df0",
    linear_color: "first_color",
    bg_color: "#000",
    bg_opacity: 0.05,
    sort_type: "no",

    main_title: "",
    main_title_size: 14,
    main_title_font: "Arial",
    main_title_color: "#000000",

    x_title: "",
    x_title_size: 14,
    x_title_font: "Arial",
    x_title_color: "#000000",

    x_label_size: 14,
    x_label_rotate: 0,
    x_label_font: "Arial",
    x_label_color: "#999999",

    y_title: "",
    y_title_size: 14,
    y_title_font: "Arial",
    y_title_color: "#000000",

    y_label_size: 14,
    y_label_font: "Arial",
    y_label_color: "#999999",

    label_size: 14,
    label_rotate: 0,
    label_font: "Arial",
    label_enable: true,
    label_color: "#999999"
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
    } else if (sessionStorage.getItem("BackgroundBarplot")) {
      this.setState(
        {
          zoomIn: false,
          ...JSON.parse(sessionStorage.getItem("BackgroundBarplot"))
        },
        () => {
          this.bgBarChart();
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
    sessionStorage.removeItem("BackgroundBarplot");
  }

  // 示例接口
  sampleFn = type => {
    let { linear_color } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=BackgroundBarplot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              ...this.dataFn(linear_color),
              plot_file_path: data.data.data_path,
              plotData: data.json.plot_data.data,
              plot_data: data.json.plot_data.data,
              category: data.json.plot_data.category,
              categoryOrigin: data.json.plot_data.category
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.bgBarChart();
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
              plotData: data.plot_data.plot_data.data,
              plot_data: data.plot_data.plot_data.data,
              ...this.dataFn(data.param_data.linear_color),
              category: data.plot_data.plot_data.category,
              categoryOrigin: data.plot_data.plot_data.category
            },
            () => {
              this.bgBarChart();
              sessionStorage.setItem(
                "BackgroundBarplot",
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
      plot_name: "BackgroundBarplot",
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
            plotData: data.plot_data.plot_data.data,
            plot_data: data.plot_data.plot_data.data,
            category: data.plot_data.plot_data.category,
            categoryOrigin: data.plot_data.plot_data.category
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
              this.bgBarChart();
              sessionStorage.setItem(
                "BackgroundBarplot",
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
          sessionStorage.setItem(
            "BackgroundBarplot",
            JSON.stringify(this.state)
          );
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
    let { color_type, plotData, categoryOrigin } = this.state;
    if (color_type === "linear" && name === "linear_color") {
      let colors = heatMapColor[value];
      let linearArr = this.state.linearArr;
      linearArr[0].color = colors[1];
      linearArr[1].color = colors[0];
      obj = {
        linearArr
      };
    } else if (name === "sort_type") {
      let data = [];
      plotData.forEach((item, index) => {
        data.push({
          name: categoryOrigin[index],
          value: item
        });
      });
      if (value === "no") {
        obj = {
          plot_data: JSON.parse(JSON.stringify(plotData)),
          category: JSON.parse(JSON.stringify(categoryOrigin))
        };
      } else if (value === "number") {
        obj = sortMethod(data, "value");
      } else {
        obj = sortMethod(data, "name");
      }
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
          this.bgBarChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    if (name === "bg_opacity") {
      if (!opacityRe.test(value)) return;
    }
    this.setState(
      {
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.bgBarChart();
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
          this.bgBarChart();
          this.updateFn();
        }
      );
    }
  };
  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-single-color",
          "chartSet",
          "single_color"
        );
        this.bindColpickMethods("#chartSet-bg-color", "chartSet", "bg_color");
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
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#labelSet-label-color",
          "labelSet",
          "label_color"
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
            this.bgBarChart();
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
        this.bgBarChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-parallel svg");
    downloadImg(
      svg,
      "背景柱状图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, lineGroup, color_name) => {
    console.log(lineGroup);
    let obj = {};
    if (type === "ok") {
      obj = {
        linearArr: lineGroup,
        linear_color: color_name
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.updateFn();
          this.bgBarChart();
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
      update,
      plotData,
      category,
      linearArr,
      line_style,
      line_group,
      lineGroup,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      categoryOrigin,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  dataFn = colorName => {
    let colors = heatMapColor[colorName];
    return {
      linearArr: [
        {
          name: "light",
          selected: true,
          color: colors[1]
        },
        {
          name: "dark",
          selected: false,
          color: colors[0]
        }
      ]
    };
  };

  // 绘图方法
  bgBarChart = () => {
    const {
      plot_data,
      category,
      linearArr,

      color_type,
      single_color,
      linear_color,
      bg_color,
      bg_opacity,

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

      label_font,
      label_size,
      label_color,
      label_rotate,
      label_enable
    } = this.state;

    if (!plot_data.length) return;

    let obj = {};
    if (color_type === "single") {
      obj = {
        itemStyle: {
          opacity: 1,
          color: single_color
        }
      };
    } else {
      obj = {
        itemStyle: {
          opacity: 1,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: linearArr[0].color },
            { offset: 0.7, color: linearArr[1].color },
            { offset: 1, color: linearArr[1].color }
          ])
        },
        emphasis: {
          itemStyle: {
            opacity: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 1, color: linearArr[0].color },
              { offset: 1, color: linearArr[1].color },
              { offset: 1, color: linearArr[1].color }
            ])
          }
        }
      };
    }

    let container = document.querySelector("#pci-img-parallel");
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    this.myEcharts.clear();
    let options = {
      backgroundColor: "#fff",
      title: {
        top: 20,
        text: main_title,
        left: "center",
        // padding: [10, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      tooltip: {},
      xAxis: {
        data: category,
        name: x_title,
        nameLocation: "center",
        nameTextStyle: {
          color: x_title_color,
          fontSize: x_title_size,
          fontFamily: x_title_font,
          padding: [20, 0, 0, 0]
        },
        axisLabel: {
          rotate: -x_label_rotate,
          color: x_label_color,
          fontSize: x_label_size,
          fontFamily: x_label_font
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#666"
          }
        }
      },
      yAxis: {
        name: y_title,
        nameTextStyle: {
          color: y_title_color,
          fontSize: y_title_size,
          fontFamily: y_title_font,
          padding: 30
        },
        nameLocation: "center",
        axisLabel: {
          color: y_label_color,
          fontSize: y_label_size,
          fontFamily: y_label_font
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#666"
          }
        }
      },
      series: [
        {
          ...obj,
          type: "bar",
          label: {
            show: label_enable,
            align: "center",
            position: "top",
            color: label_color,
            verticalAlign: "middle",
            rotate: -label_rotate,
            fontSize: label_size,
            fontFamily: label_font
          },
          showBackground: true,
          backgroundStyle: {
            color: bg_color,
            opacity: Number(bg_opacity)
          },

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
      linearArr,
      dataSource,

      color_type,
      single_color,
      linear_color,
      bg_color,
      bg_opacity,
      sort_type,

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

      label_enable,
      label_size,
      label_font,
      label_color,
      label_rotate,

      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={linear_color}
            modalVisible={modalVisible}
            category_color={linearArr}
            colorIconArr={heatMapcoloArr}
            colorValueObj={heatMapColor}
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
              title="背景柱状图"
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
                id="pci-img-parallel"
                className={`pci-img-parallel ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  height: "100%",
                  top: "50%",
                  left: "50%",
                  paddingBottom: 20,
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
                  <RadioWordwrap
                    value={color_type}
                    labelName="图标类型"
                    radioArr={singleLinear}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "color_type")
                    }
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={linear_color}
                    colorArrIcon={heatMapcoloArr}
                    selectChange={value =>
                      this.selectChange(value, "linear_color")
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
                      display: color_type === "linear" ? "flex" : "none",
                      paddingLeft: 25
                    }}
                  />

                  <CustomColorComponent
                    labelName="图表颜色"
                    colorBg={single_color}
                    colorClass="chartSet-single-color"
                    customColorStyle={{
                      display: color_type === "single" ? "flex" : "none",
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

                  <CustomColorComponent
                    labelName="背景色"
                    colorBg={bg_color}
                    colorClass="chartSet-bg-color"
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
                  <NodeSizeInput
                    endMax={1}
                    step={0.01}
                    sliderMax={1}
                    labelName="背景透明度"
                    sliderValue={Number(bg_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "bg_opacity", "slider")
                    }
                    inputValue={bg_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "bg_opacity")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "bg_opacity", "input")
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
                  <RadioWordwrap
                    value={sort_type}
                    labelName="排序方式"
                    radioArr={sortArr}
                    radioStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "sort_type")}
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
                      paddingLeft: 10
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    themeBox={{
                      marginTop: 25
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
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      paddingLeft: 10
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    themeBox={{
                      marginTop: 25
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={label_enable}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "label_enable")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={label_color}
                    sizeValue={label_size}
                    familyValue={label_font}
                    rotateValue={label_rotate}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="labelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "label_size"
                          : type === "rotate"
                          ? "label_rotate"
                          : "label_font";
                      this.selectChange(value, font, "labelSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      paddingLeft: 10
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
