import React, { Component } from "react";
import * as d3 from "d3";
import { Menu, Dropdown, Icon, message, Slider, Input, Checkbox } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  valueArr,
  coloArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlot,
  ChartRadioComponent
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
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

class LineConfidenceInterval extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: 0,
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
        chart_color: "#4682B4",
        line_style: "0",
        line_width: 1.6,
        ci: 1.96,
        sampling: true,
        add_grid: false,
        opacity: 0.2,
        linerCurve: true,
        point_display: true,
        border: false
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "14",
        x_title_color: "#000000",
        x_text_size: "14",
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "14",
        y_title_color: "#000000",
        y_text_size: "14",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "14",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        left: 80,
        right: 0,
        top: 60,
        bottom: 60
      },
      plot_data: [],
      max_sample: 0,
      chartOpen: false,
      category_color: [],
      modalVisible: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("LineConfidenceInterval")) {
      var plot = getItem("LineConfidenceInterval");
      this.setState(
        {
          ...plot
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
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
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
            isFontweight: true,
            plot_data: plot_data,
            max_sample: res.data.plot_data.max_sample
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const { plot_data, chartParam, category_color } = this.state;
    if (plot_data.length < 1) {
      return false;
    }
    let isGroup = plot_data[0].group ? true : false;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (isGroup) {
          let category_color1 = [];
          if (category_color.length == 0 || name == "color_name") {
            let originGroup = [];
            plot_data.forEach(item => {
              originGroup.push(item.group);
            });
            let new_originGroup = [...new Set(originGroup)];
            new_originGroup.forEach((item, index) => {
              let obj = {};
              obj["color"] = valueArr[chartParam.color_name][index];
              obj["name"] = item;
              obj["selected"] = index == 0 ? true : false;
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
        }
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.95,
            isGroup: isGroup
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
    removeItem("LineConfidenceInterval");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteConfLine").then(
      res => {
        if (res.data.code === 2000) {
          const data = res.data.data;
          const dataSource = dataReorganization(
            data.show_data.length > 51
              ? data.show_data.slice(0, 51)
              : data.show_data
          );
          const plot_data = res.data.json.plot_data.plot_data;
          this.setState(
            {
              plot_file_path: data.data_path,
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              columns: dataSource.columns,
              data: dataSource.data,
              error: "",
              submitState: 0,
              plot_data: plot_data,
              max_sample: res.data.json.plot_data.max_sample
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
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param, types) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.updateMethod(param, name);
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "legendParam") {
      legendParam[name] = value;
      this.updateMethod(param);
    } else {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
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
        this.updateFn(name);
      }
    );
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    if (type == "xaxisParam") {
      d3.selectAll(".xAxis-text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else if (type == "legendParam") {
      d3.selectAll(".legend-text-detail")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    } else {
      d3.selectAll(".yAxis-text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = (type, name) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (type == "themeParam") {
      d3.select(".main-title-text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      d3.select(".xAxis-title-text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type == "legendParam") {
      d3.select(".legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    } else if (type == "yaxisParam") {
      d3.select(".yAxis-title-text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else {
      if (name == "opacity") {
        d3.selectAll(".area-container")
          .selectAll("path")
          .attr("opacity", chartParam.opacity);
      }
      if (name == "line_width") {
        d3.selectAll(".path-container")
          .selectAll("path")
          .attr("stroke-width", chartParam.line_width);
      }
      if (name == "line_style") {
        d3.selectAll(".path-container")
          .selectAll("path")
          .attr("stroke-dasharray", chartParam.line_style);
      }
      if (name == "linerCurve") {
        this.resizeChange();
      }
      if (name == "point_display") {
        d3.selectAll(".circle-details").attr(
          "display",
          chartParam.point_display ? "block" : "none"
        );
      }
      if (name == "add_grid") {
        d3.selectAll(".xy-grid").attr(
          "visibility",
          chartParam.add_grid ? "visible" : "hidden"
        );
      }
      if (name == "border") {
        this.resizeChange();
      }
    }
  };

  colorSelectWrap = () => {
    const {
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartParam
    } = this.state;
    this.colorSelect(chartParam, "chart_color", ".chartParam-color");
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-title-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (val == ".theme-color") {
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-color") {
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-color") {
          this.updateMethod("yaxisParam");
        } else if (val == ".xaxis-text-color") {
          this.updateMethodTag("xaxisParam");
        } else if (val == ".legend-text-color") {
          this.updateMethodTag("legendParam");
        } else if (val == ".yaxis-text-color") {
          this.updateMethodTag("yaxisParam");
        } else {
          this.createChart();
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(args => {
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
    params["replot"] = "InteConfLine";
    handleFetchPut("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            max_sample:
              args[0] == "ci"
                ? res.data.plot_data.max_sample
                : this.state.max_sample,
            plot_data: args[0] == "ci" ? plot_data : this.state.plot_data
          },
          () => {
            this.saveArg();
            if (args[0] == "ci") {
              this.resizeChange("color_name");
            }
          }
        );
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
    params["plot_name"] = "InteConfLine";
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
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", this.paramsFn()).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            chartOpen: true,
            project_id: res.data.project_id,
            plot_data: plot_data,
            max_sample: res.data.plot_data.max_sample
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
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      max_sample: stateValue.max_sample
    };
    setItem("LineConfidenceInterval", plotparams);
  };

  createChart = () => {
    const {
      margin,
      width,
      height,
      plot_data,
      max_sample,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      category_color
    } = this.state;
    if (plot_data.length < 1) {
      return false;
    }
    let isGroup = plot_data[0].group ? true : false;
    let new_group;
    let new_data = [];
    let colors = category_color;

    if (isGroup) {
      margin.right = 100;
      const group = [];
      plot_data.forEach(item => {
        group.push(item.group);
      });
      new_group = [...new Set(group)];
      new_group.forEach(item => {
        let obj = {};
        obj.group = item;
        obj.line_data = [];
        plot_data.forEach(data => {
          if (data.group == item) {
            obj.line_data.push(data);
          }
        });
        new_data.push(obj);
      });
    } else {
      margin.right = 50;
    }

    let xDomain = [];
    plot_data.forEach(item => {
      xDomain.push(item.x);
    });
    let new_xDomain = [...new Set(xDomain)];
    const yMax = max_sample;
    const maxValueY =
      d3.ticks(0, yMax, 10)[d3.ticks(0, yMax, 10).length - 1] +
      d3.tickStep(0, yMax, 10) +
      d3.tickStep(0, yMax, 10) * 3;

    d3.selectAll(".LineConfidenceInterval").select("svg").remove();
    const svg = d3
      .select(".LineConfidenceInterval")
      .append("svg")
      .attr("id", "LineConfidenceInterval")
      .attr("width", width)
      .attr("height", height);

    let xScale = d3
      .scaleBand()
      .range([margin.left, width - margin.right])
      .domain(new_xDomain);
    let yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, maxValueY]);

    let xAxis = d3
      .axisBottom(xScale)
      .tickSizeOuter(
        chartParam.border ? -height + margin.top + margin.bottom : 0
      );
    let yAxis = d3
      .axisLeft(yScale)
      .tickSizeOuter(
        chartParam.border ? -width + margin.left + margin.right : 0
      );

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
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
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
          height - margin.bottom + 50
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
        `translate(${margin.left / 2},${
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

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_text_font);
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

    let lineTickContainerX = svg
      .append("g")
      .attr("classs", "line-tick-container-x");
    let lineTickContainerY = svg
      .append("g")
      .attr("classs", "line-tick-container-y");

    new_xDomain.forEach(item => {
      lineTickContainerX
        .append("line")
        .attr("class", "xy-grid")
        .attr("x1", xScale(item) + xScale.bandwidth() / 2)
        .attr("y1", margin.top)
        .attr("x2", xScale(item) + xScale.bandwidth() / 2)
        .attr("y2", yScale(0))
        .attr("stroke", "rgba(0, 0, 0, 0.2)")
        .attr("stroke-width", 1)
        .attr("visibility", chartParam.add_grid ? "visible" : "hidden")
        .style("stroke-dasharray", "5 5");
    });

    let yTickArr = [];
    d3.select(".yAxis-container")
      .selectAll("text")
      .each(d => {
        if (d != 0) {
          yTickArr.push(d);
        }
      });
    yTickArr.forEach(item => {
      lineTickContainerY
        .append("line")
        .attr("class", "xy-grid")
        .attr("x1", margin.left)
        .attr("y1", yScale(item))
        .attr("x2", width - margin.right)
        .attr("y2", yScale(item))
        .attr("stroke", "rgba(0, 0, 0, 0.2)")
        .attr("stroke-width", 1)
        .attr("visibility", chartParam.add_grid ? "visible" : "hidden")
        .style("stroke-dasharray", "5 5");
    });

    const lineContainer = svg.append("g").attr("class", "line-container");
    const pointContainer = svg.append("g").attr("class", "point-container");

    if (isGroup) {
      const legend_container = svg
        .append("g")
        .attr("class", "legend-container")
        .attr(
          "transform",
          `translate(${width - margin.right + 30},${margin.top + 50})`
        );
      legend_container
        .append("g")
        .attr("class", "legend-title-container")
        .append("text")
        .attr("x", -5)
        .attr("y", 5)
        .attr("class", "legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-family", legendParam.legend_title_font)
        .attr("font-size", legendParam.legend_title_size);

      for (let i = 0; i < new_data.length; i++) {
        new_data[i].line_data.forEach(item => {
          item.samples.forEach(data => {
            pointContainer
              .append("circle")
              .attr("class", "circle-details")
              .attr("display", chartParam.point_display ? "block" : "none")
              .attr("cx", () => {
                return xScale(item.x) + xScale.bandwidth() / 2;
              })
              .attr("cy", () => {
                return yScale(data);
              })
              .attr("fill", colors[i].color)
              .attr("r", 3);
          });
        });
        lineContainer
          .append("g")
          .attr("class", "area-container")
          .append("path")
          .datum(new_data[i].line_data)
          .attr("fill", colors[i].color)
          .attr("opacity", chartParam.opacity)
          .attr("stroke", "none")
          .attr(
            "d",
            d3
              .area()
              .x(d => {
                return xScale(d.x) + xScale.bandwidth() / 2;
              })
              .y0(d => {
                return yScale(d.ci_neg);
              })
              .y1(d => {
                return yScale(d.ci_pos);
              })
              .curve(
                chartParam.linerCurve ? d3.curveCatmullRom : d3.curveLinear
              )
          );
        lineContainer
          .append("g")
          .attr("class", "path-container")
          .append("path")
          .datum(new_data[i].line_data)
          .attr("fill", "none")
          .attr("stroke", colors[i].color)
          .attr("stroke-width", chartParam.line_width)
          .attr("stroke-dasharray", chartParam.line_style)
          .attr(
            "d",
            d3
              .line()
              .x(d => {
                return xScale(d.x) + xScale.bandwidth() / 2;
              })
              .y(d => {
                return yScale(d.y);
              })
              .curve(
                chartParam.linerCurve ? d3.curveCatmullRom : d3.curveLinear
              )
          );

        legend_container
          .append("rect")
          .attr("class", "legend-rect-detail")
          .attr("width", 15)
          .attr("height", 15)
          .attr("x", 0)
          .attr("y", 30 * i + 20)
          .attr("fill", colors[i].color);

        legend_container
          .append("text")
          .attr("class", "legend-text-detail")
          .text(new_data[i].group)
          .attr("x", 20)
          .attr("y", 30 * i + 33)
          .attr("fill", legendParam.legend_text_color)
          .attr("font-family", legendParam.legend_text_font)
          .attr("font-size", legendParam.legend_text_size);
      }
    } else {
      plot_data.forEach(item => {
        item.samples.forEach(data => {
          pointContainer
            .append("circle")
            .attr("class", "circle-details")
            .attr("display", chartParam.point_display ? "block" : "none")
            .attr("cx", () => {
              return xScale(item.x) + xScale.bandwidth() / 2;
            })
            .attr("cy", () => {
              return yScale(data);
            })
            .attr("fill", chartParam.chart_color)
            .attr("r", 3);
        });
      });
      lineContainer
        .append("g")
        .attr("class", "area-container")
        .append("path")
        .datum(plot_data)
        .attr("fill", chartParam.chart_color)
        .attr("opacity", chartParam.opacity)
        .attr("stroke", "none")
        .attr(
          "d",
          d3
            .area()
            .x(d => {
              return xScale(d.x) + xScale.bandwidth() / 2;
            })
            .y0(d => {
              return yScale(d.ci_neg);
            })
            .y1(d => {
              return yScale(d.ci_pos);
            })
            .curve(chartParam.linerCurve ? d3.curveCatmullRom : d3.curveLinear)
        );
      lineContainer
        .append("g")
        .attr("class", "path-container")
        .append("path")
        .datum(plot_data)
        .attr("fill", "none")
        .attr("stroke", chartParam.chart_color)
        .attr("stroke-width", chartParam.line_width)
        .attr(
          "d",
          d3
            .line()
            .x(d => {
              return xScale(d.x) + xScale.bandwidth() / 2;
            })
            .y(d => {
              return yScale(d.y);
            })
            .curve(chartParam.linerCurve ? d3.curveCatmullRom : d3.curveLinear)
        );
    }
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#LineConfidenceInterval");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互置信折线图",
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
      legendParam,
      chartOpen,
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor,
      isGroup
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
            reset: resetColor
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
              title="交互置信折线图"
              helpTitle="查看帮助"
            />

            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative"
              }}
            >
              <div className="plot-content-img-download">
                <div className="LineConfidenceInterval"></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={downloadUrl}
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
                  diagramFn={() => this.diagramFn("graphState")}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  {isGroup ? (
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name",
                        formValueChange: this.formValueChange,
                        selectList: coloArr,
                        isModal: true,
                        modalContent: this.modalContent
                      }}
                    />
                  ) : (
                    <div className="chart-color cancel-border-bottom">
                      <div className="chart-color-item1 new-chart-title">
                        图表颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.chart_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.chart_color)}
                        </div>
                        <div className="chartParam-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div
                    className="chart-style cancel-border-bottom"
                    style={{
                      paddingBottom: 0,
                      paddingTop: "0px"
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      图表透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "10px"
                      }}
                    >
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={Number(chartParam.opacity)}
                        onChange={value =>
                          this.formValueChange(value, "opacity", "chartParam")
                        }
                        style={{
                          width: 220,
                          marginLeft: 0,
                          marginRight: 0,
                          position: "relative",
                          top: 0
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style cancel-border-bottom"
                    style={{
                      paddingTop: 0
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "8px"
                      }}
                    >
                      <span>0</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "80px",
                          marginRight: "70px"
                        }}
                        disabled={true}
                        value={chartParam.opacity}
                      />
                      <span>1</span>
                    </div>
                  </div>

                  {/* <ChartCheckComponent
                    {...{
                      param_name: "chartParam",
                      param: chartParam,
                      name: "point_display",
                      check_name: "数据点",
                      element_name: "图表样式",
                      formValueChange: this.formValueChange
                    }}
                  /> */}

                  <div className="chart-style cancel-border-bottom">
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.add_grid}
                        onChange={e =>
                          this.formValueChange(
                            e.target.checked,
                            "add_grid",
                            "chartParam"
                          )
                        }
                      >
                        <span className="check-val">网格线</span>
                      </Checkbox>

                      <Checkbox
                        checked={chartParam.point_display}
                        onChange={e =>
                          this.formValueChange(
                            e.target.checked,
                            "point_display",
                            "chartParam"
                          )
                        }
                      >
                        <span className="check-val">数据点</span>
                      </Checkbox>

                      <Checkbox
                        checked={chartParam.border}
                        onChange={e =>
                          this.formValueChange(
                            e.target.checked,
                            "border",
                            "chartParam"
                          )
                        }
                      >
                        <span className="check-val">边框</span>
                      </Checkbox>
                    </div>
                  </div>

                  <ChartRadioComponent
                    {...{
                      param_name: "chartParam",
                      param: chartParam,
                      name: "linerCurve",
                      element_name: "平滑曲线",
                      formValueChange: this.formValueChange,
                      radioArr: [
                        { name: "是", value: true },
                        { name: "否", value: false }
                      ]
                    }}
                  />

                  <ChartRadioComponent
                    {...{
                      param_name: "chartParam",
                      param: chartParam,
                      name: "ci",
                      element_name: "置信度",
                      formValueChange: this.formValueChange,
                      radioArr: [
                        { name: "0.95", value: 1.96 },
                        { name: "0.99", value: 2.58 },
                        { name: "0.9", value: 1.64 }
                      ]
                    }}
                  />

                  <div
                    className="chart-style cancel-border-bottom"
                    style={{
                      paddingBottom: 0,
                      paddingTop: "0px"
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      线条粗细
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "10px"
                      }}
                    >
                      <Slider
                        min={0}
                        max={10}
                        step={0.1}
                        value={Number(chartParam.line_width)}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "line_width",
                            "chartParam"
                          )
                        }
                        style={{
                          width: 220,
                          marginLeft: 0,
                          marginRight: 0,
                          position: "relative",
                          top: 0
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style cancel-border-bottom"
                    style={{
                      paddingTop: 0
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "8px"
                      }}
                    >
                      <span>0</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "80px",
                          marginRight: "70px"
                        }}
                        disabled={true}
                        value={chartParam.line_width}
                      />
                      <span>10</span>
                    </div>
                  </div>

                  <ChartSelectPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "line_style",
                      element_name: "线条样式",
                      selectArr: lineShapeArr,
                      formValueChange: this.formValueChange
                    }}
                  />
                </ItemListContainer>

                <ThemeSet
                  themeState={themeState}
                  diagramFn={() => this.diagramFn("themeState")}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={themeState}>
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
                </ItemListContainer>

                <XaxisSet
                  xaxisState={xaxisState}
                  diagramFn={() => this.diagramFn("xaxisState")}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={xaxisState}>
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
                      formValueChange: (value, name, param_name) => {
                        this.formValueChange(value, name, param_name, "tag");
                      },
                      classType: "xaxis-text-color",
                      color_key: "x_text_color",
                      isTag: true
                    }}
                  />
                </ItemListContainer>

                <YaxisSet
                  yaxisState={yaxisState}
                  diagramFn={() => this.diagramFn("yaxisState")}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={yaxisState}>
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
                      formValueChange: (value, name, param_name) => {
                        this.formValueChange(value, name, param_name, "tag");
                      },
                      classType: "yaxis-text-color",
                      color_key: "y_text_color",
                      isTag: true
                    }}
                  />
                </ItemListContainer>
                {isGroup ? (
                  <LegendSet
                    legendState={legendState}
                    diagramFn={() => this.diagramFn("legendState")}
                    chartOpen={chartOpen}
                  />
                ) : null}

                {isGroup ? (
                  <ItemListContainer tips={legendState}>
                    <TextStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        title: "legend_title",
                        title_font: "legend_title_font",
                        title_size: "legend_title_size",
                        formValueChange: this.formValueChange,
                        classType: "legend-title-color",
                        color_key: "legend_title_color"
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        text_font: "legend_text_font",
                        text_size: "legend_text_size",
                        formValueChange: (value, name, param_name) => {
                          this.formValueChange(value, name, param_name, "tag");
                        },
                        classType: "legend-text-color",
                        color_key: "legend_text_color",
                        isTag: true
                      }}
                    />
                  </ItemListContainer>
                ) : null}
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default LineConfidenceInterval;
