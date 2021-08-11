import React, { Component } from "react";
import * as d3 from "d3";
import { Menu, Dropdown, Icon, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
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
  valueArr,
  coloArr,
  TextStyleComponent,
  ChartColorSelect,
  TagStyleComponent,
  ChartCheckComponent
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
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
      chartParam: {
        color_name: "first_color",
        text_color: "#ffffff",
        number: false
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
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
        left: 10,
        right: 120,
        top: 80,
        bottom: 30
      },
      plot_data: [
        { x: "0-9", y: 70, group: "sample1" },
        { x: "10-19", y: 138, group: "sample1" },
        { x: "20-29", y: 140, group: "sample1" },
        { x: "30-39", y: 90, group: "sample1" },
        { x: "40-49", y: 150, group: "sample1" },
        { x: "50-59", y: 160, group: "sample1" },
        { x: "60-69", y: 240, group: "sample1" },
        { x: "70-79", y: 200, group: "sample1" },
        { x: "80-89", y: 50, group: "sample1" },
        { x: "90-99", y: 60, group: "sample1" },
        { x: "0-9", y: 160, group: "sample2" },
        { x: "10-19", y: 98, group: "sample2" },
        { x: "20-29", y: 140, group: "sample2" },
        { x: "30-39", y: 190, group: "sample2" },
        { x: "40-49", y: 250, group: "sample2" },
        { x: "50-59", y: 160, group: "sample2" },
        { x: "60-69", y: 140, group: "sample2" },
        { x: "70-79", y: 120, group: "sample2" },
        { x: "80-89", y: 150, group: "sample2" },
        { x: "90-99", y: 90, group: "sample2" }
      ],
      chartOpen: true,
      category_color: [],
      modalVisible: false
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
    let { chartParam, themeParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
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
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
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
            plot_data: plot_data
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
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          const group = [];
          plot_data.forEach(item => {
            group.push(item.group);
          });
          const new_group = [...new Set(group)];
          new_group.forEach((item, index) => {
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
              submitState: 0
              // plot_data: plot_data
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
    const { chartParam, themeParam, legendParam } = this.state;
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
      if (types == "tag") {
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
        legendParam: legendParam
      },
      () => {
        this.updateFn();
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
    const { chartParam, themeParam, legendParam } = this.state;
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
    } else {
      if (name == "number") {
        d3.selectAll(".bar-text").attr(
          "visibility",
          chartParam.number ? "visible" : "hidden"
        );
      }
    }
  };

  colorSelectWrap = () => {
    const { themeParam, legendParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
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
        } else if (val == ".legend-title-color") {
          this.updateMethod("legendParam");
        } else if (val == ".legend-text-color") {
          this.updateMethodTag("legendParam");
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    // const { chartParam, themeParam, project_id } = this.state;
    // let params = {};
    // params["project_id"] = project_id;
    // let plot_param = Object.assign({}, chartParam, themeParam);
    // params["plot_param"] = plot_param;
    // params["replot"] = "InteConfLine";
    // handleFetchPut("/plottool/common_plot/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState(
    //       {
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1,
    //         project_id: res.data.project_id
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  paramsFn = () => {
    const { chartParam, themeParam, legendParam, plot_file_path } = this.state;
    let params = {};
    const plot_param = Object.assign({}, chartParam, themeParam, legendParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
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
      category_color,
      chartParam,
      themeParam,
      legendParam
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
    const max_xLabel_length =
      d3.max(x_lines, d => {
        return d.length;
      }) * 12;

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
      .padding(0.2);

    let yScale_left = d3
      .scaleLinear()
      .range([
        (width - margin.right + margin.left - max_xLabel_length) / 2,
        margin.left
      ])
      .domain([0, y_max]);

    let yScale_right = d3
      .scaleLinear()
      .range([
        (width - margin.right + margin.left + max_xLabel_length) / 2,
        width - margin.right
      ])
      .domain([0, y_max]);

    let yAxis = d3.axisBottom(yScale_left);
    let yAxis_other = d3.axisBottom(yScale_right);
    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(yAxis);
    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(yAxis_other);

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
      .data(chart_data[0].data)
      .enter()
      .append("rect")
      .attr("y", d => {
        return xScale(d.x);
      })
      .attr("x", yScale_left(0))
      .attr("width", 0)
      .attr("height", xScale.bandwidth())
      .attr("fill", category_color[0].color)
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
          `translate(${x_offset + 15},${y_offset})`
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
      .data(chart_data[1].data)
      .enter()
      .append("rect")
      .attr("y", d => {
        return xScale(d.x);
      })
      .attr("x", yScale_right(0))
      .attr("width", 0)
      .attr("height", xScale.bandwidth())
      .attr("fill", category_color[1].color)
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
          `translate(${x_offset + 15},${y_offset})`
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
      .data(chart_data[0].data)
      .enter()
      .append("text")
      .attr("class", "bar-text")
      .attr("x", d => {
        return yScale_left(d.y) + 5;
      })
      .attr("y", d => {
        return xScale(d.x) + xScale.bandwidth() / 2 + 2;
      })
      .text(d => d.y)
      .attr("text-anchor", "start")
      .attr("dominant-baseline", "middle")
      .attr("fill", chartParam.text_color)
      .attr("font-family", "Arial")
      .attr("font-size", "12")
      .attr("visibility", chartParam.number ? "visible" : "hidden");

    svg
      .append("g")
      .attr("class", "bar-text-right")
      .selectAll("bar-text-right")
      .data(chart_data[1].data)
      .enter()
      .append("text")
      .attr("class", "bar-text")
      .attr("x", d => {
        return yScale_right(d.y) - 5;
      })
      .attr("y", d => {
        return xScale(d.x) + xScale.bandwidth() / 2 + 2;
      })
      .text(d => d.y)
      .attr("text-anchor", "end")
      .attr("dominant-baseline", "middle")
      .attr("fill", chartParam.text_color)
      .attr("font-family", "Arial")
      .attr("font-size", "12")
      .attr("visibility", chartParam.number ? "visible" : "hidden");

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

    new_group.forEach((item, index) => {
      legend_container
        .append("rect")
        .attr("class", "legend-rect-detail")
        .attr("width", 15)
        .attr("height", 15)
        .attr("x", 0)
        .attr("y", 30 * index + 20)
        .attr("fill", category_color[index].color);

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
      legendParam,
      chartOpen,
      graphState,
      themeState,
      legendState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor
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
              title="金字塔图"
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

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={() => this.diagramFn("graphState")}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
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

                  <ChartCheckComponent
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "number",
                      element_name: "图标样式",
                      check_name: "显示数值",
                      formValueChange: this.formValueChange,
                      style: { marginTop: "15px" }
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
                <LegendSet
                  legendState={legendState}
                  diagramFn={() => this.diagramFn("legendState")}
                  chartOpen={chartOpen}
                />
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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default PyramidPlot;
