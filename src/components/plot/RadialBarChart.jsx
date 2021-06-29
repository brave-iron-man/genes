import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Menu,
  Dropdown,
  Icon,
  Checkbox,
  message,
  Radio
} from "antd";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  font_list,
  fontsize_list,
  stripscript
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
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
class RadialBarChart extends Component {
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
        sortType: "none",
        isLegend: true,
        addGride: true,
        isScale: true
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
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      chartData: {},
      category_color: [],
      modalVisible: false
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
    if (storageFn("RadialBarChart")) {
      var plot = JSON.parse(storageFn("RadialBarChart"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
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
    const { chartData, chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          chartData.categories.forEach((item, index) => {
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
            width: clientWidth * 0.9,
            height: clientHeight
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
    storageDel("RadialBarChart");
    clearTimeout(this.timeOut);
  }

  createChart = () => {
    const {
      width,
      height,
      chartData,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      category_color
    } = this.state;

    let new_color = [];
    category_color.forEach(item => {
      new_color.push(item.color);
    });

    const chartDataBack = {},
      chartDataBackOther = {};
    chartDataBack["categories"] = [...chartData.categories];
    chartDataBackOther["categories"] = [...chartData.categories];
    chartDataBack["series"] = [];
    chartDataBackOther["series"] = [];
    chartData.series.forEach(item => {
      let obj = {},
        obj2 = {};
      obj["name"] = item.name;
      obj2["name"] = item.name;
      obj["data"] = [...item.data];
      obj2["data"] = [...item.data];
      chartDataBack["series"].push(obj);
      chartDataBackOther["series"].push(obj2);
    });

    //此处为按数值排序
    chartDataBack.series.forEach(item => {
      item["total"] = item.data.reduce((total, prev) => {
        return total + prev;
      }, 0);
    });
    chartDataBack.series.sort((prev, next) => {
      return next.total - prev.total;
    });

    //此处是按名称排序
    let newName = [],
      newOtherSeries = [];
    chartDataBackOther.series.forEach(item => {
      newName.push(item.name);
    });
    newName.sort();
    newName.forEach(item => {
      let obj = {};
      chartDataBackOther.series.forEach(data => {
        if (data.name == item) {
          obj["name"] = item;
          obj["data"] = data.data;
        }
      });
      newOtherSeries.push(obj);
    });

    const innerRadius = Math.min(width, height) / 2 - 130,
      outerRadius = Math.min(width, height) / 2,
      series =
        chartParam.sortType == "number"
          ? chartDataBack.series
          : chartParam.sortType == "name"
          ? newOtherSeries
          : chartData.series, //1.按正常的渲染时此处为chartData 2.按数值排序的此处为chartDataBack 3.按名称排序此处为newOtherSeries
      categories =
        chartParam.sortType == "number"
          ? chartDataBack.categories
          : chartData.categories,
      newData = [],
      newCategories = [];

    series.forEach(item => {
      let total = item.data.reduce((total, prev) => {
        return prev + total;
      }, 0);
      let obj = {};
      obj["State"] = item.name;
      obj["total"] = total;
      item.data.forEach((value, index) => {
        obj[stripscript(categories[index])] = value;
      });
      newData.push(obj);
    });
    categories.forEach(item => {
      newCategories.push(stripscript(item));
    });

    d3.selectAll(".radialBarChart").select("svg").remove();
    const svg = d3
      .select(".radialBarChart")
      .append("svg")
      .attr("id", "radialBarChart")
      .attr("viewBox", `${-width / 2} ${-height / 2} ${width} ${height}`)
      .attr("width", width)
      .attr("height", height + 150);

    const xScale = d3
      .scaleBand()
      .domain(newData.map(d => d.State))
      .range([0, 2 * Math.PI])
      .align(0);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(newData, d => d.total)])
      .range([innerRadius, outerRadius]);

    const zColorScale = d3
      .scaleOrdinal()
      .domain(newCategories)
      .range(new_color);

    const arc = d3
      .arc()
      .innerRadius(d => yScale(d[0]))
      .outerRadius(d => yScale(d[1]))
      .startAngle(d => xScale(d.data.State))
      .endAngle(d => xScale(d.data.State) + xScale.bandwidth())
      .padAngle(0.01)
      .padRadius(innerRadius);

    svg
      .append("g")
      .selectAll("g")
      .data(d3.stack().keys(newCategories)(newData))
      .join("g")
      .attr("fill", d => zColorScale(d.key))
      .attr("class", d => `path-detail-container path-detail-${d.key}`)
      .attr("id", d => d.key)
      .selectAll("path")
      .data(d => d)
      .join("path")
      .attr("cursor", "pointer")
      .on("mousemove", function (e) {
        const State = e.data.State,
          value = e.data[d3.select(this.parentNode).attr("id")],
          x_offset = d3.mouse(this)[0],
          y_offset = d3.mouse(this)[1];
        let categories_value;
        categories.forEach(item => {
          if (stripscript(item) === d3.select(this.parentNode).attr("id")) {
            categories_value = item;
          }
        });

        d3.select(".tips-content")
          .style("display", "block")
          .style("left", x_offset + width / 2 + 20 + "px")
          .style("top", y_offset + (height + 150) / 2 - 20 + "px");

        d3.select(".data-tips").text(categories_value);
        d3.select(".hour-tips").text(State);
        d3.select(".value-tips").text(value);
      })
      .on("mouseout", () => {
        d3.select(".tips-content").style("display", "none");
      })
      .attr("opacity", 1)
      .attr("d", arc);

    const xAxis = g =>
      g.attr("text-anchor", "middle").call(g =>
        g
          .selectAll("g")
          .data(newData)
          .enter()
          .append("g")
          .attr(
            "transform",
            d => `
            rotate(${
              ((xScale(d.State) + xScale.bandwidth() / 2) * 180) / Math.PI - 90
            })
            translate(${innerRadius},0)
          `
          )
          .call(g => g.append("line").attr("x2", -5).attr("stroke", "#000"))
          .call(g =>
            g
              .append("text")
              .attr("class", "xaxis-text-detail")
              .attr("fill", xaxisParam.x_text_color)
              .attr("font-size", xaxisParam.x_text_size)
              .attr("font-family", xaxisParam.x_text_font)
              .attr("transform", d =>
                (xScale(d.State) + xScale.bandwidth() / 2 + Math.PI / 2) %
                  (2 * Math.PI) <
                Math.PI
                  ? "rotate(90) translate(0,16)"
                  : "rotate(-90) translate(0,-9)"
              )
              .text(d => d.State)
          )
      );

    const yAxis = g =>
      g.attr("text-anchor", "end").call(g =>
        g
          .selectAll("g")
          .data(yScale.ticks(6).slice(1))
          .join("g")
          .attr("fill", "none")
          .call(g =>
            g
              .append("circle")
              .attr("stroke", "#000")
              .attr("stroke-opacity", 0.5)
              .attr("r", yScale)
              .attr("display", chartParam.addGride ? "block" : "none")
          )
          .call(g =>
            g
              .append("text")
              .attr("display", chartParam.isScale ? "block" : "none")
              .attr("class", "yaxis-text-detail")
              .attr("x", -6)
              .attr("y", d => -yScale(d))
              .attr("dy", "0.35em")
              .attr("stroke", "#fff")
              .attr("stroke-width", 5)
              .text(d => d)
              .clone(true)
              .attr("fill", yaxisParam.y_text_color)
              .attr("font-size", yaxisParam.y_text_size)
              .attr("font-family", yaxisParam.y_text_font)
              .attr("stroke", "none")
          )
      );

    const legend = g =>
      g
        .append("g")
        .selectAll("g")
        .data(categories)
        .join("g")
        .attr(
          "transform",
          (d, i) =>
            `translate(-30,${(i - (categories.length - 1) / 2) * 20 - 20})`
        )
        .call(g =>
          g
            .append("rect")
            .attr("width", 18)
            .attr("height", 18)
            .attr("fill", d => {
              return zColorScale(stripscript(d));
            })
            .attr("cursor", "pointer")
            .on("mouseenter", e => {
              d3.selectAll(`.path-detail-${stripscript(e)}`)
                .selectAll("path")
                .attr("opacity", 1);
              newCategories.forEach(item => {
                if (item !== stripscript(e)) {
                  d3.selectAll(`.path-detail-${item}`)
                    .selectAll("path")
                    .attr("opacity", 0.3);
                }
              });
            })
            .on("mouseout", () => {
              d3.selectAll(".path-detail-container")
                .selectAll("path")
                .attr("opacity", 1);
            })
        )
        .call(g =>
          g
            .append("text")
            .attr("class", "legend-text-detail")
            .attr("fill", legendParam.legend_text_color)
            .attr("font-size", legendParam.legend_text_size)
            .attr("font-family", legendParam.legend_text_font)
            .attr("x", 24)
            .attr("y", 9)
            .attr("dy", "0.35em")
            .text(d => d)
        );

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr("transform", `translate(0 ${-height / 2 - 40})`)
      .attr("text-anchor", "middle")
      .text(themeParam.main_title)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font)
      .attr("fill", themeParam.main_title_color);

    svg.append("g").call(xAxis);
    svg.append("g").call(yAxis);

    if (chartParam.isLegend) {
      svg.append("g").call(legend);
    }
  };

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RadarBarPlot").then(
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

  plotStyleFn = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.createChart();
        this.updateFn();
      }
    );
  };

  updateMethod = type => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (type == "chartParam") {
      this.resizeChange("color_name");
    }
    if (type == "themeParam") {
      d3.select(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    }
    if (type == "xaxisParam") {
      d3.selectAll(".xaxis-text-detail")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    }
    if (type == "yaxisParam") {
      d3.selectAll(".yaxis-text-detail")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
    if (type == "legendParam") {
      d3.selectAll(".legend-text-detail")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    }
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
    params["plot_name"] = "RadarBarPlot";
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
    storageFn("RadialBarChart", JSON.stringify(plotparams));
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#radialBarChart");
    const xml = new XMLSerializer().serializeToString(svg);
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "radialBarChart",
      type: value,
      size: [width, height + 150]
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
      category_color,
      modalVisible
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
              title="雷达柱状图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative",
                marginTop: "20px"
              }}
            >
              <div className="plot-content-img-download">
                <div className="radialBarChart"></div>
                <div className="tips-content">
                  <div>
                    <span>categories</span>
                    <span className="data-tips"></span>
                  </div>
                  <div>
                    <span>sample</span>
                    <span className="hour-tips"></span>
                  </div>
                  <div>
                    <span>value</span>
                    <span className="value-tips"></span>
                  </div>
                </div>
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
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.isLegend}
                        onChange={e => this.plotStyleFn(e, "isLegend")}
                      >
                        <span className="check-val">显示图例</span>
                      </Checkbox>

                      <Checkbox
                        checked={chartParam.addGride}
                        onChange={e => this.plotStyleFn(e, "addGride")}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.isScale}
                        onChange={e => this.plotStyleFn(e, "isScale")}
                      >
                        <span className="check-val">显示刻度</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      排序方式
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "sortType")}
                        value={chartParam.sortType}
                      >
                        <Radio value="number">按数值</Radio>
                        <Radio value="name">按名称</Radio>
                        <Radio value="none">不排序</Radio>
                      </Radio.Group>
                    </div>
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
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RadialBarChart;
