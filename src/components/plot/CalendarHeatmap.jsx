import React, { Component } from "react";
import * as echarts from "echarts";
import { Input, Select, Menu, Dropdown, Icon, message, Radio } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  heatMapcoloArr,
  heatMapColor
} from "../common/analysisCommon/FormComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const { Option } = Select;
class CalendarHeatmap extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: -1,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        plot_type: "rect",
        top_number: 10
        // type: "rect_other"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_position: "right"
      },
      width: 0,
      height: 0,
      chartData: [],
      iconSelectedArr: [
        {
          icon: "icon-g_rectangle",
          iconActive: "icon-rectangle",
          name: "矩形图"
        },
        {
          icon: "icon-g_round",
          iconActive: "icon-round1",
          name: "散点图",
          disabled: false
        }
      ],
      selected: [true, false]
    };
    this.chartOpen = false;
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("CalendarHeatmap")) {
      var plot = JSON.parse(storageFn("CalendarHeatmap"));
      this.chartOpen = plot.noState.chartOpen;
      const selected = this.state.selected;
      const typeArr = ["rect", "point"];
      typeArr.forEach((item, index) => {
        if (item == plot.submit.chartParam.plot_type) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });
      this.setState(
        {
          ...plot.submit,
          ...plot.other,
          selected: selected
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
        this.sampleFn(false);
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let {
          chartParam,
          themeParam,
          xaxisParam,
          yaxisParam,
          legendParam
        } = this.state;
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
        }
        let data = dataReorganization(
          data_file.show_data.length > 51
            ? data_file.show_data.slice(0, 51)
            : data_file.show_data
        );

        const selected = this.state.selected;
        const typeArr = ["rect", "point"];
        typeArr.forEach((item, index) => {
          if (item == param_data.plot_type) {
            selected[index] = true;
          } else {
            selected[index] = false;
          }
        });
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            isFontweight: true,
            chartData: chartData,
            selected: selected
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

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.98,
            height: clientHeight * 0.98
          },
          () => {
            this.createChart();
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("CalendarHeatmap");
    clearTimeout(this.timeOut);
  }

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartData
    } = this.state;

    let valueArr = [];
    chartData.forEach(item => {
      valueArr.push(item[1]);
    });
    let max_value = Math.max(...valueArr);

    let dom = document.getElementById("calendarHeatmap-charts");
    dom.innerHTML = "";
    dom.removeAttribute("_echarts_instance_");

    this.myChart = echarts.init(dom, null, { renderer: "svg" });
    const option = {
      title: {
        top: 30,
        left: "center",
        text: themeParam.main_title,
        textStyle: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      tooltip: {
        trigger: "item"
      },
      legend: {
        show: chartParam.plot_type == "rect" ? false : true,
        top: legendParam.legend_position == "top" ? "60" : "100",
        left: legendParam.legend_position == "top" ? "left" : "right",
        align: "left",
        right: 0,
        data: ["Value", `Top ${chartParam.top_number}`],
        textStyle: {
          color: legendParam.legend_text_color,
          fontSize: legendParam.legend_text_size,
          fontFamily: legendParam.legend_text_font
        },
        orient: legendParam.legend_position == "top" ? "horizontal" : "vertical"
      },
      visualMap: {
        show: chartParam.plot_type == "rect" ? true : false,
        min: 0,
        max: max_value,
        type: "piecewise",
        orient:
          legendParam.legend_position == "right" ? "vertical" : "horizontal",
        align: "left",
        itemHeight: 10,
        itemGap: 5,
        top: legendParam.legend_position == "right" ? 100 : 60,
        left: legendParam.legend_position == "right" ? "right" : "center",
        right: 0,
        textStyle: {
          color: legendParam.legend_text_color,
          fontSize: legendParam.legend_text_size,
          fontFamily: legendParam.legend_text_font
        },
        inRange: {
          color:
            chartParam.plot_type == "rect"
              ? heatMapColor[chartParam.color_name]
              : []
        }
      },
      calendar: {
        top: legendParam.legend_position == "right" ? 100 : 120,
        left: 25,
        right:
          chartParam.plot_type == "rect"
            ? legendParam.legend_position == "right"
              ? 140
              : 10
            : legendParam.legend_position == "right"
            ? 100
            : 10,
        ///cellSize: chartParam.type == "rect_other2" ? 14 : [15, 20],
        range: [chartData[0][0], chartData[chartData.length - 1][0]],
        orient: "horizontal",
        itemStyle: {
          borderWidth: 0.5
        },
        yearLabel: { show: false },
        monthLabel: {
          nameMap: "en",
          color: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font,
          fontSize: xaxisParam.x_text_size
        },
        dayLabel: {
          nameMap: "en",
          color: yaxisParam.y_text_color,
          fontFamily: yaxisParam.y_text_font,
          fontSize: yaxisParam.y_text_size
        }
      },
      series:
        chartParam.plot_type == "rect"
          ? {
              type: "heatmap",
              coordinateSystem: "calendar",
              data: chartData,
              itemStyle: {
                opacity: 1
              }
            }
          : [
              {
                name: "Value",
                type: "scatter",
                coordinateSystem: "calendar",
                data: chartData,
                symbolSize: val => {
                  return (val[1] / max_value) * 10 + 2;
                },
                itemStyle: {
                  color: heatMapColor[chartParam.color_name][0],
                  opacity: 1
                }
              },
              {
                name: `Top ${chartParam.top_number}`,
                type: "effectScatter",
                coordinateSystem: "calendar",
                data: [...chartData]
                  .sort((a, b) => {
                    return b[1] - a[1];
                  })
                  .slice(0, chartParam.top_number),
                symbolSize: val => {
                  return (val[1] / max_value) * 10 + 2;
                },
                showEffectOn: "render",
                rippleEffect: {
                  brushType: "stroke"
                },
                hoverAnimation: true,
                itemStyle: {
                  color: heatMapColor[chartParam.color_name][2],
                  shadowBlur: 10,
                  shadowColor: "#333",
                  opacity: 1
                },
                zlevel: 1
              }
            ]
    };
    this.myChart.setOption(option);
  };

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=CalendarPlot").then(
      res => {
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
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              columns: dataSource.columns,
              data: dataSource.data,
              error: "",
              submitState: 0,
              chartData: plot_data
            },
            () => {
              this.resizeChange();
            }
          );
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "theme":
        this.setState({
          themeState: !themeState
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: !xaxisState
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: !yaxisState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
    } else if (param == "themeParam") {
      themeParam[name] = value;
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
    } else if (param == "legendParam") {
      legendParam[name] = value;
    } else {
      yaxisParam[name] = value;
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam
      },
      () => {
        this.updateMethod(param);
        this.updateFn();
      }
    );
  };

  updateMethod = type => {
    const {
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartParam
    } = this.state;
    if (type === "chartParam") {
      this.createChart();
    }
    if (type === "themeParam") {
      this.myChart.setOption(
        {
          title: {
            text: themeParam.main_title,
            textStyle: {
              color: themeParam.main_title_color,
              fontSize: themeParam.main_title_size,
              fontFamily: themeParam.main_title_font
            }
          }
        },
        false
      );
    }
    if (type === "xaxisParam") {
      this.myChart.setOption(
        {
          calendar: {
            monthLabel: {
              nameMap: "en",
              color: xaxisParam.x_text_color,
              fontFamily: xaxisParam.x_text_font,
              fontSize: xaxisParam.x_text_size
            }
          }
        },
        false
      );
    }

    if (type === "yaxisParam") {
      this.myChart.setOption(
        {
          calendar: {
            dayLabel: {
              nameMap: "en",
              color: yaxisParam.y_text_color,
              fontFamily: yaxisParam.y_text_font,
              fontSize: yaxisParam.y_text_size
            }
          }
        },
        false
      );
    }
    if (type === "legendParam") {
      if (chartParam.plot_type == "rect") {
        this.myChart.setOption({
          visualMap: {
            textStyle: {
              color: legendParam.legend_text_color,
              fontSize: legendParam.legend_text_size,
              fontFamily: legendParam.legend_text_font
            }
          }
        });
      } else {
        this.myChart.setOption({
          legend: {
            textStyle: {
              color: legendParam.legend_text_color,
              fontSize: legendParam.legend_text_size,
              fontFamily: legendParam.legend_text_font
            }
          }
        });
      }
    }
  };

  onPositionChange = (value, name, param) => {
    const { legendParam, chartParam } = this.state;
    if (param == "legendParam") {
      legendParam[name] = value;
    } else {
      chartParam[name] = value;
    }
    this.setState(
      {
        legendParam: legendParam,
        chartParam: chartParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
  };

  selectClick = index => {
    let { selected, chartParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    if (index == 0) {
      chartParam["plot_type"] = "rect";
    } else if (index == 1) {
      chartParam["plot_type"] = "point";
    }
    this.setState(
      {
        selected,
        chartParam: chartParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (val == ".theme-color") {
      return colorPrefix(themeParam.maintitle_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".legend-text-color") {
      return colorPrefix(legendParam.legend_text_color);
    } else {
      return colorPrefix(yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val == ".legend-text-color") {
          legendParam.legend_text_color = "#" + hex;
          this.updateMethod("legendParam");
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethod("yaxisParam");
        }
        this.setState(
          {
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam,
            legendParam: legendParam
          },
          () => {
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      project_id
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        this.saveArg();
        this.resizeChange();
      } else {
        message.error(res.data.message);
      }
    });
  });

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path
    } = this.state;
    let params = {};
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "CalendarPlot";
    return params;
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn();
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        let chartData = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            chartData: chartData
          },
          () => {
            this.saveArg();
            this.resizeChange();
          }
        );
      } else {
        this.setState({
          submitState: 0,
          submitTxt: "提交绘图"
        });
        message.error(res.data.message);
      }
    });
  };

  saveArg = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        themeState: stateValue.themeState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        legendState: stateValue.legendState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        plot_file_path: stateValue.plot_file_path,
        chartData: stateValue.chartData
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("CalendarHeatmap", JSON.stringify(plotparams));
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg_container = document.querySelector("#calendarHeatmap-charts");
    const svg = svg_container.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "calendarHeatmap",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  render() {
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      isFontweight,
      graphState,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      height,
      width
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "60px", top: "100px" }}
            >
              <Dropdown overlay={downMenu} placement="bottomCenter">
                <Icon
                  type="menu"
                  style={{
                    fontSize: "20px",
                    cursor: "pointer"
                  }}
                />
              </Dropdown>
            </div>
            <CloudTitleComponent
              helpBool={true}
              title="交互日历图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="chart-conteiner">
                <div
                  id="calendarHeatmap-charts"
                  style={{ height: height, width: width }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {heatMapcoloArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div
                    className="chart-type"
                    style={{ borderBottom: "none", paddingBottom: "0px" }}
                  >
                    <div className="chart-type-item1 new-chart-title">
                      图表类型
                    </div>
                    <div className="chart-type-item2">
                      <div className="chart-top form-element">
                        <SelectedIcon
                          selectClick={this.selectClick}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                        />
                      </div>
                    </div>
                  </div>

                  {/* <div
                    className="chart-style"
                    style={{ borderBottom: "none", marginTop: 0 }}
                  >
                    <div className="chart-style-item1">颜色映射</div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.onPositionChange(
                            e.target.value,
                            "type",
                            "chartParam"
                          )
                        }
                        value={chartParam.type}
                      >
                        <Radio value="rect_other">长方形</Radio>
                        <Radio value="rect_other2">正方形</Radio>
                      </Radio.Group>
                    </div>
                  </div> */}

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      显示特效
                    </div>
                    <Input
                      addonBefore="Top"
                      className="new-right-element"
                      value={chartParam.top_number}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "top_number",
                          "chartParam"
                        )
                      }
                    />
                  </div>
                </ItemListContainer>

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={themeParam.main_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_font",
                          "themeParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={themeParam.main_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_size",
                          "themeParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: themeParam.main_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_title_color)}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 图例设置 */}
                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">图例位置</div>
                    <Radio.Group
                      onChange={e =>
                        this.onPositionChange(
                          e.target.value,
                          "legend_position",
                          "legendParam"
                        )
                      }
                      value={legendParam.legend_position}
                    >
                      <Radio value="top">上</Radio>
                      <Radio value="right">右</Radio>
                    </Radio.Group>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default CalendarHeatmap;
