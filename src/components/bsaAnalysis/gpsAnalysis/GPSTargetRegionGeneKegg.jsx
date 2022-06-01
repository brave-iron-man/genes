import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import * as d3 from "d3";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { gpsTargetRegionGeneKegg_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import {
  SelectBsaComponent,
  InputBsaComponent,
  ButtonBsa,
  getRecordList,
  SelectIconArrComponent,
  CheckboxChartComponent,
  SliderChartComponent,
  longChapter
} from "../../common/bsaComponent/BsaAnalysisComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  IconFoldComponent,
  coloArr,
  valueArr,
  SelectIconColumnComponent,
  heatMapColor,
  SelectComponent,
  RadioComponent,
  SelectIconComponent
} from "../../common/analysisCommon/FormComponent";
import {
  getOldMethod,
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import api from "../../../fetch/bsaAnalysisApi";
import store from "../../../redux/config/Store";
import $ from "jquery";
import "../../../style/goEnrichmentPlot";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-g_histogram",
    iconActive: "icon-histogram",
    name: "垂直柱状图"
  },
  {
    icon: "icon-g_cluster",
    iconActive: "icon-cluster",
    name: "水平柱状图"
  }
];

class GPSTargetRegionGeneKegg extends Component {
  constructor(props) {
    super(props);
    this.state = {
      rnumber: "origin",
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      in_operation: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      xls_url: "",
      set_param: {
        base_record: "origin",
        topN: "",
        padjustMethod: ""
      },
      record_list: ["origin"],
      bar_width: 0,
      bar_height: 0,
      bar_margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      },

      margin: {
        top: 40,
        right: 130,
        bottom: 50,
        left: 80
      },
      width: 0,
      widthSecond: 0,
      middleRect: 180,
      height: 0,

      Pathway: [],
      second_x_max: 0,
      second_x_min: 0,
      second_y_max_length: 0,
      adjustPvalue: [],
      number: [],
      rich: [],

      chart_type: "bar",
      chartSet: {
        color_name: "first_color",
        number: false,
        type: "h",
        coefficient: 7,
        coefficient2: 0.75,
        bar_padding: 0.2
      },
      themeSet: {
        main_title: "目标区域基因的KEGG富集结果图",
        main_title_font: "SimSun",
        main_title_size: 16,
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Pathway",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "-log10(P value)",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      chartSetSecond: {
        color_name: "first_color",
        isPvalue: "Pvalue"
      },
      themeSetSecond: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xAxisSetSecond: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_rotate: "-60",
        x_text_color: "#000000"
      },
      yAxisSetSecond: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSetSecond: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: 15,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      isFold: false,
      category_color: [],
      modalVisible: false,
      old_obj: {},
      plot_data: {},
      second_y_max_length: 0,
      selected: [false, true],
      selectedValue: ["v", "h"],
      dataVerification: { test1: true },
      reSetTask: false,
      reRecord: false,
      isError: false
    };
  }

  componentDidMount() {
    const { project_id, rnumber } = this.state;
    let state = this.props.location.state;
    window.addEventListener("resize", this.resizeChange);
    getRecordList(project_id, record_list => {
      this.setState({
        record_list: record_list
      });
    });
    if (state == undefined) {
      this.getData(rnumber);
    } else {
      this.setState({
        rnumber: state.record_id,
        activeKey: "2"
      });
      this.getData(state.record_id);
    }
  }

  monitoringCallback = (value, type) => {
    if (type == "del") {
      this.setState(
        {
          reRecord: true
        },
        () => {
          this.setState({
            reRecord: false
          });
        }
      );
      if (value == this.state.rnumber) {
        this.getData("origin");
      }
    } else {
      this.setState({
        rnumber: value
      });
      this.getData(value);
    }
  };

  resizeChange = name => {
    const resize_node = document.getElementById(
      "left-process-content-targetRegion"
    );
    const {
      category_color,
      chartSet,
      old_obj,
      plot_data,
      second_y_max_length,
      chart_type,
      middleRect,
      bar_margin
    } = this.state;
    const maxLength = d3.max(plot_data.Pathway, d => {
      return d.length;
    });
    const maxCategoryLength = d3.max(plot_data.category, d => {
      return d.length;
    });
    const maxlogPvalue = d3.max(plot_data.logPvalue, d => {
      return d;
    });

    let category_color1 = [];
    if (category_color.length == 0 || name == "color_name") {
      let new_color_arr = [...valueArr[chartSet.color_name]].splice(
        0,
        [...new Set([...plot_data.category])].length
      );
      let new_category = [...new Set([...plot_data.category])];
      new_color_arr.forEach((item, index) => {
        let obj = {};
        obj.color = item;
        obj.name = new_category[index];
        obj.selected = index == 0 ? true : false;
        category_color1.push(obj);
      });

      let color_arr = valueArr[chartSet.color_name];
      const old_data = getOldMethod(
        category_color1,
        old_obj,
        color_arr,
        chartSet.color_name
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

    const maxWidth = maxLength * chartSet.coefficient;
    const maxCategoryWidth = maxCategoryLength * 7;
    let rectWidth = 350,
      rectHeight = 350;

    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.margin.left = second_y_max_length * 7;
        this.setState(
          {
            width: clientWidth * 0.9,
            widthSecond:
              second_y_max_length * 7 + middleRect + this.state.margin.right,
            height: clientHeight * 0.75
          },
          () => {
            if (chart_type === "bar") {
              if (chartSet.type === "h") {
                bar_margin.left = maxWidth;
                bar_margin.right = maxCategoryWidth + 100;
                bar_margin.top = 50;
                bar_margin.bottom = 70;
                this.setState(
                  {
                    bar_width: bar_margin.left + rectWidth + bar_margin.right,
                    bar_height: clientHeight * chartSet.coefficient2,
                    rectWidth: rectWidth,
                    maxlogPvalue: maxlogPvalue
                  },
                  () => {
                    this.createBar();
                  }
                );
              } else {
                bar_margin.left = 70;
                bar_margin.right = maxCategoryWidth + 100;
                bar_margin.top = 50;
                bar_margin.bottom = maxWidth;
                this.setState(
                  {
                    bar_width: clientWidth * chartSet.coefficient2,
                    bar_height: bar_margin.top + rectHeight + bar_margin.bottom,
                    rectHeight: rectHeight,
                    maxlogPvalue: maxlogPvalue
                  },
                  () => {
                    this.createBar();
                  }
                );
              }
            } else {
              this.createFactor();
            }
          }
        );
      }
    }
  };

  dataMethod = plot_data => {
    const Pvalue = plot_data.Pvalue,
      logPvalue = plot_data.logPvalue,
      Pathway = plot_data.Pathway,
      category = [...plot_data.category],
      category1 = [...new Set(category)];
    let series = [];
    let obj_other = {};
    category1.forEach(item => {
      obj_other[item] = [];
      category.forEach((data, index) => {
        if (item === data) {
          let obj = {};
          obj.category_tips = data;
          obj.Pvalue = Pvalue[index];
          obj.logPvalue = logPvalue[index];
          obj.Pathway = Pathway[index];
          obj_other[item].push(obj);
        }
      });
    });

    for (let key in obj_other) {
      obj_other[key].forEach(item => {
        series.push(item);
      });
    }
    let Pathway_new = [];
    series.forEach(item => {
      Pathway_new.push(item.Pathway);
    });
    return { series: series, Pathway: Pathway_new, category: category1 };
  };

  createBar = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plot_data,
      bar_height,
      bar_width,
      bar_margin,
      rectWidth,
      rectHeight,
      maxlogPvalue,
      category_color,
      isError
    } = this.state;
    if (isError) {
      return;
    }

    let data = this.dataMethod(plot_data);
    d3.selectAll(".charts-bar").select("svg").remove();
    const svg = d3
      .select(".charts-bar")
      .append("svg")
      .attr("id", "charts-bar")
      .attr("width", bar_width)
      .attr("height", bar_height);

    const legend_container = svg
      .append("g")
      .attr(
        "transform",
        `translate(${bar_width - bar_margin.right + 40},${bar_margin.top})`
      )
      .attr("class", "legend-container");

    legend_container
      .selectAll(".legend-rect-detail")
      .data(data.category)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, index) => {
        return 25 * index + 10;
      })
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", (d, index) => {
        return category_color[index].color;
      });

    legend_container
      .selectAll(".legend-text-detail")
      .data(data.category)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, index) => {
        return 25 * index + 22;
      });

    if (chartSet.type == "h") {
      const xScale = d3
        .scaleBand()
        .domain(data.Pathway)
        .rangeRound([bar_margin.top, bar_height - bar_margin.bottom])
        .padding(Number(chartSet.bar_padding));

      let yMax =
        d3.ticks(0, maxlogPvalue, 10)[
          d3.ticks(0, maxlogPvalue, 10).length - 1
        ] + d3.tickStep(0, maxlogPvalue, 10);

      const yScale = d3
        .scaleLinear()
        .range([bar_margin.left, bar_margin.left + rectWidth])
        .domain([0, yMax]);

      const yAxis = d3.axisBottom(yScale);
      const xAxis = d3.axisLeft(xScale);

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},0)`)
        .attr("class", "bar-xAxis-container")
        .call(xAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-xAxis-text")
            .attr("fill", xAxisSet.x_text_color)
            .attr("font-size", xAxisSet.x_text_size)
            .attr("font-family", xAxisSet.x_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(0,${bar_height - bar_margin.bottom})`)
        .attr("class", "bar-yAxis-container")
        .call(yAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-yAxis-text")
            .attr("fill", yAxisSet.y_text_color)
            .attr("font-size", yAxisSet.y_text_size)
            .attr("font-family", yAxisSet.y_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-text-container")
        .selectAll(".bar-text-details")
        .data(data.series)
        .enter()
        .append("text")
        .text(d => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", d => {
          return yScale(d.logPvalue) - yScale(0) + 20;
        })
        .attr("y", d => {
          return xScale(d.Pathway) + xScale.bandwidth() / 2 + 5;
        })
        .attr("display", chartSet.number ? "block" : "none")
        .attr("font-size", 12);

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-container")
        .selectAll(".bar-detail")
        .data(data.series)
        .enter()
        .append("rect")
        .attr("x", 0)
        .attr("y", d => {
          return xScale(d.Pathway);
        })
        .attr("height", xScale.bandwidth())
        .attr("cursor", "pointer")
        .on("mousemove", function (e) {
          let x_offset = d3.mouse(this)[0];
          let y_offset = d3.mouse(this)[1];
          d3.select(".tool-tips-container")
            .style("display", "block")
            .style("left", x_offset + bar_margin.left + 20 + "px")
            .style("top", y_offset + "px")
            .style("border-color", d3.select(this).attr("fill"));
          d3.select(".name").text(e.Pathway);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", d => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .transition()
        .duration(1000)
        .attr("width", d => {
          return yScale(d.logPvalue) - yScale(0);
        });

      svg
        .append("g")
        .attr(
          "transform",
          `translate(${bar_margin.left + rectWidth / 2},${bar_margin.top / 2})`
        )
        .attr("class", "bar-main-title-container")
        .append("text")
        .text(themeSet.main_title)
        .attr("text-anchor", "middle")
        .attr("font-size", themeSet.main_title_size)
        .attr("font-family", themeSet.main_title_font)
        .attr("color", themeSet.main_title_color)
        .attr("font-weight", 600);
      svg
        .append("g")
        .attr("class", "bar-xAxis-title-container")
        .attr(
          "transform",
          `translate(${20},${
            bar_margin.top +
            (bar_height - bar_margin.top - bar_margin.bottom) / 2
          }) rotate(-90)`
        )
        .append("text")
        .text(xAxisSet.x_title)
        .attr("class", "bar-xAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", xAxisSet.x_title_color)
        .attr("font-size", xAxisSet.x_title_size)
        .attr("font-family", xAxisSet.x_title_font);

      svg
        .append("g")
        .attr("class", "bar-yAxis-title-container")
        .attr(
          "transform",
          `translate(${bar_margin.left + rectWidth / 2},${
            bar_height - bar_margin.bottom + 40
          })`
        )
        .append("text")
        .text(yAxisSet.y_title)
        .attr("class", "bar-yAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", yAxisSet.y_title_color)
        .attr("font-size", yAxisSet.y_title_size)
        .attr("font-family", yAxisSet.y_title_font);
    } else {
      const xScale = d3
        .scaleBand()
        .domain(data.Pathway)
        .rangeRound([bar_margin.left, bar_width - bar_margin.right])
        .padding(Number(chartSet.bar_padding));

      let yMax =
        d3.ticks(0, maxlogPvalue, 10)[
          d3.ticks(0, maxlogPvalue, 10).length - 1
        ] + d3.tickStep(0, maxlogPvalue, 10);

      const yScale = d3
        .scaleLinear()
        .range([bar_margin.top + rectHeight, bar_margin.top])
        .domain([0, yMax]);

      const yAxis = d3.axisLeft(yScale);
      const xAxis = d3.axisBottom(xScale);

      svg
        .append("g")
        .attr("transform", `translate(${0},${bar_margin.top + rectHeight})`)
        .attr("class", "bar-xAxis-container")
        .call(xAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-xAxis-text")
            .attr("transform", `rotate(90 1 13)`)
            .attr("text-anchor", "start")
            .attr("fill", xAxisSet.x_text_color)
            .attr("font-size", xAxisSet.x_text_size)
            .attr("font-family", xAxisSet.x_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-yAxis-container")
        .call(yAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-yAxis-text")
            .attr("fill", yAxisSet.y_text_color)
            .attr("font-size", yAxisSet.y_text_size)
            .attr("font-family", yAxisSet.y_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${0},${0})`)
        .attr("class", "bar-text-container")
        .selectAll(".bar-text-details")
        .data(data.series)
        .enter()
        .append("text")
        .text(d => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", d => {
          return xScale(d.Pathway) + xScale.bandwidth() / 2;
        })
        .attr("y", d => {
          return (
            bar_margin.top + rectHeight - (-yScale(d.logPvalue) + yScale(0)) - 5
          );
        })
        .attr("display", chartSet.number ? "block" : "none")
        .attr("font-size", 12);

      svg
        .append("g")
        .attr("transform", `translate(${0},${0})`)
        .attr("class", "bar-container")
        .selectAll(".bar-detail")
        .data(data.series)
        .enter()
        .append("rect")
        .attr("x", d => {
          return xScale(d.Pathway);
        })

        .attr("width", xScale.bandwidth())
        .on("mousemove", function (e) {
          let x_offset = d3.mouse(this)[0];
          let y_offset = d3.mouse(this)[1];
          d3.select(".tool-tips-container")
            .style("display", "block")
            .style("left", x_offset + 20 + "px")
            .style("top", y_offset + "px")
            .style("border-color", d3.select(this).attr("fill"));
          d3.select(".name").text(e.Pathway);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", d => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .attr("y", yScale(0))
        .transition()
        .duration(1000)
        .attr("y", d => {
          return (
            bar_margin.top + rectHeight - (-yScale(d.logPvalue) + yScale(0))
          );
        })
        .attr("height", d => {
          return -yScale(d.logPvalue) + yScale(0);
        });

      svg
        .append("g")
        .attr(
          "transform",
          `translate(${
            (bar_width - bar_margin.left - bar_margin.right) / 2 +
            bar_margin.left
          },${bar_margin.top / 2})`
        )
        .attr("class", "bar-main-title-container")
        .append("text")
        .text(themeSet.main_title)
        .attr("text-anchor", "middle")
        .attr("font-size", themeSet.main_title_size)
        .attr("font-family", themeSet.main_title_font)
        .attr("color", themeSet.main_title_color);

      svg
        .append("g")
        .attr("class", "bar-xAxis-title-container")
        .attr(
          "transform",
          `translate(${
            (bar_width - bar_margin.left - bar_margin.right) / 2 +
            bar_margin.left
          },${bar_margin.top + rectHeight + bar_margin.bottom - 40})`
        )
        .append("text")
        .text(xAxisSet.x_title)
        .attr("class", "bar-xAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", xAxisSet.x_title_color)
        .attr("font-size", xAxisSet.x_title_size)
        .attr("font-family", xAxisSet.x_title_font);

      svg
        .append("g")
        .attr("class", "bar-yAxis-title-container")
        .attr(
          "transform",
          `translate(20,${bar_margin.top + rectHeight / 2}) rotate(-90)`
        )
        .append("text")
        .text(yAxisSet.y_title)
        .attr("class", "bar-yAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", yAxisSet.y_title_color)
        .attr("font-size", yAxisSet.y_title_size)
        .attr("font-family", yAxisSet.y_title_font);
    }
  };

  createFactor = () => {
    const {
      chartSetSecond,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      legendSetSecond,
      widthSecond,
      height,
      margin,
      Pathway,
      adjustPvalue,
      Pvalue,
      second_x_max,
      number,
      rich,
      middleRect,
      isError
    } = this.state;
    if (isError) {
      return;
    }

    //基准大小为4
    const point_size = 8;
    const colors = heatMapColor[chartSetSecond.color_name];
    const data_tip = [0, 0.5, 1];
    const colorScale = d3.scaleLinear().domain(data_tip).range(colors);
    const point_data = [];
    let max = d3.max(number, d => {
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

    d3.selectAll(".charts-factor").select("svg").remove();
    const svg = d3
      .select(".charts-factor")
      .append("svg")
      .attr("id", "charts-factor")
      .attr("width", widthSecond)
      .attr("height", height);

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0 - second_x_max * 0.1, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(Pathway)
        .rangeRound([margin.top, height - margin.bottom]);

    Pathway.forEach((item, index) => {
      let obj = {};
      obj.y = yScale(item);
      obj.x = xScale(rich[index]);
      obj.color = colorScale(
        chartSetSecond.isPvalue ? Pvalue[index] : adjustPvalue[index]
      );
      obj.number = (number[index] * point_size) / number_tip[2];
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
      .tickSizeOuter(-(widthSecond - margin.left - margin.right));

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xAxisSetSecond.x_text_color)
          .attr("font-size", xAxisSetSecond.x_text_size)
          .attr("font-family", xAxisSetSecond.x_text_font);
      });
    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yAxisSetSecond.y_text_color)
          .attr("font-size", yAxisSetSecond.y_text_size)
          .attr("font-family", yAxisSetSecond.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${
          (widthSecond - margin.left - margin.right) / 2 + margin.left
        },${margin.top / 2})`
      )
      .append("text")
      .text(themeSetSecond.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSetSecond.main_title_color)
      .attr("font-size", themeSetSecond.main_title_size)
      .attr("font-family", themeSetSecond.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(widthSecond - margin.right) / 2 + margin.left / 2},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .text(xAxisSetSecond.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xAxisSetSecond.x_title_color)
      .attr("font-size", xAxisSetSecond.x_title_size)
      .attr("font-family", xAxisSetSecond.x_title_font);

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
      .text(yAxisSetSecond.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yAxisSetSecond.y_title_color)
      .attr("font-size", yAxisSetSecond.y_title_size)
      .attr("font-family", yAxisSetSecond.y_title_font);

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(point_data)
      .enter()
      .append("circle")
      .attr("cx", d => {
        return d.x;
      })
      .attr("cy", d => {
        return d.y + yScale.bandwidth() / 2;
      })
      .attr("r", d => {
        return d.number;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("cursor", "pointer");

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${widthSecond - margin.right + 30},${margin.top + 20})`
      );

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .attr("x", 0)
      .attr("y", 0)
      .attr("class", "legend-title")
      .text(chartSetSecond.isPvalue)
      .attr("fill", legendSetSecond.legend_title_color)
      .attr("font-family", legendSetSecond.legend_title_font)
      .attr("font-size", legendSetSecond.legend_title_size);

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

    legend_container
      .append("g")
      .selectAll(".ledend-text")
      .data(data_tip)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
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
      .attr("fill", legendSetSecond.legend_text_color)
      .attr("font-size", legendSetSecond.legend_text_size)
      .attr("font-family", legendSetSecond.legend_text_font);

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
      .attr("fill", legendSetSecond.legend_title_color)
      .attr("font-family", legendSetSecond.legend_title_font)
      .attr("font-size", legendSetSecond.legend_title_size);

    number_container
      .selectAll(".circle-legend-details")
      .data(number_tip)
      .enter()
      .append("circle")
      .attr("cx", d => {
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
      .attr("x", d => {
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

  formValueChange = (value, key, param) => {
    this.state[param][key] = value;
    this.forceUpdate();
    this.updateMethod(param);
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    this.resizeChange(name == "color_name" ? "color_name" : "");
    this.forceUpdate();
  };

  updateMethod = param => {
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond
    } = this.state;
    if (param == "themeSet") {
      d3.select(".bar-main-title-container")
        .selectAll("text")
        .text(themeSet.main_title)
        .attr("font-size", themeSet.main_title_size)
        .attr("font-family", themeSet.main_title_font)
        .attr("fill", themeSet.main_title_color);
    } else if (param == "xAxisSet") {
      d3.select(".bar-xAxis-title-container")
        .selectAll("text")
        .text(xAxisSet.x_title)
        .attr("font-size", xAxisSet.x_title_size)
        .attr("font-family", xAxisSet.x_title_font)
        .attr("fill", xAxisSet.x_title_color);

      d3.select(".bar-xAxis-container")
        .selectAll("text")
        .attr("font-size", xAxisSet.x_text_size)
        .attr("font-family", xAxisSet.x_text_font)
        .attr("fill", xAxisSet.x_text_color);
    } else if (param == "yAxisSet") {
      d3.select(".bar-yAxis-title-container")
        .selectAll("text")
        .text(yAxisSet.y_title)
        .attr("font-size", yAxisSet.y_title_size)
        .attr("font-family", yAxisSet.y_title_font)
        .attr("fill", yAxisSet.y_title_color);

      d3.select(".bar-yAxis-container")
        .selectAll("text")
        .attr("font-size", yAxisSet.y_text_size)
        .attr("font-family", yAxisSet.y_text_font)
        .attr("fill", yAxisSet.y_text_color);
    } else if (param == "themeSetSecond") {
      d3.select(".main-title-text")
        .text(themeSetSecond.main_title)
        .attr("font-size", themeSetSecond.main_title_size)
        .attr("font-family", themeSetSecond.main_title_font)
        .attr("fill", themeSetSecond.main_title_color);
    } else if (param == "xAxisSetSecond") {
      d3.select(".xAxis-title-text")
        .text(xAxisSetSecond.x_title)
        .attr("font-size", xAxisSetSecond.x_title_size)
        .attr("font-family", xAxisSetSecond.x_title_font)
        .attr("fill", xAxisSetSecond.x_title_color);

      d3.selectAll(".xAxis-text")
        .attr("font-size", xAxisSetSecond.x_text_size)
        .attr("font-family", xAxisSetSecond.x_text_font)
        .attr("fill", xAxisSetSecond.x_text_color);
    } else {
      d3.select(".yAxis-title-text")
        .text(yAxisSetSecond.y_title)
        .attr("font-size", yAxisSetSecond.y_title_size)
        .attr("font-family", yAxisSetSecond.y_title_font)
        .attr("fill", yAxisSetSecond.y_title_color);

      d3.selectAll(".yAxis-text")
        .attr("font-size", yAxisSetSecond.y_text_size)
        .attr("font-family", yAxisSetSecond.y_text_font)
        .attr("fill", yAxisSetSecond.y_text_color);
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (...args) => {
        obj[obj_name][name] = `#${args[1]}`;
        this.forceUpdate();
        this.updateMethod(obj_name);
        $(args[3]).colpickHide();
      }
    });
  };

  collapseChange = key => {
    const { chart_type } = this.state;
    if (chart_type == "bar") {
      if (key.includes("themeSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button",
            "themeSet",
            "main_title_color"
          );
        });
      }
      if (key.includes("xAxisSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button-xAxis-title",
            "xAxisSet",
            "x_title_color"
          );
          this.bindColpickMethods(
            "#color-button-xAxis-text",
            "xAxisSet",
            "x_text_color"
          );
        });
      }
      if (key.includes("yAxisSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button-yAxis-title",
            "yAxisSet",
            "y_title_color"
          );
          this.bindColpickMethods(
            "#color-button-yAxis-text",
            "yAxisSet",
            "y_text_color"
          );
        });
      }
    } else {
      if (key.includes("themeSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button-second",
            "themeSetSecond",
            "main_title_color"
          );
        });
      }
      if (key.includes("xAxisSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button-xAxis-title-second",
            "xAxisSetSecond",
            "x_title_color"
          );
          this.bindColpickMethods(
            "#color-button-xAxis-text-second",
            "xAxisSetSecond",
            "x_text_color"
          );
        });
      }
      if (key.includes("yAxisSet")) {
        this.setState({}, () => {
          this.bindColpickMethods(
            "#color-button-yAxis-title-second",
            "yAxisSetSecond",
            "y_title_color"
          );
          this.bindColpickMethods(
            "#color-button-yAxis-text-second",
            "yAxisSetSecond",
            "y_text_color"
          );
        });
      }
    }
  };

  getXml = () => {
    let svg, width, height;
    const {
      bar_margin,
      rectWidth,
      rectHeight,
      bar_height,
      bar_width,
      chart_type,
      widthSecond,
      chartSet
    } = this.state;
    if (chart_type == "bar") {
      svg = document.querySelector("#charts-bar");
      if (chartSet.type === "h") {
        width = bar_margin.left + rectWidth + bar_margin.right + 30;
        height = bar_height;
      } else {
        width = bar_width + 30;
        height = bar_margin.top + rectHeight + bar_margin.bottom;
      }
    } else {
      svg = document.querySelector("#charts-factor");
      width = widthSecond;
      height = this.state.height;
    }

    if (svg == null) {
      message.info("失败，图片未加载");
      return;
    }
    return {
      xml: new XMLSerializer().serializeToString(svg),
      width: width,
      height: height
    };
  };

  exportFile = value => {
    const { chart_type } = this.state;
    let xml_obj = this.getXml();
    handleFetchPostJson("transformer/svg", {
      source: xml_obj.xml,
      prefix: chart_type == "bar" ? "柱状图" : "因子图",
      legend: "",
      type: value,
      size: [xml_obj.width, xml_obj.height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  storageButton = () => {
    const { project_id, chart_type, rnumber } = this.state;
    let xml_obj = this.getXml();
    const params = {
      project_info: {
        project_id: project_id,
        record_id: rnumber,
        chapter: longChapter.gpsTargetRegionGeneKegg
      },
      analysis_type: "bsa",
      args_info: {
        source: xml_obj.xml,
        prefix: "gpsTargetRegionGeneKegg" + chart_type,
        size: [xml_obj.width, xml_obj.height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  recordSelect = value => {
    this.setState({
      rnumber: value,
      activeKey: "2"
    });
    this.getData(value);
  };
  deleteCallback = () => {
    this.setState(
      {
        rnumber: "origin",
        reSetTask: true
      },
      () => {
        this.setState({
          reSetTask: false
        });
      }
    );
    this.getData("origin");
  };

  getData = rnumber => {
    const { project_id } = this.state;
    this.setState({
      loading: true
    });
    handleFetchGet(
      `${api.gpsTargetKegg}${project_id}${
        rnumber == "origin" ? "" : "/" + rnumber
      }`
    ).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.kegg_data.json_data;
        if (plot_data.messages) {
          message.warning(plot_data.messages);
        }
        const xls_table = res.data.kegg_data.xls_data;
        const table_data = xls_table.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const Pathway = plot_data.Pathway,
          Pvalue = plot_data.Pvalue,
          number = plot_data.number,
          adjustPvalue = plot_data.adjustPvalue,
          rich = plot_data.rich;

        const second_x_min = d3.min(rich, item => {
          return item;
        });
        const second_x_max = d3.max(rich, item => {
          return item;
        });
        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });
        this.setState(
          {
            xls_url: xls_table.down_link || "",
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            set_param: res.data.jmap,

            plot_data: plot_data,
            Pathway: Pathway,
            second_x_min: second_x_min,
            second_x_max: second_x_max,
            second_y_max_length: second_y_max_length,
            adjustPvalue: adjustPvalue,
            Pvalue: Pvalue,
            number: number,
            rich: rich,
            isError: plot_data.messages ? true : false
          },
          () => {
            this.setState({
              reSet: false
            });
            this.resizeChange("color_name");
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  elementChange = (value, element_name) => {
    const set_param = this.state.set_param;
    set_param[element_name] = value;
    this.setState({
      set_param: set_param
    });
  };

  callBackTest = (value, test_name) => {
    this.state.dataVerification[test_name] = value;
  };

  submitClick = () => {
    const { project_id, set_param, record_list, dataVerification } = this.state;
    if (record_list.indexOf(set_param.base_record) == -1) {
      message.warning("当前目标区域性状分析记录号已被删除！");
      return false;
    }
    if (!dataVerification.test1) {
      return false;
    }
    this.setState({
      in_operation: true
    });
    handleFetchPostJson(`${api.gpsTargetKegg}${project_id}`, {
      jmap: set_param,
      requestid: React.prototype.requestid
    }).then(res => {
      if (res.data.code === 2000) {
        message.success(
          res.data.message
            ? res.data.message
            : `分析任务已提交，请稍侯刷新，记录号为：${res.data.rnumber}`
        );
        this.setState({
          in_operation: false
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  graphChange = value => {
    this.setState(
      {
        chart_type: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  selectClick = index => {
    let { selected, selectedValue, chartSet } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet.type = selectedValue[selected.indexOf(true)];
    chartSet.coefficient2 =
      selectedValue[selected.indexOf(true)] === "h" ? 0.75 : 0.9;
    this.setState(
      {
        selected,
        chartSet
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      activeKey,
      project_id,
      in_operation,
      plainOptions,
      dataSource,
      columns,
      loading,
      reSet,
      xls_url,
      set_param,
      rnumber,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      chartSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      isFold,
      modalVisible,
      category_color,
      old_obj,
      resetColor,
      record_list,
      chart_type,
      height,
      width,
      selected,
      reSetTask,
      reRecord
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <BsaHeaderComponent
          firstTitle="GPS分析"
          secondTitle="目标区域KEGG富集分析"
          monitoringCallback={this.monitoringCallback}
          reSetTask={reSetTask}
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-targetRegion"
          >
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab">
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <BsaRecordComponent
                  {...{
                    isReload: true,
                    isDownload: true,
                    isChart: true,
                    doubleGraph: true,
                    rnumber: rnumber,
                    project_id: project_id,
                    recordSelect: this.recordSelect,
                    exportFile: this.exportFile,
                    deleteCallback: this.deleteCallback,
                    graphChange: this.graphChange,
                    chart_type: chart_type,
                    reRecord: reRecord
                  }}
                />
                <div className="project-overview-other chart-container">
                  {chart_type === "bar" ? (
                    <div key="chart1" style={{ width: width, height: height }}>
                      <div
                        className="chart-container-bar charts-bar"
                        key="chart1"
                      >
                        <div className="tool-tips-container">
                          <div className="name"></div>
                          <div className="category-name"></div>
                          <div className="value"></div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="charts-factor charts" key="chart2">
                      <div className="tips-content1">
                        <div>
                          <span>X: </span>
                          <span className="data-tips1"></span>
                        </div>
                        <div>
                          <span>Y: </span>
                          <span className="value-tips1"></span>
                        </div>
                        <div>
                          <span>name: </span>
                          <span className="group-tips1"></span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="目标区域基因KEGG富集分析结果"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={reSet}
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: xls_url
                      }
                    ]}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={gpsTargetRegionGeneKegg_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="bsa-set-container">
                    <SelectBsaComponent
                      {...{
                        title: "目标性状区域分析",
                        selectArr: record_list,
                        value: set_param.base_record,
                        element_name: "base_record",
                        otherSelectWidth: true,
                        elementChange: this.elementChange
                      }}
                    />
                    <InputBsaComponent
                      {...{
                        title: "Pathway数目",
                        value: set_param.topN,
                        placeholder: "取值范围[1,50]",
                        test_name: "test1",
                        min_number: 1,
                        max_number: 50,
                        callBackTest: this.callBackTest,
                        element_name: "topN",
                        elementChange: this.elementChange
                      }}
                    />
                    <SelectBsaComponent
                      {...{
                        title: "检验方法",
                        selectArr: ["BH", "Bonferroni", "Holm"],
                        value: set_param.padjustMethod,
                        element_name: "padjustMethod",
                        elementChange: this.elementChange
                      }}
                    />
                  </div>
                </div>
                <ButtonBsa
                  {...{
                    in_operation: in_operation,
                    submitClick: this.submitClick
                  }}
                />
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        {chart_type == "bar" ? (
                          <div className="adjustment-form-container">
                            <div className="modal-content-new-container">
                              <SelectIconColumnComponent
                                value={chartSet.color_name}
                                isValue={true}
                                labelName="图表颜色"
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "color_name"
                                  )
                                }
                              />
                              <IconFontSymbol
                                icon="icon-add_group"
                                iconClass="icon-new-svg"
                                onClick={() => this.modalContent(true)}
                              />
                            </div>
                            <SelectIconArrComponent
                              title="图表类型"
                              selected={selected}
                              iconSelectedArr={iconSelectedArr}
                              selectClick={this.selectClick}
                            />
                            <CheckboxChartComponent
                              value={chartSet.number}
                              title="图表样式"
                              onChangeCheck={value => {
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "number"
                                );
                              }}
                            />
                            <SelectComponent
                              labelName="条形间距"
                              selectOptionsArr={[
                                0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8
                              ]}
                              value={chartSet.bar_padding}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bar_padding"
                                )
                              }
                            />
                            <SliderChartComponent
                              {...{
                                title:
                                  chartSet.type == "h"
                                    ? "图表宽度"
                                    : "图表高度",
                                min: 1,
                                max: 20,
                                step: 0.5,
                                value: chartSet.coefficient,
                                transparencyChange: value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "coefficient"
                                  )
                              }}
                            />
                            <SliderChartComponent
                              {...{
                                title:
                                  chartSet.type !== "h"
                                    ? "图表宽度"
                                    : "图表高度",
                                min: 0.1,
                                max: 1.5,
                                step: 0.1,
                                value: chartSet.coefficient2,
                                transparencyChange: value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "coefficient2"
                                  )
                              }}
                            />
                          </div>
                        ) : (
                          <div className="adjustment-form-container">
                            <SelectIconComponent
                              value={chartSetSecond.color_name}
                              labelName="颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSetSecond",
                                  "color_name"
                                )
                              }
                            />
                            <RadioComponent
                              radioArr={[
                                { value: "Pvalue", name: "Pvalue" },
                                { value: "AdjustPvalue", name: "AdjustPvalue" }
                              ]}
                              value={chartSetSecond.isPvalue}
                              labelName="颜色映射"
                              radioChartChange={value => {
                                this.selectChartChange(
                                  value,
                                  "chartSetSecond",
                                  "isPvalue"
                                );
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      {chart_type == "bar" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet.main_title_color}
                            isValue={true}
                            inputValue={themeSet.main_title}
                            color_button="color-button"
                            title="main_title"
                            title_font="main_title_font"
                            title_size="main_title_size"
                            inputChartChange={(value, key) => {
                              this.formValueChange(value, key, "themeSet");
                            }}
                            fontsizeValue={themeSet.main_title_size}
                            fontValue={themeSet.main_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "themeSet",
                                type
                              );
                            }}
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSetSecond.main_title_color}
                            color_button="color-button-second"
                            title="main_title"
                            title_font="main_title_font"
                            title_size="main_title_size"
                            inputChartChange={(value, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "themeSetSecond"
                              );
                            }}
                            fontsizeValue={themeSetSecond.main_title_size}
                            fontValue={themeSetSecond.main_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "themeSetSecond",
                                type
                              );
                            }}
                          />
                        </div>
                      )}
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      {chart_type == "bar" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSet.x_title_color}
                            isValue={true}
                            inputValue={xAxisSet.x_title}
                            color_button="color-button-xAxis-title"
                            title="x_title"
                            title_font="x_title_font"
                            title_size="x_title_size"
                            inputChartChange={(value, key) =>
                              this.formValueChange(value, key, "xAxisSet")
                            }
                            fontsizeValue={xAxisSet.x_title_size}
                            fontValue={xAxisSet.x_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "xAxisSet",
                                type
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={xAxisSet.x_text_color}
                            color_button="color-button-xAxis-text"
                            text_font="x_text_font"
                            text_size="x_text_size"
                            type="tag"
                            rotateValue={xAxisSet.x_text_rotate}
                            fontsizeValue={xAxisSet.x_text_size}
                            fontValue={xAxisSet.x_text_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "xAxisSet",
                                type
                              );
                            }}
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSetSecond.x_title_color}
                            color_button="color-button-xAxis-title-second"
                            title="x_title"
                            title_font="x_title_font"
                            title_size="x_title_size"
                            inputChartChange={(value, key) =>
                              this.formValueChange(value, key, "xAxisSetSecond")
                            }
                            fontsizeValue={xAxisSetSecond.x_title_size}
                            fontValue={xAxisSetSecond.x_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "xAxisSetSecond",
                                type
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={xAxisSetSecond.x_text_color}
                            color_button="color-button-xAxis-text-second"
                            text_font="x_text_font"
                            text_size="x_text_size"
                            type="tag"
                            rotateValue={xAxisSetSecond.x_text_rotate}
                            fontsizeValue={xAxisSetSecond.x_text_size}
                            fontValue={xAxisSetSecond.x_text_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "xAxisSetSecond",
                                type
                              );
                            }}
                          />
                        </div>
                      )}
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      {chart_type == "bar" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={yAxisSet.y_title_color}
                            isValue={true}
                            inputValue={yAxisSet.y_title}
                            color_button="color-button-yAxis-title"
                            title="y_title"
                            title_font="y_title_font"
                            title_size="y_title_size"
                            inputChartChange={(value, key) =>
                              this.formValueChange(value, key, "yAxisSet")
                            }
                            fontsizeValue={yAxisSet.y_title_size}
                            fontValue={yAxisSet.y_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "yAxisSet",
                                type
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSet.y_text_color}
                            color_button="color-button-yAxis-text"
                            text_font="y_text_font"
                            text_size="y_text_size"
                            type="tag"
                            rotateValue={yAxisSet.y_text_rotate}
                            fontsizeValue={yAxisSet.y_text_size}
                            fontValue={yAxisSet.y_text_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "yAxisSet",
                                type
                              );
                            }}
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={yAxisSetSecond.y_title_color}
                            color_button="color-button-yAxis-title-second"
                            title="y_title"
                            title_font="y_title_font"
                            title_size="y_title_size"
                            inputChartChange={(value, key) =>
                              this.formValueChange(value, key, "yAxisSetSecond")
                            }
                            fontsizeValue={yAxisSetSecond.y_title_size}
                            fontValue={yAxisSetSecond.y_title_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "yAxisSetSecond",
                                type
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSetSecond.y_text_color}
                            color_button="color-button-yAxis-text-second"
                            text_font="y_text_font"
                            text_size="y_text_size"
                            type="tag"
                            rotateValue={yAxisSetSecond.y_text_rotate}
                            fontsizeValue={yAxisSetSecond.y_text_size}
                            fontValue={yAxisSetSecond.y_text_font}
                            selecteOtherChange={(value, type, key) => {
                              this.formValueChange(
                                value,
                                key,
                                "yAxisSetSecond",
                                type
                              );
                            }}
                          />
                        </div>
                      )}
                    </Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default GPSTargetRegionGeneKegg;
