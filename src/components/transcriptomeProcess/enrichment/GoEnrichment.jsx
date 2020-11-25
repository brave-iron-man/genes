import React, { Component } from "react";
import * as d3 from "d3";
import {
  Tabs,
  Icon,
  Collapse,
  Checkbox,
  message,
  Dropdown,
  Menu,
  Select,
  Spin
} from "antd";
import Highcharts from "highcharts";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectIconColumnComponent,
  valueArr,
  SelectAnalysisComponent,
  InputAnalysisComponent,
  heatMapColor,
  SelectIconComponent,
  IconFoldComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization,
  renderOptionMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { goEnrichment_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const long_chapter = "6_enrichment/6.1_goEnrichment";
const chapter = "goEnrichment";

const chartList = [
  {
    value: "first-image",
    name: "柱状图"
  },
  {
    value: "second-image",
    name: "因子图"
  }
];

const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];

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

class GoEnrichment extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      selectValue: "first-image",
      selected: [false, true],
      selectedValue: ["v", "h"],
      chartSet: {
        color_name: "first_color",
        type: "h",
        add_grid: true,
        number: false,
        bar_width: "0.4"
      },
      themeSet: {
        main_title: "GO Enrichment",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "GO Term",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_rotate: "-60",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "-log10(P value)",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      chartSetSecond: {
        color_name: "first_color",
        isPvalue: "Pvalue"
        // type: "v",
        // add_grid: true,
        // number: false,
        // bar_width: "0.4"
      },
      themeSetSecond: {
        main_title: "GO Enrichment",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSetSecond: {
        x_title: "Rich factor",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_rotate: "-60",
        x_text_color: "#000000"
      },
      yAxisSetSecond: {
        y_title: "GO Term",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSetSecond: {
        legend_title: "FDR",
        legend_title_font: "Arial",
        legend_title_size: "15",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      margin: {
        top: 40,
        right: 100,
        bottom: 50,
        left: 80
      },
      width: 0,
      widthSecond: 0,
      middleRect: 180,
      height: 0,
      newArr: [],
      term: [],
      chart_data: [],
      second_x_max: 0,
      second_x_min: 0,
      second_y_max_length: 0,
      adjustPvalue: [],
      number: [],
      rich: [],
      recordValue: "origin",
      newPlan: true,
      refresh: true,
      compare_name: "",
      compare_detail: [],
      xls_url: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      base_record: "",
      recordArr: [],
      padjustMethod_method: "BH",
      padjustMethod_method_option: ["BH", "Bonferroni", "Holm"],
      geneSet: "DEG",
      geneSet_option: ["DEG", "up", "down"],
      topN: "20",
      compare_group: "",
      compare_group_arr: [],
      updateing: false,
      isFold: false
    };
  }

  componentDidMount() {
    this.getDetailList();
    this.getCompareDetail({ record: null, project_id: this.state.project_id });
  }

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  getDetailList = () => {
    handleFetchPostJson("trans/stats_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let recordArr = [];
        res.data.record_list &&
          res.data.record_list.forEach(item => {
            recordArr.push(item.record);
          });
        this.setState({
          recordArr: recordArr,
          base_record: recordArr[0],
          record_list: res.data.record_list,
          compare_name: res.data.record_list[0].compare_name,
          compare_detail: res.data.record_list[0].compare_detail
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  getCompareDetail = param => {
    param["chapter"] = chapter;
    handleFetchPostJson("trans/PPI_group/", param).then(res => {
      if (res.data && res.data.code === 2000) {
        const compare_detail = res.data.compare_detail;
        this.setState(
          {
            compare_group_arr: compare_detail,
            compare_group: compare_detail[0]
          },
          () => {
            if (param.record === null) {
              this.sequence({
                project_id: this.state.project_id,
                compare_group: compare_detail[0]
              });
            } else {
              this.sequence({
                project_id: this.state.project_id,
                compare_group: compare_detail[0],
                record: param.record
              });
            }
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  compareChange = value => {
    this.setState(
      {
        compare_group: value
      },
      () => {
        if (this.state.recordValue === "origin") {
          this.sequence({
            project_id: this.state.project_id,
            compare_group: value
          });
        } else {
          this.sequence({
            project_id: this.state.project_id,
            compare_group: value,
            record: this.state.recordValue
          });
        }
      }
    );
  };

  submitClick = () => {
    let {
      project_id,
      base_record,
      compare_name,
      compare_detail,
      padjustMethod,
      geneSet,
      topN
    } = this.state;

    this.setState({
      updateing: true
    });
    handleFetchPostJson("trans/goenrich/", {
      project_id: project_id,
      compare_name: compare_name,
      compare_detail: compare_detail,
      padjustMethod: padjustMethod,
      geneSet: geneSet,
      topN: topN,
      base_record: base_record === "origin" ? null : base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        this.setState({
          updateing: false
        });
        if (res.data.is_async) {
          message.success(
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({ recordValue: res.data.rnumber });
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.getCompareDetail({
            record: res.data.rnumber,
            project_id: this.state.project_id
          });
        }
      } else {
        this.setState({
          updateing: false
        });
        message.error(res.data.message);
      }
    });
  };

  sequence = params => {
    this.setState({
      loading: true,
      isSpin: true
    });
    handleFetchPostJson("trans/goenrich_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const resource = res.data;
        const plot_data = resource.res.json_data[params.compare_group];
        const table_data = resource.res.GO_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const term = plot_data.term,
          Pvalue = plot_data.Pvalue,
          category = plot_data.category,
          number = plot_data.number,
          adjustPvalue = plot_data.adjustPvalue,
          rich = plot_data.rich,
          logPvalue = plot_data.logPvalue;

        let chart_data = [];
        term.forEach((item, index) => {
          let obj = {};
          obj["term"] = item;
          obj["category"] = category[index];
          obj["Pvalue"] = Pvalue[index];
          obj["logPvalue"] = logPvalue[index];
          chart_data.push(obj);
        });
        const newArr = [...new Set([...category])];

        const second_x_min = d3.min(rich, item => {
          return item;
        });

        const second_x_max = d3.max(rich, item => {
          return item;
        });

        const second_y_max_length = d3.max(term, item => {
          return item.length;
        });

        this.setState(
          {
            newArr: newArr,
            chart_data: chart_data,
            term: term,
            second_x_min: second_x_min,
            second_x_max: second_x_max,
            second_y_max_length: second_y_max_length,
            adjustPvalue: adjustPvalue,
            Pvalue: Pvalue,
            number: number,
            rich: rich,
            isSpin: false,
            base_record:
              resource.base_record !== null ? resource.base_record : "origin",
            compare_name: resource.compare_name,
            compare_detail: resource.compare_detail,
            geneSet: resource.geneSet,
            padjustMethod: resource.padjustMethod,
            topN: resource.topN,
            xls_url: res.data.res.GO_file.down_link || "",
            downloadUrl: res.data.res.topGo_url,
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data
          },
          () => {
            this.resizeChange();
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  resizeChange = () => {
    const { second_y_max_length, selectValue, middleRect } = this.state;
    const resize_node = document.getElementById("left-process-content-stats");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.margin.left = second_y_max_length * 7;
        this.setState(
          {
            width: clientWidth * 0.95,
            widthSecond:
              second_y_max_length * 7 + middleRect + this.state.margin.right,
            height: clientHeight * 0.75
          },
          () => {
            if (selectValue === "first-image") {
              this.drawEnrichment();
            } else {
              this.drawEnrichmentSecond();
            }
          }
        );
      }
    }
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

  drawEnrichmentSecond = () => {
    const {
      chartSetSecond,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      legendSetSecond,
      widthSecond,
      height,
      margin,
      term,
      adjustPvalue,
      Pvalue,
      second_x_max,
      number,
      rich,
      middleRect
    } = this.state;

    //基准大小为4
    const point_size = 8;
    const colors = heatMapColor[chartSetSecond.color_name];
    const data_tip = [0, 0.5, 1];
    const colorScale = d3.scaleLinear().domain(data_tip).range(colors);
    const point_data = [];

    let max_number1 = 0,
      max_number2 = 0,
      max_number3 = 0;
    let max = d3.max(number, d => {
      return d;
    });
    if (max <= 9) {
      max_number3 = max.toFixed(1);
      max_number2 = (max * (2 / 3)).toFixed(1);
      max_number1 = (max * (1 / 3)).toFixed(1);
    } else if (max >= 10 && max <= 99) {
      max_number3 = Math.ceil(max / 10) * 10;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 10) * 10;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 10) * 10;
    } else if (max >= 100 && max <= 999) {
      max_number3 = Math.ceil(max / 100) * 100;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 100) * 100;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 100) * 100;
    } else if (max >= 1000 && max <= 9999) {
      max_number3 = Math.ceil(max / 1000) * 1000;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 1000) * 1000;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 1000) * 1000;
    } else {
      max_number3 = Math.ceil(max / 10000) * 10000;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 10000) * 10000;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 10000) * 10000;
    }

    let number_tip = [max_number1, max_number2, max_number3];

    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "chart-second")
      .attr("width", widthSecond)
      .attr("height", height);
    const offsetX =
      $("#chart-second").offset().left - $(".charts").offset().left;

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(term)
        .rangeRound([margin.top, height - margin.bottom]);
    term.forEach((item, index) => {
      let obj = {};
      obj["y"] = yScale(item);
      obj["x"] = xScale(rich[index]);
      obj["color"] = colorScale(
        chartSetSecond.isPvalue === "Pvalue"
          ? Pvalue[index]
          : adjustPvalue[index]
      );
      obj["number"] = (number[index] * point_size) / number_tip[2];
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
          .attr("font-family", xAxisSetSecond.x_title_font);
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
        `translate(10,${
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
      // .attr("class", d => {
      //   return `circle-details-${stripscript(d.Regu)}`;
      // })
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
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        // d3.select(".tips-content1")
        //   .style("display", "block")
        //   .style(
        //     "left",
        //     xScale(selectValue == "first-image" ? e.X : e.A) +
        //       15 +
        //       offsetX +
        //       "px"
        //   )
        //   .style(
        //     "top",
        //     yScale(selectValue == "first-image" ? e.Y : e.X) - 40 + "px"
        //   );
        // d3.select(".data-tips1").text(selectValue == "first-image" ? e.X : e.A);
        // d3.select(".value-tips1").text(
        //   selectValue == "first-image" ? e.Y : e.X
        // );
        // d3.select(".group-tips1").text(e.name);
      })
      .on("mouseout", function () {
        // d3.select(".tips-content1").style("display", "none");
      });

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
          return point_size / 3;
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

  drawEnrichment = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      chart_type,
      chart_data,
      newArr,
      term
    } = this.state;
    const term1 = [...term];
    term1.length = 0;
    const series = [],
      colorArr = valueArr[chartSet.color_name],
      series_data = [],
      legendStyleDetail = `display:inline-block;width:10px;height:10px;margin-right:5px`,
      legendStyleContainer = `display:flex;align-items:center;padding-top:5px`;

    newArr.forEach(item => {
      chart_data.forEach(data => {
        if (item === data.category) {
          series_data.push(data);
        }
      });
    });
    series_data.forEach(item => {
      let obj = {};
      obj["y"] = item.logPvalue;
      obj["term"] = item.term;
      obj["color"] = colorArr[newArr.indexOf(item.category)];
      obj["category"] = item.category;
      obj["Pvalue"] = item.Pvalue;
      series.push(obj);
      term1.push(item.term);
    });

    this.diffStatsCharts = Highcharts.chart("highcharts-diffStats", {
      chart: {
        type: "column",
        inverted: chartSet.type === "v" ? false : true
      },
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        categories: term1,
        title: {
          text: xAxisSet.x_title,
          style: {
            color: xAxisSet.x_title_color,
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          // rotation: Number(xAxisSet.x_text_rotate),
          autoRotationLimit: 60,
          style: {
            color: xAxisSet.x_text_color,
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
            // textOverflow: "none",
            // whiteSpace: "nowrap"
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        min: 0,
        title: {
          text: yAxisSet.y_title,
          style: {
            color: yAxisSet.y_title_color,
            fontSize: yAxisSet.y_title_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            color: yAxisSet.y_text_color,
            fontSize: yAxisSet.y_text_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      plotOptions: {
        column: {
          dataLabels: {
            enabled: chartSet.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          pointPadding: 0
        },
        series: {
          stacking: chart_type ? null : "normal",
          events: {
            legendItemClick: function (event) {
              return false;
            }
          }
        }
      },

      tooltip: {
        useHTML: true,
        formatter: function () {
          let style = "line-height: 30px;display: block;";
          return `<div style=${style}>${this.x}</div>
          <div style=${style}><span>category: </span>${this.point.options.category}</div>
          <div style=${style}><span>Pvalue: </span>${this.point.options.Pvalue}</div>`;
        }
      },
      legend: {
        layout: "vertical",
        align: "right",
        verticalAlign: "top",
        floating: false,
        x: -40,
        y: 50,
        useHTML: true,
        symbolWidth: 0.001,
        symbolHeight: 0.001,
        symbolRadius: 0.001,
        labelFormatter() {
          let str = "";
          newArr.forEach(item => {
            str += `<div style=${legendStyleContainer}><span style=${
              legendStyleDetail +
              ";background:" +
              colorArr[newArr.indexOf(item)]
            }></span>${item}</div>`;
          });
          return str;
        }
      },
      series: [{ name: "Pvalue", data: series }]
    });
  };

  chartTypeChange = (e, value) => {
    this.setState(
      {
        selectValue: value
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
    chartSet["type"] = selectedValue[selected.indexOf(true)];
    this.setState(
      {
        selected,
        chartSet,
        chart_type: index === 0 || index === 1 ? true : false
      },
      () => {
        this.drawEnrichment();
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const {
      selectValue,
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond
    } = this.state;
    if (selectValue === "first-image") {
      if (obj_name === "themeSet") {
        themeSet[name] = value;
      } else if (obj_name === "xAxisSet") {
        xAxisSet[name] = value;
      } else {
        yAxisSet[name] = value;
      }
      this.diffStatsCharts.update({
        title: {
          text: themeSet.main_title
        },
        xAxis: {
          title: {
            text: xAxisSet.x_title
          }
        },
        yAxis: {
          title: {
            text: yAxisSet.y_title
          }
        }
      });
      this.setState({
        themeSet: themeSet,
        xAxisSet: xAxisSet,
        yAxisSet: yAxisSet
      });
    } else {
      if (obj_name === "themeSetSecond") {
        themeSetSecond[name] = value;
        d3.select(".main-title-text").text(value);
      } else if (obj_name === "xAxisSetSecond") {
        xAxisSetSecond[name] = value;
        d3.select(".xAxis-title-text").text(value);
      } else {
        yAxisSetSecond[name] = value;
        d3.select(".yAxis-title-text").text(value);
      }
      this.setState({
        xAxisSetSecond: xAxisSetSecond,
        yAxisSetSecond: yAxisSetSecond,
        themeSetSecond: themeSetSecond
      });
    }
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (name === "x_text_rotate") {
      this.diffStatsCharts.update({
        xAxis: {
          labels: {
            rotation: Number(value)
          }
        }
      });
    } else {
      if (this.state.selectValue === "first-image") {
        this.drawEnrichment();
      } else {
        this.drawEnrichmentSecond();
      }
    }
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    if (name == "number") {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            dataLabels: {
              enabled: value
            }
          },
          bar: {
            dataLabels: {
              enabled: value
            }
          }
        }
      });
    } else {
      this.diffStatsCharts.update({
        yAxis: {
          gridLineWidth: value ? 1 : 0
        },
        xAxis: {
          gridLineWidth: value ? 1 : 0
        }
      });
    }
  };

  radioChartChange = (value, name) => {
    const { chartSetSecond } = this.state;
    chartSetSecond[name] = value;
    this.setState(
      {
        chartSetSecond: chartSetSecond
      },
      () => {
        this.drawEnrichmentSecond();
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      legendSetSecond,
      selectValue
    } = this.state;
    if (selectValue === "first-image") {
      if (obj_name === "themeSet") {
        if (style === "title") {
          if (type === "font") {
            themeSet["main_title_font"] = value;
          } else {
            themeSet["main_title_size"] = value;
          }
        } else {
          if (type === "font") {
            themeSet["subtitle_font"] = value;
          } else {
            themeSet["subtitle_size"] = value;
          }
        }
      } else if (obj_name === "xAxisSet") {
        if (style === "title") {
          if (type === "font") {
            xAxisSet["x_title_font"] = value;
          } else {
            xAxisSet["x_title_size"] = value;
          }
        } else {
          if (type === "font") {
            xAxisSet["x_text_font"] = value;
          } else {
            xAxisSet["x_text_size"] = value;
          }
        }
      } else if (obj_name === "yAxisSet") {
        if (style === "title") {
          if (type === "font") {
            yAxisSet["y_title_font"] = value;
          } else {
            yAxisSet["y_title_size"] = value;
          }
        } else {
          if (type === "font") {
            yAxisSet["y_text_font"] = value;
          } else {
            yAxisSet["y_text_size"] = value;
          }
        }
      }

      this.diffStatsCharts.update({
        title: {
          style: {
            fontSize: themeSet.main_title_size,
            fontFamily: themeSet.main_title_font
          }
        },
        xAxis: {
          title: {
            style: {
              fontSize: xAxisSet.x_title_size,
              fontFamily: xAxisSet.x_title_font
            }
          },
          labels: {
            style: {
              fontSize: xAxisSet.x_text_size,
              fontFamily: xAxisSet.x_text_font
            }
          }
        },
        yAxis: {
          title: {
            style: {
              fontSize: yAxisSet.y_title_size,
              fontFamily: yAxisSet.y_text_font
            }
          },
          labels: {
            style: {
              fontSize: yAxisSet.y_text_size,
              fontFamily: yAxisSet.y_text_font
            }
          }
        }
      });
    } else {
      if (obj_name === "themeSetSecond") {
        let main_title_text = d3.select(".main-title-text");
        if (type === "font") {
          themeSetSecond["main_title_font"] = value;
          main_title_text.attr("font-family", value);
        } else {
          themeSetSecond["main_title_size"] = value;
          main_title_text.attr("font-size", value);
        }
      } else if (obj_name === "xAxisSetSecond") {
        if (style === "title") {
          let xAxis_title_text = d3.select(".xAxis-title-text");
          if (type === "font") {
            xAxisSetSecond["x_title_font"] = value;
            xAxis_title_text.attr("font-family", value);
          } else {
            xAxisSetSecond["x_title_size"] = value;
            xAxis_title_text.attr("font-size", value);
          }
        } else {
          let xAxis_text = d3.selectAll(".xAxis-text");
          if (type === "font") {
            xAxisSetSecond["x_text_font"] = value;
            xAxis_text.attr("font-family", value);
          } else {
            xAxisSetSecond["x_text_size"] = value;
            xAxis_text.attr("font-size", value);
          }
        }
      } else if (obj_name === "yAxisSetSecond") {
        if (style === "title") {
          let yAxis_title_text = d3.select(".yAxis-title-text");
          if (type === "font") {
            yAxisSetSecond["y_title_font"] = value;
            yAxis_title_text.attr("font-family", value);
          } else {
            yAxisSetSecond["y_title_size"] = value;
            yAxis_title_text.attr("font-size", value);
          }
        } else {
          let yAxis_text = d3.selectAll(".yAxis-text");
          if (type === "font") {
            yAxisSetSecond["y_text_font"] = value;
            yAxis_text.attr("font-family", value);
          } else {
            yAxisSetSecond["y_text_size"] = value;
            yAxis_text.attr("font-size", value);
          }
        }
      } else {
        if (style === "title") {
          if (type === "font") {
            legendSetSecond["legend_title_font"] = value;
            d3.select(".legend-title").attr("font-family", value);
          } else {
            legendSetSecond["legend_title_size"] = value;
            d3.select(".legend-title").attr("font-size", value);
          }
        } else {
          if (type === "font") {
            legendSetSecond["legend_text_font"] = value;
            d3.selectAll(".legend-text").attr("font-family", value);
          } else {
            legendSetSecond["legend_text_size"] = value;
            d3.selectAll(".legend-text").attr("font-size", value);
          }
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      legendSetSecond,
      selectValue
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (selectValue === "first-image") {
          if (obj_name === "themeSet") {
            themeSet[name] = `#${hex}`;
          } else if (obj_name === "xAxisSet") {
            xAxisSet[name] = `#${hex}`;
          } else if (obj_name === "yAxisSet") {
            yAxisSet[name] = `#${hex}`;
          }

          this.diffStatsCharts.update({
            title: {
              style: {
                color: themeSet.main_title_color
              }
            },
            xAxis: {
              title: {
                style: {
                  color: xAxisSet.x_title_color
                }
              },
              labels: {
                style: {
                  color: xAxisSet.x_text_color
                }
              }
            },
            yAxis: {
              title: {
                style: {
                  color: yAxisSet.y_title_color
                }
              },
              labels: {
                style: {
                  color: yAxisSet.y_text_color
                }
              }
            }
          });

          this.setState({
            themeSet: themeSet,
            xAxisSet: xAxisSet,
            yAxisSet: yAxisSet
          });
          $(el).colpickHide();
        } else {
          if (obj_name === "themeSetSecond") {
            themeSetSecond[name] = `#${hex}`;
            d3.select(".main-title-text").attr("fill", `#${hex}`);
          } else if (obj_name === "xAxisSetSecond") {
            xAxisSetSecond[name] = `#${hex}`;
            if (name === "x_title_color") {
              d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
            }
          } else if (obj_name === "yAxisSetSecond") {
            yAxisSetSecond[name] = `#${hex}`;
            if (name === "y_title_color") {
              d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
            }
          } else {
            legendSetSecond[name] = `#${hex}`;
            if (name === "legend_title_color") {
              d3.select(".legend-title").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".legend-text").attr("fill", `#${hex}`);
            }
          }
          this.setState({
            themeSetSecond: themeSetSecond,
            xAxisSetSecond: xAxisSetSecond,
            yAxisSetSecond: yAxisSetSecond,
            legendSetSecond: legendSetSecond
          });
          $(el).colpickHide();
        }
      }
    });
  };

  collapseChange = key => {
    const { selectValue } = this.state;
    if (selectValue === "first-image") {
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
      // if (key.includes("legendSet")) {
      //   this.setState({}, () => {
      //     // this.bindColpickMethods(
      //     //   "#color-button-legend-title",
      //     //   "legendSet",
      //     //   "legend_title_color"
      //     // );
      //     this.bindColpickMethods(
      //       "#color-button-legend-text",
      //       "legendSet",
      //       "legend_text_color"
      //     );
      //   });
      // }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  exportFile = type => {
    let svg, width, height, legend;
    if (this.state.selectValue === "first-image") {
      svg = document.querySelector(".highcharts-root");
      svg.removeAttribute("style");
      svg.removeAttribute("viewBox");
      width = svg.clientWidth;
      height = svg.clientHeight;
      legend = document.querySelectorAll(".highcharts-legend")[1];
    } else {
      svg = document.querySelector("#chart-second");
      width = this.state.widthSecond;
      height = this.state.height;
    }

    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    let legend_xml;
    if (legend !== undefined) {
      legend_xml = new XMLSerializer().serializeToString(legend);
    }

    handleFetchPostJson("transformer/svg", {
      source: xml,
      legend: legend_xml ? legend_xml : "",
      prefix: this.state.selectValue === "first-image" ? "柱状图" : "因子图",
      type: type,
      size: [width, height]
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

  selectChange = (name, value) => {
    if (name === "base_record") {
      let { record_list, compare_detail, compare_name } = this.state;
      record_list.forEach(item => {
        if (value === item.record) {
          compare_detail = item.compare_detail;
          compare_name = item.compare_name;
        }
      });
      this.setState({
        compare_detail: compare_detail,
        compare_name: compare_name,
        [name]: value
      });
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  inputAnalysisChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.getCompareDetail(params);
  };

  storageButton = () => {
    const { recordValue, selectValue, compare_group, project_id } = this.state;
    let svg, width, height, image_name, legend;
    if (selectValue === "first-image") {
      svg = document.querySelector(".highcharts-root");
      svg.removeAttribute("style");
      svg.removeAttribute("viewBox");
      width = svg.clientWidth;
      height = svg.clientHeight;
      legend = document.querySelectorAll(".highcharts-legend")[1];
      image_name = "柱状图";
    } else {
      svg = document.querySelector("#chart-second");
      width = this.state.widthSecond;
      height = this.state.height;
      image_name = "因子图";
    }
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    let legend_xml;
    if (legend !== undefined) {
      legend_xml = new XMLSerializer().serializeToString(legend);
    }
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      comparison: compare_group + ".GO_enrichment.xls",
      analysis_type: "trans",
      args_info: {
        source: xml,
        legend: legend_xml ? legend_xml : "",
        prefix: image_name + "_" + compare_group,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      width,
      height,
      newPlan,
      recordValue,
      refresh,
      selectValue,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      themeSetSecond,
      chartSetSecond,
      xAxisSetSecond,
      yAxisSetSecond,
      legendSetSecond,
      plainOptions,
      dataSource,
      columns,
      loading,
      recordArr,
      base_record,
      compare_name,
      compare_detail,
      padjustMethod_method,
      padjustMethod_method_option,
      geneSet,
      geneSet_option,
      topN,
      updateing,
      isSpin,
      downloadUrl
    } = this.state;

    const menuChart = (
      <Menu>
        {!!chartList.length &&
          chartList.map(item => (
            <Menu.Item key={item.value}>
              <div
                style={{
                  textAlign: "center",
                  color: selectValue === item.value ? "#1d6af2" : "inherit"
                }}
                onClick={e => {
                  this.chartTypeChange(e, item.value);
                }}
              >
                {item.name}
              </div>
            </Menu.Item>
          ))}
      </Menu>
    );
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="富集分析"
          secondTitle="Go富集分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-stats">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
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
                <div style={{ position: "relative", marginBottom: 20 }}>
                  <AnalysisRecordComponent
                    {...{
                      refresh: refresh,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false,
                      reload: () => {
                        this.getCompareDetail(
                          {
                            project_id: this.state.project_id,
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                  <Dropdown
                    trigger={["click"]}
                    overlay={menuChart}
                    placement="bottomCenter"
                    getPopupContainer={() => {
                      return document.getElementById("asvOtu-chart");
                    }}
                  >
                    <div
                      id="asvOtu-chart"
                      style={{
                        position: "absolute",
                        top: 0,
                        right: refresh ? 106 : 43,
                        borderRadius: 2,
                        background: "rgb(240, 240, 240)",
                        display: "flex",
                        alignItems: "center",
                        height: 32,
                        width: 100,
                        justifyContent: "center",
                        cursor: "pointer"
                      }}
                    >
                      <IconFont
                        icon="icon-image"
                        style={{ marginRight: "5px" }}
                      />
                      <span>
                        {selectValue === "first-image" ? "柱状图" : "因子图"}
                      </span>
                      <Icon
                        type="down"
                        style={{ marginBottom: -3, fontSize: 12 }}
                      />
                    </div>
                  </Dropdown>

                  <div className="compare-select">
                    <span>比较方案：</span>
                    <Select
                      style={{ width: "150px" }}
                      value={this.state.compare_group}
                      onChange={this.compareChange}
                      dropdownMatchSelectWidth={false}
                    >
                      {renderOptionMethod(this.state.compare_group_arr)}
                    </Select>
                  </div>
                </div>
                <div className="project-overview-other chart-container">
                  {isSpin ? (
                    <div
                      className="charts"
                      style={{ paddingTop: "25%" }}
                      key="chart3"
                    >
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <div key="chart4">
                      {selectValue === "first-image" ? (
                        <div
                          className="charts"
                          id="highcharts-diffStats"
                          key="chart1"
                          style={{ width: width, height: height }}
                        ></div>
                      ) : (
                        <div className="charts" key="chart2">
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
                    title="GO富集分析统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="GO富集分析统计表"
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: this.state.xls_url
                      }
                    ]}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div style={{ position: "relative", top: -150 }}>
                    <a
                      onClick={() => {
                        if (downloadUrl) {
                          location.href = downloadUrl;
                        } else {
                          message.error("暂无！");
                        }
                      }}
                    >
                      点击下载topGO文件
                    </a>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={goEnrichment_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="差异结果"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />
                    <AnalysisSetComponentNotDiff
                      compare_name={compare_name}
                      compare_detail={compare_detail}
                    />
                    <SelectAnalysisComponent
                      value={padjustMethod_method}
                      selectOptionsArr={padjustMethod_method_option}
                      labelName="检验方法"
                      selectChange={value =>
                        this.selectChange("padjustMethod_method", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={geneSet}
                      selectOptionsArr={geneSet_option}
                      labelName="基因集"
                      selectChange={value =>
                        this.selectChange("geneSet", value)
                      }
                      isValue={true}
                    />
                    <InputAnalysisComponent
                      inputValue={topN}
                      inputAnalysisChange={value =>
                        this.inputAnalysisChange(value, "topN")
                      }
                      labelName="Go term数目"
                      placeholder="10~30之间的整数 #选择前N个结果展示在图上"
                    />
                  </div>
                </div>
                <div className="button-container">
                  {updateing ? (
                    <div className="form-content-button">
                      <Icon type="loading" /> 运行中
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )}
                </div>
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
                        {selectValue === "first-image" ? (
                          <div className="adjustment-form-container">
                            <SelectIconColumnComponent
                              value={chartSet.color_name}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_name"
                                )
                              }
                            />
                            <div
                              className="form-details"
                              style={{ paddingTop: 10, paddingBottom: 10 }}
                            >
                              <span
                                className="form-label"
                                style={{ position: "relative", top: -5 }}
                              >
                                图表类型
                              </span>
                              <div className="form-element">
                                <SelectedIcon
                                  selectClick={this.selectClick}
                                  selected={selected}
                                  iconSelectedArr={iconSelectedArr}
                                />
                              </div>
                            </div>

                            <div className="form-details">
                              <span className="form-label">图表样式</span>
                              <div className="form-element">
                                <Checkbox
                                  onChange={e =>
                                    this.onChangeCheck(
                                      e.target.checked,
                                      "add_grid"
                                    )
                                  }
                                  checked={chartSet.add_grid}
                                >
                                  添加网格线
                                </Checkbox>
                                <Checkbox
                                  onChange={e =>
                                    this.onChangeCheck(
                                      e.target.checked,
                                      "number"
                                    )
                                  }
                                  checked={chartSet.number}
                                >
                                  显示数值
                                </Checkbox>
                              </div>
                            </div>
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
                                this.radioChartChange(value, "isPvalue");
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
                      {selectValue === "first-image" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="主标题样式"
                            bg_color={themeSet.main_title_color}
                            color_button={"color-button"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "themeSet",
                                "main_title"
                              )
                            }
                            isValue={true}
                            inputValue={themeSet.main_title}
                            fontsizeValue={themeSet.main_title_size}
                            fontValue={themeSet.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "themeSet",
                                "title"
                              );
                            }}
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="文本样式"
                            bg_color={themeSetSecond.main_title_color}
                            color_button={"color-button-second"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "themeSetSecond",
                                "main_title"
                              )
                            }
                            isValue={true}
                            inputValue={themeSetSecond.main_title}
                            fontsizeValue={themeSetSecond.main_title_size}
                            fontValue={themeSetSecond.main_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "themeSetSecond"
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
                      {selectValue === "first-image" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSet.x_title_color}
                            color_button={"color-button-xAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSet",
                                "x_title"
                              )
                            }
                            isValue={true}
                            inputValue={xAxisSet.x_title}
                            fontsizeValue={xAxisSet.x_title_size}
                            fontValue={xAxisSet.x_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSet",
                                "title"
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={xAxisSet.x_text_color}
                            color_button={"color-button-xAxis-text"}
                            type="tag"
                            isRotate={false}
                            isOtherRotate={["-60", "0", "30", "45", "60", "90"]}
                            rotateValue={xAxisSet.x_text_rotate}
                            fontsizeValue={xAxisSet.x_text_size}
                            fontValue={xAxisSet.x_text_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSet",
                                "tag"
                              );
                            }}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "xAxisSet",
                                "x_text_rotate"
                              )
                            }
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSetSecond.x_title_color}
                            color_button={"color-button-xAxis-title-second"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSetSecond",
                                "x_title"
                              )
                            }
                            isValue={true}
                            inputValue={xAxisSetSecond.x_title}
                            fontsizeValue={xAxisSetSecond.x_title_size}
                            fontValue={xAxisSetSecond.x_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSetSecond",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={xAxisSetSecond.x_text_color}
                            color_button={"color-button-xAxis-text-second"}
                            type="tag"
                            isRotate={false}
                            fontsizeValue={xAxisSetSecond.x_text_size}
                            fontValue={xAxisSetSecond.x_text_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "xAxisSetSecond",
                                "tag"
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
                      {selectValue === "first-image" ? (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={yAxisSet.y_title_color}
                            color_button={"color-button-yAxis-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSet",
                                "y_title"
                              )
                            }
                            isValue={true}
                            inputValue={yAxisSet.y_title}
                            fontsizeValue={yAxisSet.y_title_size}
                            fontValue={yAxisSet.y_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSet",
                                "title"
                              );
                            }}
                          />
                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSet.y_text_color}
                            color_button={"color-button-yAxis-text"}
                            type="tag"
                            rotateValue={yAxisSet.y_text_rotate}
                            fontsizeValue={yAxisSet.y_text_size}
                            fontValue={yAxisSet.y_text_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSet",
                                "tag"
                              );
                            }}
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={yAxisSetSecond.y_title_color}
                            color_button={"color-button-yAxis-title-second"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSetSecond",
                                "y_title"
                              )
                            }
                            isValue={true}
                            inputValue={yAxisSetSecond.y_title}
                            fontsizeValue={yAxisSetSecond.y_title_size}
                            fontValue={yAxisSetSecond.y_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSetSecond",
                                "title"
                              );
                            }}
                          />

                          <TitleModalComponent
                            modalTitle="标签样式"
                            bg_color={yAxisSetSecond.y_text_color}
                            color_button={"color-button-yAxis-text-second"}
                            type="tag"
                            fontsizeValue={yAxisSetSecond.y_text_size}
                            fontValue={yAxisSetSecond.y_text_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "yAxisSetSecond",
                                "tag"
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
export default GoEnrichment;
