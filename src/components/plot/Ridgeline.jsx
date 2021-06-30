import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Menu,
  Dropdown,
  Icon,
  message,
  Radio,
  Slider
} from "antd";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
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

let lineShapeArr = [
  {
    value: "0",
    name: (
      <img
        src={require("../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "10 10",
    name: (
      <img
        src={require("../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "2 2",
    name: <img src={require("../../image/point.png")} style={{ width: 180 }} />
  },
  {
    value: "10 10 2 2",
    name: (
      <img src={require("../../image/dash_dot.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "20 10 2 2",
    name: (
      <img src={require("../../image/long_dash.png")} style={{ width: 180 }} />
    )
  }
];

const { Option } = Select;
class Ridgeline extends Component {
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
      chartParam: {
        color_type: "more_color",
        color_name: "first_color",
        chart_sign_color: "#dddddd",
        opacity: "0.5",
        line_style: "0",
        line_style_color: "#000000"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000",
        x_text_rotate: "0"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 120,
        right: 50,
        bottom: 80,
        left: 0
      },
      chartData: {},
      modalVisible: false,
      category_color: []
    };
    this.chartOpen = false;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("Ridgeline")) {
      var plot = JSON.parse(storageFn("Ridgeline"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.colorSelect(".chartParam-color", ".chartParam-color-colpick");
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
    let { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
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
        }
        let data = dataReorganization(
          data_file.show_data.length > 51
            ? data_file.show_data.slice(0, 51)
            : data_file.show_data
        );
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
            chartData: chartData
          },
          () => {
            this.colorSelect(".chartParam-color", ".chartParam-color-colpick");
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { chartData, margin, chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        const yLinesArr = [];
        chartData.series.forEach(item => {
          yLinesArr.push(item.name);
        });
        const maxLength = d3.max(yLinesArr, item => {
          return item.length;
        });
        margin.left = 10 + maxLength * 8;

        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          yLinesArr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartParam.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });
          this.setState(
            {
              category_color: category_color1,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.95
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
    storageDel("Ridgeline");
    clearTimeout(this.timeOut);
  }

  createChart = () => {
    const {
      margin,
      width,
      height,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      chartData,
      category_color
    } = this.state;

    const overlap = 4;
    d3.selectAll(".ridgelinePlot").select("svg").remove();
    const svg = d3
      .select(".ridgelinePlot")
      .append("svg")
      .attr("id", "ridgelinePlot")
      .attr("width", width)
      .attr("height", height);

    const xScale = d3
      .scalePoint()
      .domain(chartData.category)
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scalePoint()
      .domain(chartData.series.map(d => d.name))
      .range([margin.top, height - margin.bottom]);

    const zScale = d3
      .scaleLinear()
      .domain([0, d3.max(chartData.series, d => d3.max(d.values))])
      .nice()
      .range([0, -overlap * yScale.step()]);

    const xAxis = d3.axisBottom(xScale).ticks(6).tickSize(5);
    const yAxis = d3.axisLeft(yScale).ticks(6).tickSize(5);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("text-anchor", "middle")
          .attr(
            "transform",
            `rotate(${xaxisParam.x_text_rotate} ${
              xaxisParam.x_text_rotate == "90" ? -12 : -15
            } ${25})`
          )
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_title_font);
      });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yaxisParam.y_text_color)
          .attr("font-size", yaxisParam.y_text_size)
          .attr("font-family", yaxisParam.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          margin.top / 2
        })`
      )
      .append("text")
      .text(themeParam.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeParam.main_title_color)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          height - margin.bottom + 80
        })`
      )
      .append("text")
      .text(xaxisParam.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_title_color)
      .attr("font-size", xaxisParam.x_title_size)
      .attr("font-family", xaxisParam.x_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${15},${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yaxisParam.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font);

    const area = d3
      .area()
      .curve(d3.curveBasis)
      .defined(d => !isNaN(d))
      .x((d, i) => xScale(chartData.category[i]))
      .y0(0)
      .y1(d => zScale(d));

    const line = area.lineY1();

    const group = svg
      .append("g")
      .selectAll("g")
      .data(chartData.series)
      .join("g")
      .attr("transform", d => `translate(0,${yScale(d.name) + 1})`);

    if (chartParam.color_type == "more_color") {
      group
        .append("path")
        .attr("fill", (d, index) => {
          return category_color[index].color; //valueArr[chartParam.color_name][index];
        })
        .attr("d", d => area(d.values))
        .attr("opacity", chartParam.opacity);
    } else {
      group
        .append("path")
        .attr("fill", chartParam.chart_sign_color)
        .attr("d", d => area(d.values))
        .attr("opacity", chartParam.opacity);
    }

    group
      .append("path")
      .attr("fill", "none")
      .attr("stroke", chartParam.line_style_color)
      .attr("stroke-dasharray", chartParam.line_style)
      .attr("d", d => line(d.values));
  };

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteLayerAreaPlot").then(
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
              this.resizeChange("color_name");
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
    const { graphState, themeState, xaxisState, yaxisState } = this.state;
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
    }
  };

  formValueChange = (value, name, param, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.createChart();
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      if (types == "tag") {
        this.updateMethodTag(param);
      } else {
        this.updateMethod(param);
      }
    } else {
      yaxisParam[name] = value;
      if (types == "tag") {
        this.updateMethodTag(param);
      } else {
        this.updateMethod(param);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      () => {
        this.updateFn();
      }
    );
  };

  xaxisRotateFn = value => {
    const xaxisParam = this.state.xaxisParam;
    xaxisParam["x_text_rotate"] = value;
    this.setState({
      xaxisParam: xaxisParam
    });
    d3.selectAll(".xAxis-container")
      .selectAll("text")
      .attr("transform", `rotate(${value} ${value == "90" ? -12 : -15} ${25})`);
    this.updateFn();
  };

  radioChange = e => {
    const chartParam = this.state.chartParam;
    const value = e.target.value;
    chartParam["color_type"] = value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.colorSelect(".chartParam-color", ".chartParam-color-colpick");
        this.createChart();
      }
    );
    this.updateFn();
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.createChart();
    this.updateFn();
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam } = this.state;
    const charts = d3.select(".ridgelinePlot");
    if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else {
      charts
        .selectAll(".yAxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = type => {
    const { themeParam, xaxisParam, yaxisParam } = this.state;
    const charts = d3.select(".ridgelinePlot");
    if (type == "themeParam") {
      charts
        .selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else {
      charts
        .selectAll(".yAxis-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".chartParam-color", ".chartParam-color-colpick");
    this.colorSelect(".line-style-color", ".line-style-color-colpick");
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    if (val == ".chartParam-color") {
      return colorPrefix(chartParam.chart_sign_color);
    } else if (val == ".line-style-color") {
      return colorPrefix(chartParam.line_style_color);
    } else if (val == ".theme-color") {
      return colorPrefix(themeParam.maintitle_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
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
        const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
        if (val == ".chartParam-color") {
          chartParam.chart_sign_color = "#" + hex;
          this.createChart();
        } else if (val == ".line-style-color") {
          chartParam.line_style_color = "#" + hex;
          this.createChart();
        } else if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethodTag("xaxisParam");
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethodTag("yaxisParam");
        }
        this.setState(
          {
            chartParam: chartParam,
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam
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
      project_id
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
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
      plot_file_path
    } = this.state;
    let params = {};
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteLayerAreaPlot";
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
            this.resizeChange("color_name");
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
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        themeState: stateValue.themeState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        plot_file_path: stateValue.plot_file_path,
        chartData: stateValue.chartData
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("Ridgeline", JSON.stringify(plotparams));
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#ridgelinePlot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互分层面积图",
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

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
      },
      () => {
        this.resizeChange();
      }
    );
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
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      modalVisible,
      category_color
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
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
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
              title="交互分层面积图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="chart-conteiner">
                <div className="ridgelinePlot"></div>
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
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      颜色模式
                    </div>
                    <Radio.Group
                      onChange={this.radioChange}
                      value={chartParam.color_type}
                    >
                      <Radio value="more_color">彩色</Radio>
                      <Radio value="sign_color">单色</Radio>
                    </Radio.Group>
                  </div>

                  {chartParam.color_type == "more_color" ? (
                    <div
                      className="chart-color"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        图表颜色
                      </div>
                      <Select
                        value={chartParam.color_name}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "color_name",
                            "chartParam"
                          )
                        }
                      >
                        {coloArr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <div className="select-icon-column">
                                <IconFontSymbol icon={item.icon} />
                                <span>{item.name}</span>
                              </div>
                            </Option>
                          );
                        })}
                      </Select>
                      <IconFontSymbol
                        icon={"icon-add_group"}
                        style={{
                          marginLeft: "10px",
                          fontSize: "20px",
                          cursor: "pointer"
                        }}
                        onClick={this.modalContent}
                      />
                    </div>
                  ) : (
                    <div
                      className="color-template-box"
                      style={{ marginTop: "20px" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "15px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          图表颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: chartParam.chart_sign_color }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(chartParam.chart_sign_color)}
                          </div>
                          <div className="chartParam-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move chartParam-color-colpick"></div>
                    </div>
                  )}

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={Number(chartParam.opacity)}
                        onChange={value =>
                          this.transparencyChange(value, "opacity")
                        }
                        style={{
                          width: 160,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      线条样式
                    </div>
                    <Select
                      value={chartParam.line_style}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "line_style", "chartParam")
                      }
                    >
                      {lineShapeArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div
                    className="color-template-box"
                    style={{ marginTop: "20px" }}
                  >
                    <div
                      className="color-template"
                      style={{ marginBottom: "15px" }}
                    >
                      <div className="color-template-item1 new-chart-title">
                        线条颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.line_style_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.line_style_color)}
                        </div>
                        <div className="line-style-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move line-style-color-colpick"></div>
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
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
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
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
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
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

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

                  <div className="angle">
                    <div className="angle-item1 new-chart-title">角度</div>
                    <Select
                      value={xaxisParam.x_text_rotate}
                      onChange={this.xaxisRotateFn}
                      className="new-right-element"
                    >
                      <Option value="0" key="0">
                        0
                      </Option>
                      <Option value="30" key="30">
                        30
                      </Option>
                      <Option value="45" key="45">
                        45
                      </Option>
                      <Option value="60" key="60">
                        60
                      </Option>
                      <Option value="90" key="90">
                        90
                      </Option>
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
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
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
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
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default Ridgeline;
