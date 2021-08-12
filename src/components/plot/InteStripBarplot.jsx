import React, { Component } from "react";
import * as d3 from "d3";
import { Menu, Dropdown, Icon, message } from "antd";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import { columnsData, storageFn } from "../../utils/utils";
import {
  dataConversion,
  getGroupMethod,
  debounce,
  removeColPickMethod,
  stripscript1,
  getRepeatColor,
  getItem,
  setItem,
  removeItem
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  coloArr,
  valueArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartCheckComponent,
  ChartRadioComponent,
  ChartSelectPlot
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { CommonSet } from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import api from "../../fetch/fetch";
import "../../style/InteStripBarplot";

class InteStripBarplot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      previewBool: false,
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
      dataSource: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        addTrend: true,
        padding: 0.3,
        latin_italics: "normal"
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
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        x_text_rotate: 0
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 50,
        right: 90,
        bottom: 80,
        left: 70
      },
      columns_chart: [],
      samples: [],
      dataSource_chart: [],
      eventsArr: [],
      colorCycle: false,
      category_color: [],
      colorOrigin: [],
      modalVisible: false,
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("InteStripBarplot")) {
      this.setState(
        {
          ...getItem("InteStripBarplot")
        },
        () => {
          this.resizeChange("color_name");
        }
      );
    } else {
      if (this.props.location.state) {
        this.barPlotYun(this.props.location.state.path, true);
      } else {
        this.sampleFn();
      }
    }
  }

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const {
      chartParam,
      category_color,
      samples,
      margin,
      columns_chart
    } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          const category_color1 = [];
          const color = getRepeatColor(
            samples,
            valueArr[chartParam.color_name]
          );
          samples.forEach((item, index) => {
            let obj = {};
            obj["color"] = color[index];
            obj["name"] = item;
            obj["selected"] = index == 0 ? true : false;
            category_color1.push(obj);
          });

          this.setState(
            {
              colorOrigin: color,
              category_color: category_color1,
              colorCycle: color.length > 50 ? true : false,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }

        const legend_max_length =
          d3.max(samples, d => {
            return d.length;
          }) *
            10 +
          20;
        const groupDetail = getGroupMethod(
          samples.length,
          21,
          legend_max_length,
          legend_max_length
        );
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (samples.length <= item.all) {
              margin["right"] = item.marginRight + 15;
            }
          } else {
            if (
              samples.length > groupDetail.arr[index - 1].all &&
              samples.length <= item.all
            ) {
              margin["right"] = item.marginRight + 15;
            }
          }
        });

        const max_length = d3.max(columns_chart, d => {
          return d.length;
        });
        margin.bottom = max_length * 10 + 20;
        this.setState(
          {
            width: clientWidth * 0.8,
            height: clientHeight * 0.95,
            groupDetail: groupDetail,
            legend_max_length: legend_max_length,
            max_length: max_length,
            margin: margin
          },
          () => {
            this.drawChart();
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false
        },
        () => {
          this.barPlotYun(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("InteStripBarplot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("plot/strip_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = columnsData(res.data);
        const dataSource_chart = dataConversion(res.data.plot_data.dataSource);
        this.setState(
          {
            dataSource: data.data,
            columns: data.columns,
            plot_file_path: res.data.sample_filepath,
            submitState: 0,
            error: "",
            downloadUrl: res.data.sample_filepath,
            isFontweight: isFontweight,
            dataSource_chart: dataSource_chart,
            columns_chart: res.data.plot_data.samples,
            samples: res.data.plot_data.columns,
            eventsArr: res.data.plot_data.columns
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
    });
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
      this.sampleFn(index);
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
      legendParam,
      params_other
    } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      if (name == "color_name" || name == "padding") {
        this.resizeChange("color_name");
      } else {
        this.updateMethod(param, name);
      }
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      if (name == "x_text_rotate") {
        this.rotateMethods(params_other, value);
      } else {
        this.updateMethod(param);
      }
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else {
      legendParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    }
    this.setState({
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
    this.updateFn(false);
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    if (type === "xaxisParam") {
      d3.selectAll(".xaxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else if (type === "yaxisParam") {
      d3.selectAll(".yaxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    } else {
      d3.selectAll(".legend-text-details")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
    }
  };

  updateMethod = (type, name) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      params_obj
    } = this.state;
    if (type === "themeParam") {
      d3.selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type === "xaxisParam") {
      d3.selectAll(".x-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type === "yaxisParam") {
      d3.selectAll(".y-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else if (type === "legendParam") {
      d3.selectAll(".legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-size", legendParam.legend_title_size)
        .attr("font-family", legendParam.legend_title_font);
    } else {
      if (name == "latin_italics") {
        d3.selectAll(".legend-text-details").attr(
          "font-style",
          chartParam.latin_italics
        );
      }
      if (name == "addTrend") {
        if (chartParam.addTrend) {
          this.addTrendline(params_obj, true);
        } else {
          this.addTrendline({}, false);
        }
      }
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (val === ".theme-color") {
          this.updateMethod("themeParam");
        } else if (val === ".xaxis-color") {
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-color") {
          this.updateMethod("yaxisParam");
        } else if (val === ".xaxis-text-color") {
          this.updateMethodTag("xaxisParam");
        } else if (val === ".yaxis-text-color") {
          this.updateMethodTag("yaxisParam");
        } else if (val === ".legend-color") {
          this.updateMethod("legendParam");
        } else {
          this.updateMethodTag("legendParam");
        }
        this.forceUpdate();
        this.updateFn(false);
        $(val).colpickHide();
      }
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState(
      {
        previewBool: true,
        submitState: 2,
        submitTxt: "绘图中..."
      },
      () => {
        this.updateFn(true);
      }
    );
  };

  updateFn = debounce(isRender => {
    const { project_id } = this.state;
    let params;
    if (project_id) {
      params = Object.assign(this.paramsFn(), {
        project_id: project_id
      });
    } else if (
      !this.state.previewBool &&
      this.props.location.state &&
      this.props.location.state.project_id
    ) {
      params = Object.assign(this.paramsFn(), {
        project_id: this.props.location.state.project_id
      });
    } else {
      params = this.paramsFn();
    }
    handleFetchPostJson("plot/strip/", params).then(res => {
      if (res.data.code === 2000) {
        this.state.project_id = res.data.project_id;
        this.setState(
          {
            submitState: 1,
            tab: 1,
            submitTxt: "提交绘图",
            chartOpen: true
          },
          () => {
            this.saveArg();
            if (isRender) {
              this.resizeChange("color_name");
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  }, 800);

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path
    } = this.state;
    const params = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    params["plot_filepath"] = plot_file_path;
    params["project_state"] = "successed";
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      dataSource: stateValue.dataSource,
      columns: stateValue.columns,
      dataSource_chart: stateValue.dataSource_chart,
      columns_chart: stateValue.columns_chart,
      samples: stateValue.samples,
      eventsArr: stateValue.eventsArr,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      margin: stateValue.margin,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab
    };
    setItem("InteStripBarplot", plotparams);
  };

  barPlotYun = (path, type) => {
    handleFetchPostJson("plot/strip_yun/", { yun_data_path: path }).then(
      res => {
        if (res.data.code === 2000) {
          const data = columnsData(res.data);
          const dataSource_chart = dataConversion(
            res.data.plot_data.dataSource
          );
          let params = type
            ? {
                tab: 1,
                project_id: "",
                submitState: 1
              }
            : {
                submitState: 0
              };
          const {
            chartParam,
            themeParam,
            xaxisParam,
            yaxisParam,
            legendParam
          } = this.state;

          const param = {
            chartParam: chartParam,
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam,
            legendParam: legendParam
          };
          if (
            type &&
            this.props.location.state &&
            this.props.location.state.params
          ) {
            let param_data = this.props.location.state.params;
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
          }
          this.setState(
            {
              ...params,
              ...param,
              dataSource: data.data,
              uploadState: true,
              columns: data.columns,
              plot_file_path: res.data.yun_data_path,
              isFontweight: true,
              dataSource_chart: dataSource_chart,
              columns_chart: res.data.plot_data.samples,
              samples: res.data.plot_data.columns,
              eventsArr: res.data.plot_data.columns,
              error: "文件上传成功"
            },
            () => {
              this.timeOut = setTimeout(() => {
                this.setState({
                  error: "",
                  uploadState: false
                });
              }, 3000);
              if (type) {
                this.setState({
                  chartOpen: true
                });
                this.resizeChange("color_name");
              }
            }
          );
        } else {
          this.setState({
            error: res.data.message
          });
        }
      }
    );
  };

  group = (array, subGroupLength) => {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  drawChart = isTransition => {
    const {
      height,
      width,
      margin,
      columns_chart,
      dataSource_chart,
      samples,
      eventsArr,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      category_color
    } = this.state;
    const eventsArrReverse = [...eventsArr];
    d3.select(".bar-container").select("svg").remove();
    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "InteStripBarplot")
      .attr("height", height)
      .attr("width", width + margin.right);
    const offsetX = 0;

    const xScale = d3
      .scaleBand()
      .domain(columns_chart)
      .rangeRound([margin.left, width])
      .padding(Number(chartParam.padding));

    const yScale = d3
      .scaleLinear()
      .domain([0, 100])
      .rangeRound([height - margin.bottom, margin.top]);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left} ${
          margin.top / 2
        })`
      )
      .attr("text-anchor", "middle")
      .text(themeParam.main_title)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font)
      .attr("fill", themeParam.main_title_color);

    svg
      .append("g")
      .attr("class", "y-title-container")
      .append("text")
      .attr("class", "y-title-text")
      .attr(
        "transform",
        `translate(${margin.left / 2 - 10}, ${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yaxisParam.y_title)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font)
      .attr("fill", yaxisParam.y_title_color);

    svg
      .append("g")
      .attr("class", "x-title-container")
      .append("text")
      .attr("class", "x-title-text")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left} ${
          height - margin.bottom + 50
        })`
      )
      .attr("text-anchor", "middle")
      .text(xaxisParam.x_title)
      .attr("font-size", xaxisParam.x_title_size)
      .attr("font-family", xaxisParam.x_title_font)
      .attr("fill", xaxisParam.x_title_color);

    const xLines_path = svg
      .append("g")
      .attr("class", "xaxis-container")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickSize(3));

    d3.select(".xaxis-container").select("path").attr("stroke", "#999999");
    d3.select(".xaxis-container").selectAll("line").attr("stroke-width", "0");

    const params_other = {
      xLines_path: xLines_path
    };

    this.setState({
      params_other: params_other
    });
    this.rotateMethods(params_other, xaxisParam.x_text_rotate);

    const yLines_path = svg
      .append("g")
      .attr("class", "yaxis-container")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(
        d3
          .axisLeft(yScale)
          .tickFormat(d => d)
          .tickSize(3)
      );
    yLines_path
      .selectAll("text")
      .attr("fill", yaxisParam.y_text_color)
      .attr("font-size", yaxisParam.y_text_size)
      .attr("font-family", yaxisParam.y_text_font);
    yLines_path.select("path").attr("stroke", "#999999");
    yLines_path.select("line").attr("stroke", "#999999");

    const YSpotArr = [],
      colorArr = [],
      react_g = svg.append("g");
    let react_g_other;

    for (let i = 0; i < columns_chart.length; i++) {
      let sum_backup = 0,
        sum = 0,
        sum2 = 0,
        index = i,
        sample = columns_chart[i];
      react_g_other = react_g
        .selectAll(".rect")
        .data(dataSource_chart[i])
        .enter()
        .append("rect")
        .attr("x", () => {
          return xScale(sample);
        })
        .attr("width", xScale.bandwidth())
        .attr("y", () => {
          return yScale(0);
        })
        .attr("fill", (d, index) => {
          if (i == 0) {
            colorArr.push(category_color[index].color);
          }
          return category_color[index].color;
        })
        .attr("class", (d, i) => {
          return `rect_${stripscript1(samples[i])}`;
        })
        .on("mouseover", (d, i) => {
          d3.select(".tool-tips")
            .style("visibility", "visible")
            .style("border-color", category_color[i].color)
            .select(".tips-title")
            .text(columns_chart[index]);
          d3.select(".color-circle").style(
            "background",
            category_color[i].color
          );
          d3.select(".tips-name").text(samples[i] + ":");
          d3.select(".tips-value").text(d.toFixed(2) + "%");
        })
        .on("mousemove", function () {
          const id = d3.select(this).attr("id");
          let left_num = id.split("@@")[0],
            top_num = id.split("@@")[1];
          d3.select(".tool-tips")
            .style("top", top_num + "px")
            .style(
              "left",
              `${Number(left_num) + xScale.bandwidth() + offsetX}px`
            );
        })
        .on("mouseout", () => {
          d3.select(".tool-tips").style("visibility", "hidden");
        });

      if (isTransition) {
        react_g_other
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(yScale(sum));
            return yScale(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return yScale(0) - yScale(d);
            } else {
              return yScale(sum2 - d) - yScale(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${xScale(sample)}@@${yScale(sum_backup)}`;
          });
      } else {
        react_g_other
          .transition()
          .duration(1000)
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(yScale(sum));
            return yScale(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return yScale(0) - yScale(d);
            } else {
              return yScale(sum2 - d) - yScale(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${xScale(sample)}@@${yScale(sum_backup)}`;
          });
      }
    }
    let params_obj = {
      YSpotArr: YSpotArr,
      samples: samples,
      colorArr: colorArr,
      columns_chart: columns_chart,
      x: xScale,
      y: yScale,
      svg: svg,
      eventsArrReverse: eventsArrReverse
    };

    this.setState({
      params_obj: params_obj
    });

    if (chartParam.addTrend) {
      this.addTrendline(params_obj, true, isTransition);
    } else {
      this.addTrendline(params_obj, false, isTransition);
    }

    svg.append("g").attr("class", "legend-container");
    this.legendMethods();
  };

  legendMethods = () => {
    const {
      width,
      samples,
      eventsArr,
      chartParam,
      groupDetail,
      legend_max_length,
      legendParam,
      category_color,
      margin
    } = this.state;

    const legend = d3.select(".legend-container");
    d3.select(".legend-container").selectAll("g").remove();

    d3.select(".legend-container").attr(
      "transform",
      `translate(${width + 10},${margin.top + 10})`
    );

    legend
      .append("g")
      .append("text")
      .attr("transform", `translate(0,-10)`)
      .text(legendParam.legend_title)
      .attr("class", "legend-title")
      .attr("fill", legendParam.legend_title_color)
      .attr("font-size", legendParam.legend_title_size)
      .attr("font-family", legendParam.legend_title_font);

    for (let i = 0; i < eventsArr.length; i++) {
      let legend_items = legend
        .append("g")
        .attr("class", "legend-items")
        .attr("id", eventsArr[i])
        .style("cursor", "pointer");
      let rect_details = legend_items
        .append("rect")
        .attr("width", 11)
        .attr("height", 11)
        .attr("fill", category_color[i].color);
      let text_details = legend_items
        .append("text")
        .text(eventsArr[i])
        .attr("class", "legend-text-details")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font)
        .attr("font-style", chartParam.latin_italics);

      if (groupDetail.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 11 * i + 4 * i;
          });

        text_details
          .attr("x", () => {
            return 15;
          })
          .attr("y", () => {
            return 11 * i + 4 * i + 10;
          });
      } else {
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (i <= item.all - 1) {
              rect_details
                .attr("x", () => {
                  return 0;
                })
                .attr("y", () => {
                  return 11 * i + 4 * i;
                });
              text_details
                .attr("x", () => {
                  return 15;
                })
                .attr("y", () => {
                  return 11 * i + 4 * i + 10;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length;
                })
                .attr("y", () => {
                  return (
                    11 * (i - groupDetail.arr[index - 1].all) +
                    4 * (i - groupDetail.arr[index - 1].all)
                  );
                });
              text_details
                .attr("x", () => {
                  return index * legend_max_length + 15;
                })
                .attr("y", () => {
                  return (
                    11 * (i - groupDetail.arr[index - 1].all) +
                    4 * (i - groupDetail.arr[index - 1].all) +
                    10
                  );
                });
            }
          }
        });
      }

      this.timeOut = setTimeout(() => {
        legend_items
          .on("mouseover", function () {
            const arr = [...samples],
              arr_backup = [...samples],
              id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            d3.select(this).select("text").attr("font-weight", "bold");
            for (let item of arr) {
              d3.selectAll(`.rect_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .style("opacity", 0.2);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function () {
            const arr = [...samples];
            d3.select(this).select("text").attr("font-weight", "normal");
            for (let item of arr) {
              d3.selectAll(`.rect_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${stripscript1(item)}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.3);
            }
          });
      }, 1000);
    }
  };

  group = (array, subGroupLength) => {
    let index = 0,
      newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  addTrendline = (params, isAdd, isTransition) => {
    if (isAdd) {
      const leftXArr = [],
        rightXArr = [],
        newYSpotArr = this.group(params.YSpotArr, params.samples.length),
        newYSpotArrBackUp = this.group(params.YSpotArr, params.samples.length),
        newColorArr = [...params.colorArr].reverse(),
        trendLine_g = params.svg
          .append("g")
          .attr("class", "trend-line-container");

      for (let item of params.columns_chart) {
        leftXArr.push(params.x(item) + params.x.bandwidth());
        rightXArr.push(params.x(item));
      }
      leftXArr.pop();
      rightXArr.shift();
      newYSpotArrBackUp.pop();
      newYSpotArrBackUp.shift();

      newYSpotArrBackUp.forEach(item => {
        item.forEach(items => {
          item.push(items);
        });
      });

      const backupArr_beforeflat = [];
      newYSpotArrBackUp.forEach(item => {
        backupArr_beforeflat.push(...item);
      });
      const newYSpotOtherArr = this.group(
          backupArr_beforeflat,
          params.samples.length
        ),
        group_obj = {};

      newYSpotOtherArr.unshift(newYSpotArr[0]);
      newYSpotOtherArr.push(newYSpotArr[newYSpotArr.length - 1]);

      leftXArr.forEach((item, index) => {
        let group_detail = `group${index + 1}`;
        let backup1 = [...newYSpotOtherArr[index * 2]].reverse();
        let backup2 = [...newYSpotOtherArr[index * 2 + 1]].reverse();
        let y3_detail = [...backup2];
        let y4_detail = [...backup1];

        group_obj[group_detail] = {};
        group_obj[group_detail]["x1"] = item;
        group_obj[group_detail]["y1"] = backup1;
        group_obj[group_detail]["x2"] = rightXArr[index];
        group_obj[group_detail]["y2"] = backup2;
        group_obj[group_detail]["x3"] = rightXArr[index];
        group_obj[group_detail]["y3"] = y3_detail;
        group_obj[group_detail]["x4"] = item;
        group_obj[group_detail]["y4"] = y4_detail;
      });

      leftXArr.forEach((item, index) => {
        let group_detail = group_obj[`group${index + 1}`];
        group_detail["y3"].shift();
        group_detail["y4"].shift();
        group_detail["y3"].push(params.y(0));
        group_detail["y4"].push(params.y(0));
      });

      leftXArr.forEach((item, index) => {
        let group_detail = group_obj[`group${index + 1}`];
        let y1_arr = group_detail["y1"],
          y2_arr = group_detail["y2"],
          y3_arr = group_detail["y3"],
          y4_arr = group_detail["y4"],
          x1 = group_detail["x1"],
          x2 = group_detail["x2"],
          x3 = group_detail["x3"],
          x4 = group_detail["x4"];
        y1_arr.forEach((items, i) => {
          let y1 = items,
            y2 = y2_arr[i],
            y3 = y3_arr[i],
            y4 = y4_arr[i];
          let trendLine_g_other = trendLine_g.append("path");
          if (isTransition) {
            trendLine_g_other
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr("class", `path_${stripscript1(params.eventsArrReverse[i])}`)
              .attr("fill-opacity", 0.3);
          } else {
            trendLine_g_other
              .transition()
              .duration(1000)
              .delay(300)
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr("class", `path_${stripscript1(params.eventsArrReverse[i])}`)
              .attr("fill-opacity", 0.3);
          }
        });
      });
    } else {
      d3.select(".trend-line-container").remove();
    }
  };

  rotateMethods = (params, rotate) => {
    const { xaxisParam } = this.state;
    const { xLines_path } = params;
    xLines_path
      .selectAll("text")
      .attr("fill", xaxisParam.x_text_color)
      .attr("font-size", xaxisParam.x_text_size)
      .attr("font-family", xaxisParam.x_text_font);
    if (rotate == "45" || rotate == "30") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} 2 2)`);
    } else if (rotate == "0") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "middle")
        .attr("transform", `rotate(${rotate} 0 0)`);
    } else {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} 3 7)`);
    }
  };

  downloadButton = value => {
    const { width, height, margin } = this.state;
    const svg = document.querySelector("#InteStripBarplot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互彩带柱状图",
      type: value,
      size: [width + margin.right, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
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
      dataSource,
      submitState,
      submitTxt,
      downloadUrl,
      isFontweight,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      modalVisible,
      category_color,
      resetColor,
      colorCycle,
      colorOrigin,
      chartOpen,
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState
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
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/strip_local/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = columnsData(res.data);
                      const dataSource_chart = dataConversion(
                        res.data.plot_data.dataSource
                      );
                      this.setState(
                        {
                          submitState: 0,
                          dataSource: data.data,
                          uploadState: true,
                          columns: data.columns,
                          plot_file_path: res.data.local_filepath,
                          isFontweight: true,
                          error: "文件上传成功",
                          dataSource_chart: dataSource_chart,
                          columns_chart: res.data.plot_data.samples,
                          samples: res.data.plot_data.columns,
                          eventsArr: res.data.plot_data.columns
                        },
                        () => {
                          this.timeOut = setTimeout(() => {
                            this.setState({
                              error: "",
                              uploadState: false
                            });
                          }, 2000);
                        }
                      );
                    } else {
                      this.setState({
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };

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
            colorCycle: colorCycle,
            colorOrigin: colorOrigin,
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
              title="交互彩带柱状图"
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
                <div className="bar-container">
                  <div className="tool-tips">
                    <div>
                      <div className="tips-title"></div>
                      <div className="tips-detail">
                        <span className="color-circle"></span>
                        <span className="tips-name"></span>
                        <span className="tips-value"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <UploadfileComponent
              tab={tab}
              downloadUrl={downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isElse={true}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <CommonSet
                  {...{
                    commonState: graphState,
                    diagramFn: () => {
                      this.diagramFn("graphState");
                    },
                    chartOpen: chartOpen,
                    name: "图表设置"
                  }}
                />
                <ItemListContainer tips={graphState}>
                  <ChartColorSelect
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "color_name",
                      formValueChange: this.formValueChange,
                      modalContent: this.modalContent,
                      isModal: true,
                      element_name: "分组颜色",
                      selectList: coloArr
                    }}
                  />
                  <ChartCheckComponent
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "addTrend",
                      formValueChange: this.formValueChange,
                      check_name: "添加趋势线",
                      element_name: "图表样式"
                    }}
                  />
                  <ChartRadioComponent
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "latin_italics",
                      formValueChange: this.formValueChange,
                      radioArr: [],
                      element_name: "物种名斜体",
                      radioArr: [
                        { name: "是", value: "italic" },
                        { name: "否", value: "normal" }
                      ]
                    }}
                  />
                  <ChartSelectPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "padding",
                      element_name: "条形间距",
                      selectArr: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
                      formValueChange: this.formValueChange
                    }}
                  />
                </ItemListContainer>

                <CommonSet
                  {...{
                    commonState: themeState,
                    diagramFn: () => {
                      this.diagramFn("themeState");
                    },
                    chartOpen: chartOpen,
                    name: "主标题设置"
                  }}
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

                <CommonSet
                  {...{
                    commonState: xaxisState,
                    diagramFn: () => {
                      this.diagramFn("xaxisState");
                    },
                    chartOpen: chartOpen,
                    name: "X轴设置"
                  }}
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
                      formValueChange: this.formValueChange,
                      classType: "xaxis-text-color",
                      color_key: "x_text_color",
                      isTag: true
                    }}
                  />

                  <ChartSelectPlot
                    {...{
                      param: xaxisParam,
                      param_name: "xaxisParam",
                      name: "x_text_rotate",
                      element_name: "角度",
                      selectArr: [0, 45, 90],
                      formValueChange: this.formValueChange,
                      style: { paddingTop: 0 }
                    }}
                  />
                </ItemListContainer>

                <CommonSet
                  {...{
                    commonState: yaxisState,
                    diagramFn: () => {
                      this.diagramFn("yaxisState");
                    },
                    chartOpen: chartOpen,
                    name: "Y轴设置"
                  }}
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
                      formValueChange: this.formValueChange,
                      classType: "yaxis-text-color",
                      color_key: "y_text_color",
                      isTag: true
                    }}
                  />
                </ItemListContainer>

                <CommonSet
                  {...{
                    commonState: legendState,
                    diagramFn: () => {
                      this.diagramFn("legendState");
                    },
                    chartOpen: chartOpen,
                    name: "图例设置"
                  }}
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
                      classType: "legend-color",
                      color_key: "legend_title_color"
                    }}
                  />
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
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default InteStripBarplot;
