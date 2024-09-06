import React, { Component } from "react";
import * as d3 from "d3";
import { message } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  TagStyleComponent,
  TextStyleComponent,
  heatMapcoloArr,
  heatMapColor,
  ChartColorSelect,
  ChartSliderInputPlot,
  downloadArr,
  getTokenFn
} from "../common/analysisCommon/FormComponent";
import { getUrlParam } from "../../utils/commonMethod";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

class GOEnrichFactor extends Component {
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
      chartParam: {
        color_name: "first_color",
        width_coe: 8,
        height_coe: 0.8
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "Rich factor",
        x_title_font: "Arial",
        x_title_size: 16,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "term",
        y_title_font: "Arial",
        y_title_size: 16,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "Pvalue",
        legend_title_font: "Arial",
        legend_title_size: 14,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      container_width: 500,
      middleRect: 220,
      width: 0,
      height: 0,
      margin: {
        top: 60,
        left: 80,
        bottom: 50,
        right: 100
      },
      y_max_length: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("GOEnrichFactor")) {
      this.setState(
        {
          ...getItem("GOEnrichFactor")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      let project_id = getUrlParam("project_id");
      if (project_id) {
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = (project_id) => {
    let { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchGet(`${cloudApi.GOEnrichFactor}/${project_id}`).then((res) => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        let data = dataReorganization(data_file.show_data);
        const term = plot_data.term;
        const y_max_length = d3.max(term, (item) => {
          return item.length;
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
            chartOpen: true,
            plot_data: plot_data,
            y_max_length: y_max_length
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

  resizeChange = (name) => {
    const {
      category_color,
      chartParam,
      old_obj,
      y_max_length,
      middleRect,
      margin
    } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let backup_data = [...heatMapColor[chartParam.color_name]];
          const category_color_arr = getCategoryMethod({}, backup_data, true);
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            backup_data,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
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
        console.log(this.state.yaxisParam.y_text_size);
        // margin.left = y_max_length * chartParam.width_coe;
        margin.left =
          y_max_length > 60 ? y_max_length + 600 : y_max_length + 200;

        this.setState(
          {
            container_width: clientWidth * 0.95,
            height: clientHeight * chartParam.height_coe,
            width:
              y_max_length * chartParam.width_coe + middleRect + margin.right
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
    removeItem("GOEnrichFactor");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.GOEnrichFactor).then((res) => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const plot_data = res.data.json.plot_data;
        const term = plot_data.term;
        const y_max_length = d3.max(term, (item) => {
          return item.length;
        });
        this.setState(
          {
            plot_file_path: data.data_path,
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            plot_data: plot_data,
            y_max_length: y_max_length
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      }
    });
  };

  tabFn = (index) => {
    this.setState({
      tab: index
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    this.updateMethod(param, name);
    this.updateFn();
  };

  updateMethod = (type) => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (type == "themeParam") {
      d3.select(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      d3.select(".xAxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);

      d3.select(".xAxis-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type == "yaxisParam") {
      d3.select(".yAxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);

      d3.select(".yAxis-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else if (type == "legendParam") {
      d3.selectAll(".legend-text")
        .attr("fill", legendParam.legend_text_color)
        .attr("font-size", legendParam.legend_text_size)
        .attr("font-family", legendParam.legend_text_font);
      d3.select(".legend-title")
        .text(legendParam.legend_title)
        .attr("fill", legendParam.legend_title_color)
        .attr("font-family", legendParam.legend_title_font)
        .attr("font-size", legendParam.legend_title_size);
    } else {
      this.resizeChange("color_name");
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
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
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.updateMethod(param_name);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = (submit) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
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
      legendParam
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
    handleFetchPostJson(cloudApi.GOEnrichFactor, this.paramsFn(true)).then(
      (res) => {
        if (res.data.code === 2000) {
          const plot_data = res.data.plot_data.plot_data;
          const term = plot_data.term;
          const y_max_length = d3.max(term, (item) => {
            return item.length;
          });
          this.setState(
            {
              submitState: 1,
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              plot_data: plot_data,
              y_max_length: y_max_length
            },
            () => {
              this.saveArg();
              this.resizeChange();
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
    handleFetchPut(cloudApi.GOEnrichFactor, this.paramsFn(false)).then(
      (res) => {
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
      }
    );
  });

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
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj,
      y_max_length: stateValue.y_max_length
    };
    setItem("GOEnrichFactor", plotparams);
  };

  math_method = (value) => {
    let p = Math.floor(Math.log(value) / Math.LN10);
    let n = value * Math.pow(10, -p);
    return n + "e" + p;
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      width,
      height,
      margin,
      plot_data,
      middleRect,
      category_color
    } = this.state;

    const term = plot_data.term,
      Pvalue = plot_data.Pvalue,
      number = plot_data.number,
      rich = plot_data.rich;
    const x_max = d3.max(rich, (item) => {
      return item;
    });

    const colors = [];
    category_color.forEach((item) => {
      colors.push(item.color);
    });

    //基准大小为4
    const point_size = 8;
    // const data_tip = [0, 0.5, 1];
    let max_value = d3.max(Pvalue, (d) => {
        return d;
      }),
      median_value =
        d3.max(Pvalue, (d) => {
          return d;
        }) / 2;
    const data_tip = [
      0,
      median_value < 0.009
        ? this.math_method(median_value)
        : Number(median_value).toFixed(3),
      max_value < 0.009
        ? this.math_method(max_value)
        : Number(max_value).toFixed(3)
    ];
    const colorScale = d3.scaleLinear().domain(data_tip).range(colors);
    const point_data = [];
    let max = d3.max(number, (d) => {
      return d;
    });
    let number_tip =
      max >= 3
        ? [
            (max * (1 / 3)).toFixed(0),
            (max * (2 / 3)).toFixed(0),
            max.toFixed(0)
          ]
        : [0, 1, 2];
    d3.selectAll(".GOEnrichFactor").select("svg").remove();
    const svg = d3
      .select(".GOEnrichFactor")
      .append("svg")
      .attr("id", "GOEnrichFactor")
      .attr("width", width)
      .attr("height", height);

    let xScale = d3
        .scaleLinear()
        // .range([margin.left, margin.left + middleRect])
        .range([margin.left, width - margin.right])
        .domain([0 - x_max * 0.1, x_max + x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(term)
        .rangeRound([margin.top, height - margin.bottom]);

    term.forEach((item, index) => {
      let obj = {};
      obj.y = yScale(item);
      obj.x = xScale(rich[index]);
      obj.color = colorScale(Pvalue[index]);
      obj.number = (number[index] * point_size) / number_tip[2];
      obj.number_value = number[index];
      obj.term = item;
      obj.Pvalue = Pvalue[index];
      point_data.push(obj);
    });

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(height - margin.top - margin.bottom));

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(width - margin.left - margin.right));

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call((g) => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_title_font);
      });
    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call((g) => {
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
        `translate(${(width - margin.right) / 2 + margin.left / 2},${
          height - margin.bottom / 2 + 20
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
        `translate(20,${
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
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(point_data)
      .enter()
      .append("circle")
      .attr("cx", (d) => {
        return d.x;
      })
      .attr("cy", (d) => {
        return d.y + yScale.bandwidth() / 2;
      })
      .attr("r", 0)
      .attr("fill", (d) => {
        return d.color;
      })
      .attr("cursor", "pointer")
      .on("mousemove", function (e) {
        let x_offset = d3.mouse(this)[0];
        let y_offset = d3.mouse(this)[1];
        d3.select(".tool-tips-container")
          .style("display", "block")
          .style("left", x_offset + 20 + "px")
          .style("top", y_offset + "px");
        d3.select(".name").text(e.term);
        d3.select(".category-name").text(`Number: ${e.number_value}`);
        d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
      })
      .on("mouseout", () => {
        d3.select(".tool-tips-container").style("display", "none");
      })
      .transition()
      .duration(1000)
      .attr("r", (d) => {
        return d.number;
      });

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${width - margin.right + 30},${margin.top + 20})`
      );

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .attr("x", 0)
      .attr("y", 0)
      .attr("class", "legend-title")
      .text(legendParam.legend_title)
      .attr("fill", legendParam.legend_title_color)
      .attr("font-family", legendParam.legend_title_font)
      .attr("font-size", legendParam.legend_title_size);

    const defs = legend_container.append("defs");

    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "linearColor")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    linearGradient
      .append("stop")
      .attr("offset", "0%")
      .style("stop-color", colors[2]);

    linearGradient
      .append("stop")
      .attr("offset", "50%")
      .style("stop-color", colors[1]);

    linearGradient
      .append("stop")
      .attr("offset", "100%")
      .style("stop-color", colors[0]);

    legend_container
      .append("rect")
      .attr("x", 0)
      .attr("y", 10)
      .attr("width", 10)
      .attr("height", 100)
      .style("fill", "url(#" + linearGradient.attr("id") + ")");

    let data_tip1 = [];
    data_tip.forEach((item, index) => {
      if (item.toString().indexOf("e") !== -1) {
        data_tip1[index] =
          Number(item.toString().split("e")[0]).toFixed(0) +
          "e" +
          item.toString().split("e")[1];
      } else {
        data_tip1[index] = item;
      }
    });

    legend_container
      .append("g")
      .selectAll(".ledend-text")
      .data(data_tip1)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text((d) => {
        return d;
      })
      .attr("x", 15)
      .attr("y", (d, i) => {
        if (i === 0) {
          return 110;
        } else if (i === 1) {
          return 65;
        } else {
          return 20;
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", legendParam.legend_text_color)
      .attr("font-size", legendParam.legend_text_size)
      .attr("font-family", legendParam.legend_text_font);

    const number_container = legend_container
      .append("g")
      .attr("class", "number-container")
      .attr("transform", `translate(0,200)`);

    number_container
      .append("g")
      .attr("class", "legend-title-number-container")
      .append("text")
      .attr("x", 0)
      .attr("y", -13)
      .attr("class", "legend-title-number")
      .text("Number")
      .attr("fill", "#000000")
      .attr("font-size", "14px")
      .attr("font-family", "Arial");
    number_container
      .selectAll(".circle-legend-details")
      .data(number_tip)
      .enter()
      .append("circle")
      .attr("cx", () => {
        return 5;
      })
      .attr("cy", (d, i) => {
        if (i == 0) {
          return 0;
        } else if (i == 1) {
          return point_size / 2 + 10 + point_size * (2 / 3);
        } else {
          return (
            point_size / 2 + 10 + point_size * (2 / 3) * 2 + point_size + 10
          );
        }
      })
      .attr("r", (d, i) => {
        if (i == 0) {
          return point_size / 2;
        } else if (i == 1) {
          return point_size * (2 / 3);
        } else {
          return point_size;
        }
      })
      .attr("fill", "#000000");

    legend_container
      .append("g")
      .attr("class", "number-container")
      .attr("transform", `translate(18,205)`)
      .selectAll(".circle-legend-details")
      .data(number_tip)
      .enter()
      .append("text")
      .text((d, i) => {
        if (i == 0) {
          return number_tip[0];
        } else if (i == 1) {
          return number_tip[1];
        } else {
          return number_tip[2];
        }
      })
      .attr("x", (d) => {
        return 0;
      })
      .attr("y", (d, i) => {
        if (i == 0) {
          return 0;
        } else if (i == 1) {
          return point_size / 2 + 10 + point_size * (2 / 3);
        } else {
          return (
            point_size / 2 + 10 + point_size * (2 / 3) * 2 + point_size + 10
          );
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-size", "12px")
      .attr("font-family", "Arial");
  };

  downloadButton = (value) => {
    const { height, width } = this.state;
    const svg = document.querySelector("#GOEnrichFactor");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "GO富集分析因子图",
      type: value,
      size: [width, height]
    }).then((res) => {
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

  modalContent = (value) => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = (old_obj) => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  collapseChange = (value) => {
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
      chartOpen,
      old_obj,
      category_color,
      modalVisible,
      resetColor,
      container_width,
      activeKey
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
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

            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="chart-conteiner">
                <div
                  className="GOEnrichFactor"
                  style={{ width: container_width }}
                ></div>
                <div
                  className="tool-tips-container"
                  style={{ width: "250px", borderColor: "#000000" }}
                >
                  <div className="name"></div>
                  <div className="category-name"></div>
                  <div className="value"></div>
                </div>
              </div>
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
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name",
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContent,
                        isModal: true,
                        selectList: heatMapcoloArr
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "height_coe",
                        element_name: "高度系数",
                        formValueChange: this.formValueChange,
                        min: 0.1,
                        max: 2,
                        step: 0.1
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "width_coe",
                        element_name: "宽度系数",
                        formValueChange: this.formValueChange,
                        min: 10,
                        max: 25,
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
                        color_key: "x_text_color"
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
                        color_key: "y_text_color"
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
                        formValueChange: this.formValueChange,
                        classType: "legend-text-color",
                        color_key: "legend_text_color"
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

export default GOEnrichFactor;
