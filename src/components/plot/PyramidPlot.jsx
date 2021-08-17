import React, { Component } from "react";
import * as d3 from "d3";
import { Menu, Dropdown, Icon, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn } from "../../utils/utils";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  TextStyleComponent,
  TagStyleComponent,
  ChartCheckComponent,
  ChartSelectPlot,
  ColorColpickComponent,
  ChartOpacity,
  ChartRadioComponent
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";

class PyramidPlot extends Component {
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
      legendState: false,
      numberTagState: false,
      chartParam: {
        left_color: "#fa863e",
        right_color: "#2d8dfa",
        image: false,
        padding: 0.3,
        opacity: 1
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      numberParam: {
        number: false,
        pos: false,
        number_font: "Arial",
        number_size: "14",
        number_color: "#000000"
      },
      xaxisParam: {
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_size: "12",
        x_text_rotate: "0"
      },
      legendParam: {
        legend_title: "",
        legend_title_color: "#000000",
        legend_title_size: "14",
        legend_title_font: "Arial",
        legend_text_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "14"
      },
      width: 0,
      height: 0,
      margin: {
        left: 50,
        right: 120,
        top: 80,
        bottom: 80
      },
      plot_data: [],
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("PyramidPlot")) {
      var plot = getItem("PyramidPlot");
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
      legendParam,
      numberParam,
      xaxisParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      numberParam: numberParam,
      xaxisParam: xaxisParam,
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
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
          if (numberParam.hasOwnProperty(key)) {
            param["numberParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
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

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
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
    removeItem("PyramidPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=PyramidDiagram").then(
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
              plot_data: plot_data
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
      legendParam,
      numberParam,
      xaxisParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      this.updateMethod(param, name);
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "numberParam") {
      numberParam[name] = value;
      this.updateMethod(param, name);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      if (name == "x_text_rotate") {
        d3.selectAll(".xAxis-text-y")
          .attr(
            "transform",
            `rotate(${value} ${value == "90" ? 1 : value == "60" ? 2 : 0} ${
              value == "90" ? 13 : value == "60" ? 10 : 0
            })`
          )
          .style("text-anchor", value == "0" ? "middle" : "start");
      } else {
        this.updateMethodTag(param);
      }
    } else {
      legendParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        legendParam: legendParam,
        numberParam: numberParam,
        xaxisParam: xaxisParam
      },
      () => {
        if (name == "number") {
          this.colorSelectWrap();
        }
        this.updateFn();
      }
    );
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, legendParam, numberParam } = this.state;
    if (type == "legendParam") {
      d3.selectAll(".legend-text-detail")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    } else if (type == "numberParam") {
      d3.selectAll(".bar-text")
        .attr("fill", numberParam.number_color)
        .attr("font-size", numberParam.number_size)
        .attr("font-family", numberParam.number_font);
    } else if (type == "xaxisParam") {
      d3.selectAll(".xAxis-text-y")
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font)
        .attr("fill", xaxisParam.x_text_color);
    } else {
      d3.selectAll(".yAxis-text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = (type, name) => {
    const { chartParam, themeParam, legendParam, numberParam } = this.state;
    if (type == "themeParam") {
      d3.select(".main-title-text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "legendParam") {
      d3.select(".legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-size", legendParam.legend_title_size)
        .attr("font-family", legendParam.legend_title_font);
    } else if (type == "numberParam") {
      if (name == "number") {
        d3.selectAll(".bar-text").attr(
          "visibility",
          numberParam.number ? "visible" : "hidden"
        );
      }
      if (name == "pos") {
        this.createChart();
      }
    } else {
      if (name == "image") {
        this.createChart();
      }
      if (name == "opacity") {
        d3.selectAll(".rect-container")
          .selectAll("rect")
          .attr("opacity", chartParam.opacity);
      }
      if (name == "padding") {
        this.createChart();
      }
    }
  };

  colorSelectWrap = () => {
    const {
      themeParam,
      legendParam,
      chartParam,
      numberParam,
      xaxisParam
    } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-title-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
    this.colorSelect(chartParam, "left_color", ".chartParam-left-color");
    this.colorSelect(chartParam, "right_color", ".chartParam-right-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(numberParam, "number_color", ".number-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (val == ".theme-color") {
          this.updateMethod("themeParam");
        } else if (val == ".legend-title-color") {
          this.updateMethod("legendParam");
        } else if (val == ".legend-text-color") {
          this.updateMethodTag("legendParam");
        } else if (val == ".number-text-color") {
          this.updateMethodTag("numberParam");
        } else if (val == ".xaxis-text-color") {
          this.updateMethodTag("xaxisParam");
        } else if (
          val == ".chartParam-left-color" ||
          val == ".chartParam-right-color"
        ) {
          this.createChart();
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      legendParam,
      numberParam,
      xaxisParam,
      project_id
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      numberParam,
      xaxisParam,
      legendParam
    );
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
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

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      numberParam,
      legendParam,
      xaxisParam,
      plot_file_path
    } = this.state;
    let params = {};
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      numberParam,
      xaxisParam,
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "PyramidDiagram";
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
            plot_data: plot_data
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
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      numberParam: stateValue.numberParam,
      xaxisParam: stateValue.xaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab
    };
    setItem("PyramidPlot", plotparams);
  };

  createChart = () => {
    const {
      margin,
      width,
      height,
      plot_data,
      chartParam,
      themeParam,
      numberParam,
      legendParam,
      xaxisParam
    } = this.state;
    const y_max = d3.max(plot_data, d => {
      return d.y;
    });
    const group = [];
    plot_data.forEach(item => {
      group.push(item.group);
    });
    const new_group = [...new Set(group)];
    const chart_data = [];
    new_group.forEach(item => {
      let obj = {};
      obj.group = item;
      obj.data = [];
      plot_data.forEach(data => {
        if (item == data.group) {
          obj.data.push(data);
        }
      });
      chart_data.push(obj);
    });
    if (chart_data.length != 2) {
      return false;
    }
    const x_lines = [];
    chart_data[0].data.forEach(item => {
      x_lines.push(item.x);
    });

    const max_label = d3.max(x_lines, d => {
      return d.length;
    });
    const max_xLabel_length =
      max_label == 1
        ? max_label * 25
        : max_label == 2
        ? max_label * 15
        : max_label == 3
        ? max_label * 13
        : max_label * 13;

    const backUp_data = [],
      backUp_group = [];
    chart_data.forEach(item => {
      let obj = {};
      obj.group = item.group;
      obj.data = item.data;
      backUp_data.push(obj);
    });
    new_group.forEach(item => {
      backUp_group.push(item);
    });
    backUp_data.reverse();
    backUp_group.reverse();

    d3.selectAll(".PyramidPlot").select("svg").remove();
    const svg = d3
      .select(".PyramidPlot")
      .append("svg")
      .attr("id", "PyramidPlot")
      .attr("width", width)
      .attr("height", height);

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
      .attr("dominant-baseline", "middle")
      .attr("fill", themeParam.main_title_color)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font);

    let xScale = d3
      .scaleBand()
      .range([height - margin.bottom, margin.top])
      .domain(x_lines)
      .padding(chartParam.padding);

    let yScale_left = d3
      .scaleLinear()
      .range([
        (width - margin.right + margin.left - max_xLabel_length) / 2,
        margin.left
      ])
      .domain([
        0,
        d3.ticks(0, y_max, 5)[d3.ticks(0, y_max, 5).length - 1] +
          d3.tickStep(0, y_max, 5)
      ]);

    let yScale_right = d3
      .scaleLinear()
      .range([
        (width - margin.right + margin.left + max_xLabel_length) / 2,
        width - margin.right
      ])
      .domain([
        0,
        d3.ticks(0, y_max, 5)[d3.ticks(0, y_max, 5).length - 1] +
          d3.tickStep(0, y_max, 5)
      ]);

    let yAxis = d3.axisBottom(yScale_left).ticks(5);
    let yAxis_other = d3.axisBottom(yScale_right).ticks(5);
    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text-y")
          .attr(
            "transform",
            `rotate(${xaxisParam.x_text_rotate} ${
              xaxisParam.x_text_rotate == "90"
                ? 1
                : xaxisParam.x_text_rotate == "60"
                ? 2
                : 0
            } ${
              xaxisParam.x_text_rotate == "90"
                ? 13
                : xaxisParam.x_text_rotate == "60"
                ? 10
                : 0
            })`
          )
          .style(
            "text-anchor",
            xaxisParam.x_text_rotate == "0" ? "middle" : "start"
          )
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_text_font);
      });
    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(yAxis_other)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text-y")
          .attr(
            "transform",
            `rotate(${xaxisParam.x_text_rotate} ${
              xaxisParam.x_text_rotate == "90"
                ? 1
                : xaxisParam.x_text_rotate == "60"
                ? 2
                : 0
            } ${
              xaxisParam.x_text_rotate == "90"
                ? 13
                : xaxisParam.x_text_rotate == "60"
                ? 10
                : 0
            })`
          )
          .style(
            "text-anchor",
            xaxisParam.x_text_rotate == "0" ? "middle" : "start"
          )
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_text_font);
      });

    let xAxis = d3.axisRight(xScale);
    let xAxis_other = d3.axisLeft(xScale);
    let x_transform = [];
    svg
      .append("g")
      .attr(
        "transform",
        `translate(${
          (width - margin.right + margin.left - max_xLabel_length) / 2
        },0)`
      )
      .call(xAxis)
      .call(g => {
        g.selectAll("text").attr("display", "none");
        g.selectAll(".tick").each(function () {
          x_transform.push(
            Number(
              d3.select(this).attr("transform").split(",")[1].replace(")", "")
            )
          );
        });
      });
    svg
      .append("g")
      .attr(
        "transform",
        `translate(${
          (width - margin.right + margin.left + max_xLabel_length) / 2
        },0)`
      )
      .call(xAxis_other)
      .call(g => {
        g.selectAll("text").attr("display", "none");
      });

    const new_x_lines = [];
    x_lines.forEach((item, index) => {
      let obj = {};
      obj.name = item;
      obj.value = x_transform[index];
      new_x_lines.push(obj);
    });

    svg
      .append("g")
      .attr("class", "xAxis-container")
      .selectAll("xAxis-text")
      .data(new_x_lines)
      .enter()
      .append("text")
      .attr("class", "xAxis-text")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", 14)
      .attr("x", (width - margin.right + margin.left) / 2)
      .attr("y", d => {
        return d.value;
      })
      .text(d => {
        return d.name;
      });

    svg
      .append("g")
      .attr("class", "rect-container")
      .selectAll("rect-details")
      .data(chartParam.image ? backUp_data[0].data : chart_data[0].data)
      .enter()
      .append("rect")
      .attr("class", "left-rect")
      .attr("y", d => {
        return xScale(d.x);
      })
      .attr("x", yScale_left(0))
      .attr("width", 0)
      .attr("height", xScale.bandwidth())
      .attr("fill", chartParam.left_color)
      .attr("opacity", chartParam.opacity)
      .on("mouseover", function (e) {
        d3.select(".tips-container").attr("visibility", "visible");

        d3.select(".x-value").text(e.x);
        d3.select(".y-value").text(e.y);
        d3.select(".rect-tips-container").attr(
          "stroke",
          d3.select(this).attr("fill")
        );
      })
      .on("mousemove", function () {
        let x_offset = d3.mouse(this)[0];
        let y_offset = d3.mouse(this)[1];
        d3.select(".tips-container").attr(
          "transform",
          `translate(${x_offset + 15},${y_offset - 20})`
        );
      })
      .on("mouseout", () => {
        d3.select(".tips-container").attr("visibility", "hidden");
      })
      .transition()
      .duration(1000)
      .attr("width", d => {
        return yScale_left(0) - yScale_left(d.y);
      })
      .attr("x", d => {
        return yScale_left(d.y);
      });

    svg
      .append("g")
      .attr("class", "rect-container")
      .selectAll("rect-details")
      .data(chartParam.image ? backUp_data[1].data : chart_data[1].data)
      .enter()
      .append("rect")
      .attr("class", "right-rect")
      .attr("y", d => {
        return xScale(d.x);
      })
      .attr("x", yScale_right(0) + 1.2)
      .attr("width", 0)
      .attr("height", xScale.bandwidth())
      .attr("fill", chartParam.right_color)
      .attr("opacity", chartParam.opacity)
      .on("mouseover", function (e) {
        d3.select(".tips-container").attr("visibility", "visible");
        d3.select(".x-value").text(e.x);
        d3.select(".y-value").text(e.y);
        d3.select(".rect-tips-container").attr(
          "stroke",
          d3.select(this).attr("fill")
        );
      })
      .on("mousemove", function () {
        let x_offset = d3.mouse(this)[0];
        let y_offset = d3.mouse(this)[1];
        d3.select(".tips-container").attr(
          "transform",
          `translate(${x_offset + 15},${y_offset - 20})`
        );
      })
      .on("mouseout", () => {
        d3.select(".tips-container").attr("visibility", "hidden");
      })
      .transition()
      .duration(1000)
      .attr("width", d => {
        return yScale_right(d.y) - yScale_right(0);
      });

    const tips_container = svg
      .append("g")
      .attr("class", "tips-container")
      .attr("visibility", "hidden");

    tips_container
      .append("rect")
      .attr("class", "rect-tips-container")
      .attr("x", 0)
      .attr("y", 0)
      .attr("rx", 10)
      .attr("ry", 10)
      .attr("width", "100")
      .attr("height", "60")
      .attr("stroke", "red")
      .attr("stroke-width", 1)
      .attr("stroke-opacity", 0.5)
      .attr("fill", "#fff");

    tips_container
      .append("text")
      .attr("x", 10)
      .attr("y", 20)
      .text("X：")
      .attr("font-size", "20")
      .attr("text-anchor", "start")
      .attr("dominant-baseline", "middle");

    tips_container
      .append("text")
      .attr("class", "x-value")
      .attr("x", 40)
      .attr("y", 20)
      .text("")
      .attr("font-size", "15")
      .attr("text-anchor", "start")
      .attr("dominant-baseline", "middle");

    tips_container
      .append("text")
      .attr("x", 10)
      .attr("y", 45)
      .text("Y：")
      .attr("font-size", "20")
      .attr("text-anchor", "start")
      .attr("dominant-baseline", "middle");

    tips_container
      .append("text")
      .attr("class", "y-value")
      .attr("x", 40)
      .attr("y", 45)
      .text("")
      .attr("font-size", "15")
      .attr("text-anchor", "start")
      .attr("dominant-baseline", "middle");

    svg
      .append("g")
      .attr("class", "bar-text-left")
      .selectAll("bar-text-left")
      .data(chartParam.image ? backUp_data[0].data : chart_data[0].data)
      .enter()
      .append("text")
      .attr("class", "bar-text")
      .attr("x", d => {
        return numberParam.pos ? yScale_left(d.y) - 5 : yScale_left(d.y) + 5;
      })
      .attr("y", d => {
        return xScale(d.x) + xScale.bandwidth() / 2 + 2;
      })
      .text(d => d.y)
      .attr("text-anchor", numberParam.pos ? "end" : "start")
      .attr("dominant-baseline", "middle")
      .attr("fill", numberParam.number_color)
      .attr("font-family", numberParam.number_font)
      .attr("font-size", numberParam.number_size)
      .attr("visibility", numberParam.number ? "visible" : "hidden");

    svg
      .append("g")
      .attr("class", "bar-text-right")
      .selectAll("bar-text-right")
      .data(chartParam.image ? backUp_data[1].data : chart_data[1].data)
      .enter()
      .append("text")
      .attr("class", "bar-text")
      .attr("x", d => {
        return numberParam.pos ? yScale_right(d.y) + 5 : yScale_right(d.y) - 5;
      })
      .attr("y", d => {
        return xScale(d.x) + xScale.bandwidth() / 2 + 2;
      })
      .text(d => d.y)
      .attr("text-anchor", numberParam.pos ? "start" : "end")
      .attr("dominant-baseline", "middle")
      .attr("fill", numberParam.number_color)
      .attr("font-family", numberParam.number_font)
      .attr("font-size", numberParam.number_size)
      .attr("visibility", numberParam.number ? "visible" : "hidden");

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${width - margin.right + 40},${margin.top + 50})`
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

    (chartParam.image ? backUp_group : new_group).forEach((item, index) => {
      legend_container
        .append("rect")
        .attr("class", "legend-rect-detail")
        .attr("width", 15)
        .attr("height", 15)
        .attr("x", 0)
        .attr("y", 30 * index + 20)
        .attr(
          "fill",
          index == 0 ? chartParam.left_color : chartParam.right_color
        );

      legend_container
        .append("text")
        .attr("class", "legend-text-detail")
        .text(item)
        .attr("x", 20)
        .attr("y", 30 * index + 33)
        .attr("fill", legendParam.legend_text_color)
        .attr("font-family", legendParam.legend_text_font)
        .attr("font-size", legendParam.legend_text_size);
    });
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#PyramidPlot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "金字塔图",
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
      chartParam,
      themeParam,
      numberParam,
      xaxisParam,
      legendParam,
      chartOpen,
      graphState,
      themeState,
      xaxisState,
      numberTagState,
      legendState,
      downloadUrl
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
              title="交互金字塔图"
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
                <div className="PyramidPlot"></div>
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

            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: graphState,
                  diagramFn: () => {
                    this.diagramFn("graphState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-left-color",
                    colpick_color: chartParam.left_color,
                    isChart: true,
                    title: "左边颜色"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "chartParam-right-color",
                    colpick_color: chartParam.right_color,
                    isChart: true,
                    title: "右边颜色"
                  }}
                />
                <ChartOpacity
                  {...{
                    name: "opacity",
                    param_name: "chartParam",
                    param: chartParam,
                    min: 0,
                    max: 1,
                    step: 0.01,
                    formValueChange: this.formValueChange
                  }}
                />

                <ChartCheckComponent
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "image",
                    element_name: "显示样式",
                    check_name: "图表镜像",
                    formValueChange: this.formValueChange,
                    style: { marginTop: "15px" }
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "padding",
                    element_name: "条形间距",
                    selectArr: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
                    formValueChange: this.formValueChange
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: themeState,
                  diagramFn: () => {
                    this.diagramFn("themeState");
                  },
                  chartOpen: chartOpen,
                  name: "主标题设置"
                }}
              >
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
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: numberTagState,
                  diagramFn: () => {
                    this.diagramFn("numberTagState");
                  },
                  chartOpen: chartOpen,
                  name: "数值标签设置"
                }}
              >
                <ChartCheckComponent
                  {...{
                    param: numberParam,
                    param_name: "numberParam",
                    name: "number",
                    element_name: "数值标签",
                    check_name: "显示",
                    formValueChange: this.formValueChange,
                    style: { marginTop: "15px" }
                  }}
                />
                {numberParam.number ? (
                  <div>
                    <ChartRadioComponent
                      {...{
                        param_name: "numberParam",
                        param: numberParam,
                        name: "pos",
                        element_name: "位置",
                        formValueChange: this.formValueChange,
                        radioArr: [
                          { name: "外部", value: true },
                          { name: "内部", value: false }
                        ]
                      }}
                    />

                    <TagStyleComponent
                      {...{
                        param: numberParam,
                        param_name: "numberParam",
                        text_font: "number_font",
                        text_size: "number_size",
                        formValueChange: (value, name, param_name) => {
                          this.formValueChange(value, name, param_name, "tag");
                        },
                        classType: "number-text-color",
                        color_key: "number_color",
                        isTag: true,
                        style: { display: "none" },
                        styleOther: { paddingTop: "15px" }
                      }}
                    />
                  </div>
                ) : null}
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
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

                <ChartSelectPlot
                  {...{
                    param_name: "xaxisParam",
                    param: xaxisParam,
                    name: "x_text_rotate",
                    formValueChange: value => {
                      this.formValueChange(
                        value,
                        "x_text_rotate",
                        "xaxisParam"
                      );
                    },
                    element_name: "旋转角度",
                    selectArr: [0, 60, 90],
                    style: { paddingTop: 0 }
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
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
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default PyramidPlot;
