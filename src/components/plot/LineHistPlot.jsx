import React, { Component } from "react";
import { message, Icon } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  deepcopy
} from "../../utils/tableMethods";
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartSelectPlot,
  ChartSelectPlotType,
  ChartCheckComponent,
  heatMapcoloArr,
  heatMapColor,
  ChartColorSelect,
  downloadArr,
  ChartSliderInputPlot,
  ChartRadioComponent,
  ColorColpickComponent,
  getTokenFn
} from "../common/analysisCommon/FormComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import { IconFont } from "../common/IconFontComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

const echarts5 = require("../../utils/echarts.min.js");

const iconArr = [
  { icon: "icon-circle2", value: "Circle" },
  { icon: "icon-diamond2", value: "Diamond" },
  { icon: "icon-rect1", value: "Rect" },
  { icon: "icon-rect_1", value: "RoundRect" },
  { icon: "icon-pin1", value: "Pin" },
  { icon: "icon-triangle4", value: "Triangle" },
  { icon: "icon-arrow1", value: "Arrow" }
];
const imageArr = [
  { img: "straigh_line", value: "0" },
  { img: "short_straight_line", value: "10 10" },
  { img: "point", value: "2 2" },
  { img: "dash_dot", value: "10 10 2 2" },
  { img: "long_dash", value: "2 10 2 2" }
];

const symbolArr = [],
  lineShapeArr = [];

iconArr.forEach(item => {
  let obj = {};
  obj.name = (
    <IconFont icon={item.icon} style={{ color: "#ccc", fontSize: 18 }} />
  );
  obj.value = item.value;
  symbolArr.push(obj);
});

imageArr.forEach(item => {
  let obj = {};
  obj.name = (
    <img src={require(`../../image/${item.img}.png`)} style={{ width: 180 }} />
  );
  obj.value = item.value;
  lineShapeArr.push(obj);
});

const imageTypeArr = [
  {
    icon: "icon-g_pictorialBar",
    selectIcon: "icon-pictorialBar",
    name: "pictorialBar",
    value: "pictorialBar"
  },
  {
    icon: "icon-g_bar",
    selectIcon: "icon-bar",
    name: "bar",
    value: "Bar"
  }
];

let new_heatMapColor = deepcopy(heatMapColor);
for (let key in new_heatMapColor) {
  new_heatMapColor[key].pop();
}

class LineHistPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      activeKey: [],
      key_arr: [],
      chartParam: {
        background_type: false,
        bar_width: 40,
        isLine: false
      },
      shortBarParam: {
        color_type: "color",
        color_name: "fourth_color",
        short_color: "#6AC1C8"
      },
      longBarParam: {
        bar_enabled: true,
        style: "Bar",
        long_color: "#81d8db"
      },
      lineParam: {
        line_color: "#426ff5",
        line_style: "0",
        line_width: 2.5,
        line_display: true
      },
      pointParam: {
        point_enabled: false,
        point_color: "#003ef7",
        point_type: "Circle",
        point_size: 10
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 14,
        x_title_color: "#000000",
        x_text_size: 14,
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 14,
        y_title_color: "#000000",
        y_text_size: 14,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: 14,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("LineHistPlot")) {
      this.setState(
        {
          ...getItem("LineHistPlot")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      lineParam,
      pointParam,
      shortBarParam,
      longBarParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      lineParam: lineParam,
      pointParam: pointParam,
      shortBarParam: shortBarParam,
      longBarParam: longBarParam
    };
    handleFetchGet(`${cloudApi.LineHistPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
          }
          if (lineParam.hasOwnProperty(key)) {
            param.lineParam[key] = value;
          }
          if (shortBarParam.hasOwnProperty(key)) {
            param.shortBarParam[key] = value;
          }
          if (pointParam.hasOwnProperty(key)) {
            param.pointParam[key] = value;
          }
          if (longBarParam.hasOwnProperty(key)) {
            param.longBarParam[key] = value;
          }
        }
        let data = dataReorganization(data_file.show_data);
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            chartOpen: true,
            plot_data: plot_data
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { shortBarParam, category_color, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let backup_data = new_heatMapColor[shortBarParam.color_name];
          let category_color1 = [
            { name: "lower", color: "", selected: true },
            { name: "high", color: "", selected: false }
          ];
          category_color1.forEach((item, index) => {
            item.color = backup_data[index];
          });
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            backup_data,
            shortBarParam.color_name
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createChart();
          }
        );
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("LineHistPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.LineHistPlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const plot_data = res.data.json.plot_data;
        this.setState(
          {
            plot_file_path: data.data_path,
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            plot_data: plot_data
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  updateMethod = (param, name) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
    if (param == "chartParam") {
      if (name == "background_type") {
        let color = chartParam.background_type ? "#ffffff" : "#000000";
        this.myChart.setOption({
          backgroundColor: chartParam.background_type ? "#0f375f" : "#ffffff"
        });
        this.myChart.setOption({
          legend: {
            textStyle: {
              color: color
            }
          },
          xAxis: {
            axisLine: {
              lineStyle: {
                color: color
              }
            },
            axisLabel: {
              color: color
            }
          },
          yAxis: {
            axisLine: {
              lineStyle: {
                color: color
              }
            },
            axisLabel: {
              color: color
            }
          }
        });
        xaxisParam.x_text_color = color;
        yaxisParam.y_text_color = color;
        legendParam.legend_text_color = color;
      }
      if (name == "bar_width") {
        this.createChart();
      }
    } else if (param == "themeParam") {
      this.myChart.setOption({
        title: {
          text: themeParam.main_title,
          textStyle: {
            color: themeParam.main_title_color,
            fontFamily: themeParam.main_title_font,
            fontSize: themeParam.main_title_size
          }
        }
      });
    } else if (param == "xaxisParam") {
      this.myChart.setOption({
        xAxis: {
          axisLabel: {
            color: xaxisParam.x_text_color,
            fontFamily: xaxisParam.x_text_font,
            fontSize: xaxisParam.x_text_size
          },
          name: xaxisParam.x_title,
          nameTextStyle: {
            color: xaxisParam.x_title_color,
            fontFamily: xaxisParam.x_title_font,
            fontSize: xaxisParam.x_title_size
          }
        }
      });
    } else if (param == "yaxisParam") {
      this.myChart.setOption({
        yAxis: {
          axisLabel: {
            color: yaxisParam.y_text_color,
            fontFamily: yaxisParam.y_text_font,
            fontSize: yaxisParam.y_text_size
          },
          name: yaxisParam.y_title,
          nameTextStyle: {
            color: yaxisParam.y_title_color,
            fontFamily: yaxisParam.y_title_font,
            fontSize: yaxisParam.y_title_size
          }
        }
      });
    } else if (param == "legendParam") {
      this.myChart.setOption({
        legend: {
          textStyle: {
            color: legendParam.legend_text_color,
            fontFamily: legendParam.legend_text_font,
            fontSize: legendParam.legend_text_size
          }
        }
      });
    } else if (param == "shortBarParam") {
      if (
        name == "short_color" ||
        name == "color_type" ||
        name == "color_name"
      ) {
        this.resizeChange("color_name");
      }
    } else if (
      param == "lineParam" ||
      param == "pointParam" ||
      param == "longBarParam"
    ) {
      this.createChart();
    }
    this.setState(
      {
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      () => {
        if (name == "color_type" || name == "line_display") {
          this.colorSelectWrap();
        }
      }
    );
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  swapClick = () => {
    const { chartParam } = this.state;
    chartParam.isLine = !chartParam.isLine;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.updateFn();
        this.resizeChange();
      }
    );
  };

  colorSelectWrap = () => {
    const {
      themeParam,
      yaxisParam,
      xaxisParam,
      legendParam,
      shortBarParam,
      longBarParam,
      lineParam,
      pointParam
    } = this.state;
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".theme-color",
      "themeParam"
    );
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color", "xaxisParam");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color", "yaxisParam");
    this.colorSelect(
      xaxisParam,
      "x_text_color",
      ".xaxis-text-color",
      "xaxisParam"
    );
    this.colorSelect(
      yaxisParam,
      "y_text_color",
      ".yaxis-text-color",
      "yaxisParam"
    );
    this.colorSelect(
      legendParam,
      "legend_title_color",
      ".legend-title-color",
      "legendParam"
    );
    this.colorSelect(
      legendParam,
      "legend_text_color",
      ".legend-text-color",
      "legendParam"
    );
    this.colorSelect(
      shortBarParam,
      "short_color",
      ".shortBarParam-color",
      "shortBarParam"
    );
    this.colorSelect(lineParam, "line_color", ".lineParam-color", "lineParam");
    this.colorSelect(
      pointParam,
      "point_color",
      ".pointParam-color",
      "pointParam"
    );
    this.colorSelect(
      longBarParam,
      "long_color",
      ".longBarParam-color",
      "longBarParam"
    );
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.updateMethod(param_name, key);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      shortBarParam,
      longBarParam,
      lineParam,
      pointParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      lineParam,
      pointParam,
      shortBarParam,
      longBarParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.LineHistPlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          const plot_data = res.data.plot_data.plot_data;
          this.setState(
            {
              submitState: 1,
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              plot_data: plot_data
            },
            () => {
              this.saveArg();
              this.resizeChange("color_name");
            }
          );
        } else {
          this.setState({
            submitState: 0
          });
          message.error(res.data.message);
        }
      }
    );
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.LineHistPlot, this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            tab: 1,
            project_id: res.data.project_id
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendPram: stateValue.legendParam,
      lineParam: stateValue.lineParam,
      pointParam: stateValue.pointParam,
      shortBarParam: stateValue.shortBarParam,
      longBarParam: stateValue.longBarParam,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      key_arr: stateValue.key_arr
    };
    setItem("LineHistPlot", plotparams);
  };

  createChart = () => {
    const {
      plot_data,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      lineParam,
      pointParam,
      shortBarParam,
      longBarParam,
      category_color,
      key_arr
    } = this.state;
    let category = [],
      lineData = [],
      barData = [],
      key_arr1 = [];
    if (key_arr.length == 0) {
      for (let key in plot_data[0]) {
        key_arr1.push(key);
      }
      key_arr1.splice(key_arr1.indexOf("category"), 1);
      this.setState({
        key_arr: key_arr1
      });
    } else {
      key_arr1 = key_arr;
    }

    plot_data.forEach(item => {
      category.push(item.category);
      lineData.push(item[key_arr1[chartParam.isLine ? 0 : 1]]);
      barData.push(item[key_arr1[chartParam.isLine ? 1 : 0]]);
    });
    const chartDom = document.getElementById("LineHistPlot");
    this.myChart = echarts5.init(chartDom, null, { renderer: "svg" });
    let option = {
      backgroundColor: chartParam.background_type ? "#0f375f" : "#ffffff",
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        },
        formatter: `{b}<br />${
          key_arr1[chartParam.isLine ? 0 : 1]
        }: {c0}<br />${key_arr1[chartParam.isLine ? 1 : 0]}: {c1}`
      },
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "3%",
        textStyle: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      legend: {
        data: key_arr1,
        top: "middle",
        right: "10",
        orient: "vertical",
        itemGap: 15,
        textStyle: {
          color: legendParam.legend_text_color,
          fontFamily: legendParam.legend_text_font,
          fontSize: legendParam.legend_text_size
        }
      },
      grid: {
        right: "120"
      },
      xAxis: {
        data: category,
        axisTick: {
          alignWithLabel: true
        },
        boundaryGap: true,
        axisLine: {
          lineStyle: {
            color: chartParam.background_type ? "#ffffff" : "#000000"
          }
        },
        axisLabel: {
          color: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font,
          fontSize: xaxisParam.x_text_size
        },
        name: xaxisParam.x_title,
        nameGap: 40,
        nameLocation: "middle",
        nameTextStyle: {
          color: xaxisParam.x_title_color,
          fontFamily: xaxisParam.x_title_font,
          fontSize: xaxisParam.x_title_size
        }
      },
      yAxis: {
        axisTick: { show: true },
        splitLine: { show: false },
        axisLine: {
          show: true,
          lineStyle: {
            color: chartParam.background_type ? "#ffffff" : "#000000"
          }
        },
        axisLabel: {
          color: yaxisParam.y_text_color,
          fontFamily: yaxisParam.y_text_font,
          fontSize: yaxisParam.y_text_size
        },
        name: yaxisParam.y_title,
        nameGap: 50,
        nameLocation: "middle",
        nameTextStyle: {
          color: yaxisParam.y_title_color,
          fontFamily: yaxisParam.y_title_font,
          fontSize: yaxisParam.y_title_size
        }
      },
      series: [
        {
          name: key_arr1[chartParam.isLine ? 0 : 1],
          type: "line",
          smooth: true,
          showAllSymbol: true,
          symbol: !pointParam.point_enabled
            ? `empty${pointParam.point_type}`
            : pointParam.point_type.toLowerCase(),
          symbolSize: pointParam.point_size,
          data: lineData,
          lineStyle: {
            color: lineParam.line_color,
            type: lineParam.line_style.split(" "),
            width: lineParam.line_width,
            opacity: lineParam.line_display ? 1 : 0
          },
          itemStyle: {
            color: pointParam.point_color
          }
        },
        {
          name: key_arr1[chartParam.isLine ? 1 : 0],
          type: "bar",
          barWidth: `${chartParam.bar_width}%`,
          itemStyle: {
            barBorderRadius: 5,
            color:
              shortBarParam.color_type == "color"
                ? new echarts5.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: category_color[0].color },
                    { offset: 1, color: category_color[1].color }
                  ])
                : shortBarParam.short_color
          },
          data: barData
        },
        {
          name: key_arr1[chartParam.isLine ? 1 : 0],
          type: "bar",
          barGap: "-100%",
          barWidth: `${chartParam.bar_width}%`,
          itemStyle: {
            opacity: longBarParam.bar_enabled ? 0.5 : 0,
            color:
              longBarParam.style !== "Bar"
                ? new echarts5.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: "rgba(20,200,212,0.5)" },
                    { offset: 0.5, color: "rgba(20,200,212,0.2)" },
                    { offset: 1, color: "rgba(20,200,212,0)" }
                  ])
                : longBarParam.long_color
          },
          z: -12,
          data: lineData
        },
        {
          name: "dotted",
          type: longBarParam.style,
          symbol: "rect",
          itemStyle: {
            color: longBarParam.long_color,
            opacity: longBarParam.bar_enabled ? 0.5 : 0
          },
          symbolRepeat: true,
          symbolSize: [12, 4],
          symbolMargin: 1,
          z: -10,
          data: lineData
        }
      ]
    };
    this.myChart.setOption(option);
    this.myChart.resize();
  };

  downloadButton = value => {
    const svg = document.querySelector("#LineHistPlot").querySelector("svg");
    svg.removeAttribute("style");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "折线柱状图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleOk = old_obj => {
    const shortBarParam = this.state.shortBarParam;
    shortBarParam.color_name = old_obj.color_name;
    this.setState(
      {
        shortBarParam: shortBarParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };
  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      width,
      height,
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      lineParam,
      pointParam,
      longBarParam,
      shortBarParam,
      chartOpen,
      activeKey,
      category_color,
      modalVisible,
      resetColor,
      old_obj,
      key_arr
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: new_heatMapColor,
            color_name: shortBarParam.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                className="LineHistPlot"
                id="LineHistPlot"
                style={{ width: width, height: height, marginTop: "20px" }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartCheckComponent
                      {...{
                        param_name: "chartParam",
                        name: "background_type",
                        param: chartParam,
                        element_name: "主题背景",
                        check_name: "深色模式",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "bar_width",
                        element_name: "柱形间距",
                        formValueChange: this.formValueChange,
                        prevIcon: "icon-column_width",
                        nextIcon: "icon-column_narrow",
                        min: 1,
                        max: 100,
                        step: 1
                      }}
                    />
                    <div
                      className="chart-style cancel-border-bottom"
                      style={{ marginTop: "20px", paddingBottom: "10px" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        数值切换
                      </div>
                      <div>
                        <span style={{ marginRight: "30px", fontSize: "14px" }}>
                          line
                        </span>
                        <span
                          style={{
                            border: "1px solid #ccc",
                            padding: "5px 20px"
                          }}
                        >
                          {key_arr[chartParam.isLine ? 0 : 1]}
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "inline-block",
                        position: "relative",
                        top: "0px",
                        left: "165px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.swapClick}
                    >
                      <Icon type="swap" rotate={90} />
                    </div>
                    <div
                      className="chart-style cancel-border-bottom"
                      style={{ paddingTop: "10px" }}
                    >
                      <div className="chart-color-item1 new-chart-title"></div>
                      <div>
                        <span style={{ marginRight: "30px", fontSize: "14px" }}>
                          bar
                        </span>
                        <span
                          style={{
                            border: "1px solid #ccc",
                            padding: "5px 20px"
                          }}
                        >
                          {key_arr[chartParam.isLine ? 1 : 0]}
                        </span>
                      </div>
                    </div>
                  </PanelList>
                )}

                {PanelContainer(
                  "短柱设置",
                  "shortBarParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartRadioComponent
                      {...{
                        name: "color_type",
                        param: shortBarParam,
                        param_name: "shortBarParam",
                        element_name: "颜色模式",
                        radioArr: [
                          { name: "彩色", value: "color" },
                          { name: "单色", value: "single" }
                        ],
                        formValueChange: this.formValueChange
                      }}
                    />
                    {shortBarParam.color_type == "color" ? (
                      <ChartColorSelect
                        {...{
                          param: shortBarParam,
                          param_name: "shortBarParam",
                          name: "color_name",
                          formValueChange: this.formValueChange,
                          modalContent: this.modalContent,
                          isModal: true,
                          selectList: heatMapcoloArr,
                          element_name: "颜色"
                        }}
                      />
                    ) : (
                      <ColorColpickComponent
                        {...{
                          classType: "shortBarParam-color",
                          colpick_color: shortBarParam.short_color,
                          title: "颜色"
                        }}
                      />
                    )}
                  </PanelList>
                )}

                {PanelContainer(
                  "长柱设置",
                  "longBarParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartCheckComponent
                      {...{
                        param_name: "longBarParam",
                        name: "bar_enabled",
                        param: longBarParam,
                        element_name: "长柱",
                        check_name: "显示",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartSelectPlotType
                      {...{
                        imageTypeArr: imageTypeArr,
                        name: "style",
                        param: longBarParam,
                        param_name: "longBarParam",
                        formValueChange: this.formValueChange,
                        element_name: "形状"
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "longBarParam-color",
                        colpick_color: longBarParam.long_color,
                        title: "颜色",
                        style: { marginTop: 10 }
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "折线设置",
                  "lineParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartCheckComponent
                      {...{
                        param_name: "lineParam",
                        name: "line_display",
                        param: lineParam,
                        element_name: "线条",
                        check_name: "显示",
                        formValueChange: this.formValueChange
                      }}
                    />
                    {lineParam.line_display ? (
                      <div>
                        <ColorColpickComponent
                          {...{
                            classType: "lineParam-color",
                            colpick_color: lineParam.line_color,
                            title: "线条颜色"
                          }}
                        />
                        <ChartSelectPlot
                          {...{
                            param: lineParam,
                            param_name: "lineParam",
                            name: "line_style",
                            element_name: "线条样式",
                            selectArr: lineShapeArr,
                            formValueChange: this.formValueChange
                          }}
                        />
                        <ChartSliderInputPlot
                          {...{
                            param: lineParam,
                            param_name: "lineParam",
                            name: "line_width",
                            element_name: "线条粗细",
                            formValueChange: this.formValueChange,
                            prevIcon: "icon-thin_lines",
                            nextIcon: "icon-thick_lines",
                            min: 0.1,
                            max: 10,
                            step: 0.1
                          }}
                        />
                      </div>
                    ) : null}
                  </PanelList>
                )}

                {PanelContainer(
                  "点的设置",
                  "pointParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartCheckComponent
                      {...{
                        param_name: "pointParam",
                        name: "point_enabled",
                        param: pointParam,
                        element_name: "填充",
                        check_name: "显示",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "pointParam-color",
                        colpick_color: pointParam.point_color,
                        title: "颜色"
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: pointParam,
                        param_name: "pointParam",
                        name: "point_type",
                        element_name: "形状",
                        selectArr: symbolArr,
                        formValueChange: this.formValueChange,
                        styleSelect: { width: "100px" }
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: pointParam,
                        param_name: "pointParam",
                        name: "point_size",
                        element_name: "大小",
                        formValueChange: this.formValueChange,
                        min: 1,
                        max: 50,
                        step: 1
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "主标题设置",
                  "themeParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: themeParam,
                        param_name: "themeParam",
                        title: "main_title",
                        title_font: "main_title_font",
                        title_size: "main_title_size",
                        formValueChange: this.formValueChange,
                        classType: "theme-color",
                        color_key: "main_title_color"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        title: "x_title",
                        title_font: "x_title_font",
                        title_size: "x_title_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-color",
                        color_key: "x_title_color"
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        text_font: "x_text_font",
                        text_size: "x_text_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-text-color",
                        color_key: "x_text_color",
                        isTag: true
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        title: "y_title",
                        title_font: "y_title_font",
                        title_size: "y_title_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-color",
                        color_key: "y_title_color"
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        text_font: "y_text_font",
                        text_size: "y_text_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-text-color",
                        color_key: "y_text_color",
                        isTag: true
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "图例设置",
                  "legendParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        text_font: "legend_text_font",
                        text_size: "legend_text_size",
                        formValueChange: this.formValueChange,
                        classType: "legend-text-color",
                        color_key: "legend_text_color",
                        isTag: true
                      }}
                    />
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default LineHistPlot;
