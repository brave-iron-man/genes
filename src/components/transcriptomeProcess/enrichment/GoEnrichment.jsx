import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import {
  Tabs,
  Icon,
  Collapse,
  Checkbox,
  message,
  Dropdown,
  Menu,
  Select,
  Spin,
  Slider
} from "antd";
import { history } from "./../../../App";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle, width } from "../../../utils/utils";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import {
  SelectIconColumnComponent,
  valueArr,
  SelectAnalysisComponent,
  InputAnalysisComponent,
  heatMapColor,
  SelectIconComponent,
  IconFoldComponent,
  RadioComponent,
  SelectComponent,
  coloArr,
  MultiCheckboxComponent
} from "../../common/analysisCommon/FormComponent";
import { NodeSizeInput } from "../../common/plotCommon/PlotComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization,
  renderOptionMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { goEnrichment_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "@/redux/store";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import "../../../style/goEnrichmentPlot";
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
      isModalVisible: false,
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
        bar_width: "0.4",
        coefficient: 7,
        coefficient2: 0.75,
        bar_padding: 0.2
      },
      themeSet: {
        main_title: "GO Enrichment",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "GO Term",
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
        isPvalue: "Pvalue",
        minRadius: 2,
        maxRadius: 8
      },
      checkedArr: [
        {
          txt: "添加网络线",
          checked: false
        },
        {
          txt: "显示边框",
          checked: true
        }
      ],
      themeSetSecond: {
        main_title: "GO Enrichment",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xAxisSetSecond: {
        x_title: "Rich factor",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_rotate: "-60",
        x_text_color: "#000000"
      },
      yAxisSetSecond: {
        y_title: "GO Term",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSetSecond: {
        legend_title: "FDR",
        legend_title_font: "Arial",
        legend_title_size: 15,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },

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
        right: 120,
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
      isFold: false,
      plot_data: {},
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.getDetailList();
    if (!state || (state && state.state === "failed")) {
      this.getCompareDetail({
        record: null,
        project_id: this.state.project_id
      });
    }
    this.goEnrichmenttPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
        let requestParams = {};
        let recordParams = "origin";
        let { state } = this.props.location;
        if (data.route !== location.pathname) return;
        if (
          data.operateType === "recordDelete" ||
          data.operateType === "setDelete"
        ) {
          if (state) {
            history.push(location.pathname);
          }
          return;
        } else if (data.operateType === "taskRoute") {
          requestParams =
            data.state === "successful"
              ? {
                  record: data.name
                }
              : { record: null };
          recordParams = data.state === "successful" ? data.name : "origin";
        }
        history.push(location.pathname);
        this.setState((preState) => ({
          recordValue: recordParams,
          activeKey:
            data.operateType === "taskRoute" && data.state === "successful"
              ? "2"
              : preState.activeKey
        }));

        this.getDetailList({
          ...requestParams,
          project_id: this.state.project_id
        });
      }
    );
  }

  foldCallBack = (value) => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  getDetailList = (params) => {
    let { state } = this.props.location;
    handleFetchPostJson("trans/stats_rlist/", {
      project_id: this.state.project_id
    }).then((res) => {
      if (res.data && res.data.code === 2000) {
        let recordArr = [];
        res.data.record_list &&
          res.data.record_list.forEach((item) => {
            recordArr.push(item.record);
          });
        this.setState({
          recordArr: recordArr,
          base_record: recordArr[0],
          record_list: res.data.record_list,
          compare_name: res.data.record_list[0].compare_name,
          compare_detail: res.data.record_list[0].compare_detail
        });

        if (params) {
          this.getCompareDetail(params);
        } else if (state && state.state !== "failed") {
          this.getCompareDetail({
            record: state.record || state.name,
            project_id: this.state.project_id
          });
          this.setState({
            activeKey: "2",
            recordValue: state.record || state.name
          });
          history.push(location.pathname);
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  getCompareDetail = (param) => {
    param["chapter"] = chapter;
    handleFetchPostJson("trans/PPI_group/", param).then((res) => {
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

  compareChange = (value) => {
    this.setState(
      {
        compare_group: value,
        category_color: []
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
    }).then((res) => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "transcriptome"
        });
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

  sequence = (params) => {
    this.setState({
      loading: true,
      isSpin: true
    });
    handleFetchPostJson("trans/goenrich_record/", params).then((res) => {
      if (res.data && res.data.code === 2000) {
        const resource = res.data;
        const plot_data = resource.res.json_data[params.compare_group];
        const table_data = resource.res.GO_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const term = plot_data.term,
          Pvalue = plot_data.Pvalue,
          number = plot_data.number,
          adjustPvalue = plot_data.adjustPvalue,
          rich = plot_data.rich;

        const second_x_min = d3.min(rich, (item) => {
          return item;
        });
        const second_x_max = d3.max(rich, (item) => {
          return item;
        });
        const second_y_max_length = d3.max(term, (item) => {
          return item.length;
        });

        this.setState(
          {
            plot_data: plot_data,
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
            this.resizeChange("color_name");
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

  resizeChange = (name) => {
    const {
      second_y_max_length,
      selectValue,
      middleRect,
      plot_data,
      bar_margin,
      chartSet,
      category_color,
      old_obj
    } = this.state;
    const resize_node = document.getElementById("left-process-content-stats");

    const maxLength = d3.max(plot_data.term, (d) => {
      return d.length;
    });
    const maxCategoryLength = d3.max(plot_data.category, (d) => {
      return d.length;
    });
    const maxlogPvalue = d3.max(plot_data.logPvalue, (d) => {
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
            if (selectValue === "first-image") {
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
                    this.drawEnrichment();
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
                    this.drawEnrichment();
                  }
                );
              }
            } else {
              this.drawEnrichmentSecond();
            }
          }
        );
      }
    }
  };

  searchChangeDebounce = debounce((value) => {
    this.searchChange(value);
  });

  searchChange = (value) => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = (value) => {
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

  math_method = (value) => {
    let p = Math.floor(Math.log(value) / Math.LN10);
    let n = value * Math.pow(10, -p);
    return n + "e" + p;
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
      middleRect,
      checkedArr
    } = this.state;

    //基准大小为4
    const point_size = 8;
    const colors = heatMapColor[chartSetSecond.color_name];
    let value = chartSetSecond.isPvalue == "Pvalue" ? Pvalue : adjustPvalue,
      max_value = d3.max(value, (d) => {
        return d;
      }),
      median_value =
        d3.max(value, (d) => {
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

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "chart-second")
      .attr("width", widthSecond)
      .attr("height", height);

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0 - second_x_max * 0.1, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(term)
        .rangeRound([margin.top, height - margin.bottom]);

    term.forEach((item, index) => {
      let obj = {};
      obj.y = yScale(item);
      obj.x = xScale(rich[index]);

      obj.color = colorScale(
        chartSetSecond.isPvalue === "Pvalue"
          ? Pvalue[index]
          : adjustPvalue[index]
      );
      // obj.number = (number[index] * point_size) / number_tip[2];
      obj.number = Number(
        ((number[index] * point_size) / number_tip[2]).toFixed(0)
      );
      point_data.push(obj);
    });

    let maxValue = d3.max(point_data, function (d) {
      return Number(d.number).toFixed(0);
    });
    let minValue = d3.min(point_data, function (d) {
      return Number(d.number).toFixed(0);
    });

    // number图例
    let legendArray = [];
    point_data.sort((a, b) => a.number - b.number);

    let uniquePoint = point_data.reduce((accumulator, current) => {
      if (!accumulator.find((item) => item.number === current.number)) {
        accumulator.push(current);
      }
      return accumulator;
    }, []);

    // 提取最小值
    const numberMinValue = uniquePoint[0];

    // 提取中间值
    const numberMiddleValue =
      uniquePoint.length % 2 === 0
        ? uniquePoint[uniquePoint.length / 2 - 1] // 如果是偶数索引，取中间的前一个元素
        : uniquePoint[Math.floor(uniquePoint.length / 2)]; // 如果是奇数索引，取中间元素

    // 提取最大值
    const numberMaxValue = uniquePoint[uniquePoint.length - 1];

    // 将最小值、中间值、最大值放入新数组
    const uniquePoint_data = [
      numberMinValue,
      numberMiddleValue,
      numberMaxValue
    ];

    const maxNumber = point_data[point_data.length - 1].number;
    const minNumber = point_data[0].number;
    const middleNumber = point_data[Math.floor(point_data.length / 2)].number;
    let minItem = point_data.find((item) => item.number === minNumber);
    let middleItem = point_data.find((item) => item.number === middleNumber);
    let maxItem = point_data.find((item) => item.number === maxNumber);
    legendArray = [minItem, middleItem, maxItem];

    legendArray.forEach((item) => {
      item.number = Number(item.number.toFixed(0));
    });

    let numberText = [];
    let numberTextArr = [];

    // number.sort((a, b) => a - b);

    let uniqueNumber = [...new Set(number)];

    let minVnumber = Math.min(...uniqueNumber);

    let sortedArr = uniqueNumber.slice().sort((a, b) => a - b);
    let middle = Math.floor(sortedArr.length / 2);
    let middleVnumber;
    if (sortedArr.length % 2 === 1) {
      middleVnumber = sortedArr[middle];
    } else {
      middleVnumber = (sortedArr[middle - 1] + sortedArr[middle]) / 2;
    }

    let maxVnumber = Math.max(...uniqueNumber);

    numberText.push(minVnumber, middleVnumber, maxVnumber);
    numberTextArr = numberText.map(function (num) {
      return Math.floor(num);
    });

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        checkedArr[1].checked ? -(height - margin.top - margin.bottom) : 0
      );

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(
        checkedArr[1].checked ? -(widthSecond - margin.left - margin.right) : 0
      );

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call((g) => {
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
      .call((g) => {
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
      .attr("cx", (d) => {
        return d.x;
      })
      .attr("cy", (d) => {
        return d.y + yScale.bandwidth() / 2;
      })
      .attr("r", (d) => {
        // return (
        //   ((d.number - chartSetSecond.minRadius) / (maxValue - minValue)) *
        //     (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
        //   chartSetSecond.minRadius
        // );
        if (maxValue - minValue == 0) {
          return (
            ((d.number - chartSetSecond.minRadius) / minValue) *
              (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
            chartSetSecond.minRadius
          );
        } else if (maxValue - minValue <= 3) {
          return (
            ((d.number - chartSetSecond.minRadius) /
              (maxValue * 5 - minValue * 5)) *
              (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
            chartSetSecond.minRadius
          );
        } else {
          return (
            ((d.number - chartSetSecond.minRadius) / (maxValue - minValue)) *
              (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
            chartSetSecond.minRadius
          );
        }
      })
      .attr("fill", (d) => {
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

    if (maxValue - minValue == 0) {
      let point_data2 = [];
      let differ = 0.5;
      point_data2 = point_data.map((obj, index) => {
        obj.number = [
          Number(maxValue) - Number(differ),
          Number(maxValue),
          Number(maxValue) + Number(differ)
        ][index];
        return obj;
      });

      number_container
        .selectAll(".circle-legend-details")
        .data(point_data2)
        .enter()
        .append("circle")
        .attr("cx", (d) => {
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
          // if (i == 0) {
          //   return numberTextArr[0];
          // } else if (i == 1) {
          //   return numberTextArr[1];
          // } else {
          //   return numberTextArr[2];
          // }
          // return (
          //   ((d.number - chartSetSecond.minRadius) / (maxValue - minValue)) *
          //     (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
          //   chartSetSecond.minRadius
          // );
          return d.number;
        })
        .attr("fill", "#000000");
    } else if (maxValue - minValue <= 3) {
      // let point_data3 = [];
      // let differ = 0.5;
      // point_data3 = point_data.map((obj, index) => {
      //   obj.number = [
      //     Number(maxValue) - Number(differ),
      //     Number(maxValue),
      //     Number(maxValue) + Number(differ)
      //   ][index];
      //   return obj;
      // });
      // point_data3 = point_data3.slice(0, 3);

      number_container
        .selectAll(".circle-legend-details")
        .data(uniquePoint_data)
        .enter()
        .append("circle")
        .attr("cx", (d) => {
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
          return (
            ((d.number - chartSetSecond.minRadius) /
              (maxValue * 5 - minValue * 5)) *
              (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
            chartSetSecond.minRadius
          );
        })
        .attr("fill", "#000000");
    } else {
      number_container
        .selectAll(".circle-legend-details")
        .data(uniquePoint_data)
        .enter()
        .append("circle")
        .attr("cx", (d) => {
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
          // if (i == 0) {
          //   return numberTextArr[0];
          // } else if (i == 1) {
          //   return numberTextArr[1];
          // } else {
          //   return numberTextArr[2];
          // }
          return (
            ((d.number - chartSetSecond.minRadius) / (maxValue - minValue)) *
              (chartSetSecond.maxRadius - chartSetSecond.minRadius) +
            chartSetSecond.minRadius
          );
        })
        .attr("fill", "#000000");
    }

    legend_container
      .append("g")
      .attr("class", "number-container")
      .attr("transform", `translate(18,205)`)
      .selectAll(".circle-legend-details")
      .data(numberTextArr)
      .enter()
      .append("text")
      .text((d, i) => {
        if (maxValue - minValue == 0) {
          if (i == 0) {
            return Number(numberTextArr[0]) - Number(0.5);
          } else if (i == 1) {
            return Number(numberTextArr[0]);
          } else {
            return Number(numberTextArr[0]) + Number(0.5);
          }
        } else {
          if (i == 0) {
            return numberTextArr[0];
          } else if (i == 1) {
            return numberTextArr[1];
          } else {
            return numberTextArr[2];
          }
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

    if (checkedArr[0].checked) {
      // 网格线
      d3.selectAll(".xAxis-container .tick")
        .append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", 0)
        .attr("y2", -(height - margin.top - margin.bottom))
        .attr("stroke-width", 1)
        .attr("stroke", "rgba(0, 0, 0, 0.2)")
        .style("stroke-dasharray", "5 5");

      d3.selectAll(".yAxis-container .tick")
        .append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", middleRect)
        .attr("y2", 0)
        .attr("stroke-width", 1)
        .attr("stroke", "rgba(0, 0, 0, 0.2)")
        .style("stroke-dasharray", "5 5");
    }
  };

  dataMethod = (plot_data) => {
    const Pvalue = plot_data.Pvalue,
      logPvalue = plot_data.logPvalue,
      term = plot_data.term,
      category = [...plot_data.category],
      category1 = [...new Set(category)];
    let series = [];
    let obj_other = {};
    category1.forEach((item) => {
      obj_other[item] = [];
      category.forEach((data, index) => {
        if (item === data) {
          let obj = {};
          obj.category_tips = data;
          obj.Pvalue = Pvalue[index];
          obj.logPvalue = logPvalue[index];
          obj.term = term[index];
          obj_other[item].push(obj);
        }
      });
    });

    for (let key in obj_other) {
      obj_other[key].forEach((item) => {
        series.push(item);
      });
    }
    let term_new = [];
    series.forEach((item) => {
      term_new.push(item.term);
    });
    return { series: series, term: term_new, category: category1 };
  };

  drawEnrichment = () => {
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
      category_color
    } = this.state;

    let data = this.dataMethod(plot_data);
    d3.selectAll(".charts-bar").select("svg").remove();
    const svg = d3
      .select(".charts-bar")
      .append("svg")
      .attr("id", "goenrich")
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
      .text((d) => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, index) => {
        return 25 * index + 22;
      });

    if (chartSet.type == "h") {
      const xScale = d3
        .scaleBand()
        .domain(data.term)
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
        .call((g) => {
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
        .call((g) => {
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
        .text((d) => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", (d) => {
          return yScale(d.logPvalue) - yScale(0) + 20;
        })
        .attr("y", (d) => {
          return xScale(d.term) + xScale.bandwidth() / 2 + 5;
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
        .attr("y", (d) => {
          return xScale(d.term);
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
          d3.select(".name").text(e.term);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", (d) => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .transition()
        .duration(1000)
        .attr("width", (d) => {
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
        .attr("color", themeSet.main_title_color);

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
        .domain(data.term)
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
        .call((g) => {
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
        .call((g) => {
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
        .text((d) => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", (d) => {
          return xScale(d.term) + xScale.bandwidth() / 2;
        })
        .attr("y", (d) => {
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
        .attr("x", (d) => {
          return xScale(d.term);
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
          d3.select(".name").text(e.term);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", (d) => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .attr("y", yScale(0))
        .transition()
        .duration(1000)
        .attr("y", (d) => {
          return (
            bar_margin.top + rectHeight - (-yScale(d.logPvalue) + yScale(0))
          );
        })
        .attr("height", (d) => {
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

  selectClick = (index) => {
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

  transparencyChange = (value, key) => {
    const chartSet = this.state.chartSet;
    chartSet[key] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.resizeChange();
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
        d3.select(".bar-main-title-container").selectAll("text").text(value);
      } else if (obj_name === "xAxisSet") {
        xAxisSet[name] = value;
        d3.select(".bar-xAxis-title-container").selectAll("text").text(value);
      } else {
        yAxisSet[name] = value;
        d3.select(".bar-yAxis-title-container").selectAll("text").text(value);
      }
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
    if (this.state.selectValue === "first-image") {
      const chartSet = this.state.chartSet;
      chartSet[name] = value;
      this.setState({
        chartSet: chartSet
      });
      this.resizeChange(name);
    } else {
      this.drawEnrichmentSecond();
    }
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.resizeChange();
      }
    );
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
          const bar_main_title_text = d3
            .select(".bar-main-title-container")
            .selectAll("text");
          if (type === "font") {
            themeSet.main_title_font = value;
            bar_main_title_text.attr("font-family", value);
          } else {
            themeSet.main_title_size = value;
            bar_main_title_text.attr("font-size", value);
          }
        }
      } else if (obj_name === "xAxisSet") {
        if (style === "title") {
          const bar_xAxis_title = d3
            .select(".bar-xAxis-title-container")
            .selectAll("text");
          if (type === "font") {
            xAxisSet.x_title_font = value;
            bar_xAxis_title.attr("font-family", value);
          } else {
            xAxisSet.x_title_size = value;
            bar_xAxis_title.attr("font-size", value);
          }
        } else {
          const bar_xAxis_text = d3
            .select(".bar-xAxis-container")
            .selectAll("text");
          if (type === "font") {
            xAxisSet.x_text_font = value;
            bar_xAxis_text.attr("font-family", value);
          } else {
            xAxisSet.x_text_size = value;
            bar_xAxis_text.attr("font-size", value);
          }
        }
      } else if (obj_name === "yAxisSet") {
        if (style === "title") {
          const bar_yAxis_title = d3
            .select(".bar-yAxis-title-container")
            .selectAll("text");
          if (type === "font") {
            yAxisSet.y_title_font = value;
            bar_yAxis_title.attr("font-family", value);
          } else {
            yAxisSet.y_title_size = value;
            bar_yAxis_title.attr("font-size", value);
          }
        } else {
          const bar_yAxis_text = d3
            .select(".bar-yAxis-container")
            .selectAll("text");
          if (type === "font") {
            yAxisSet.y_text_font = value;
            bar_yAxis_text.attr("font-family", value);
          } else {
            yAxisSet.y_text_size = value;
            bar_yAxis_text.attr("font-size", value);
          }
        }
      }
    } else {
      if (obj_name === "themeSetSecond") {
        let main_title_text = d3.select(".main-title-text");
        if (type === "font") {
          themeSetSecond.main_title_font = value;
          main_title_text.attr("font-family", value);
        } else {
          themeSetSecond.main_title_size = value;
          main_title_text.attr("font-size", value);
        }
      } else if (obj_name === "xAxisSetSecond") {
        if (style === "title") {
          let xAxis_title_text = d3.select(".xAxis-title-text");
          if (type === "font") {
            xAxisSetSecond.x_title_font = value;
            xAxis_title_text.attr("font-family", value);
          } else {
            xAxisSetSecond.x_title_size = value;
            xAxis_title_text.attr("font-size", value);
          }
        } else {
          let xAxis_text = d3.selectAll(".xAxis-text");
          if (type === "font") {
            xAxisSetSecond.x_text_font = value;
            xAxis_text.attr("font-family", value);
          } else {
            xAxisSetSecond.x_text_size = value;
            xAxis_text.attr("font-size", value);
          }
        }
      } else if (obj_name === "yAxisSetSecond") {
        if (style === "title") {
          let yAxis_title_text = d3.select(".yAxis-title-text");
          if (type === "font") {
            yAxisSetSecond.y_title_font = value;
            yAxis_title_text.attr("font-family", value);
          } else {
            yAxisSetSecond.y_title_size = value;
            yAxis_title_text.attr("font-size", value);
          }
        } else {
          let yAxis_text = d3.selectAll(".yAxis-text");
          if (type === "font") {
            yAxisSetSecond.y_text_font = value;
            yAxis_text.attr("font-family", value);
          } else {
            yAxisSetSecond.y_text_size = value;
            yAxis_text.attr("font-size", value);
          }
        }
      } else {
        if (style === "title") {
          if (type === "font") {
            legendSetSecond.legend_title_font = value;
            d3.select(".legend-title").attr("font-family", value);
          } else {
            legendSetSecond.legend_title_size = value;
            d3.select(".legend-title").attr("font-size", value);
          }
        } else {
          if (type === "font") {
            legendSetSecond.legend_text_font = value;
            d3.selectAll(".legend-text").attr("font-family", value);
          } else {
            legendSetSecond.legend_text_size = value;
            d3.selectAll(".legend-text").attr("font-size", value);
          }
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    let {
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
      color: name == "pick_color" ? pick_color : obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (selectValue === "first-image") {
          if (obj_name === "themeSet") {
            themeSet[name] = `#${hex}`;
            d3.select(".bar-main-title-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          } else if (obj_name === "xAxisSet") {
            xAxisSet[name] = `#${hex}`;
            if (name == "x_title_color") {
              d3.select(".bar-xAxis-title-container")
                .selectAll("text")
                .attr("fill", `#${hex}`);
            } else {
              d3.select(".bar-xAxis-container")
                .selectAll("text")
                .attr("fill", `#${hex}`);
            }
          } else if (obj_name === "yAxisSet") {
            yAxisSet[name] = `#${hex}`;
            if (name == "y_title_color") {
              d3.select(".bar-yAxis-title-container")
                .selectAll("text")
                .attr("fill", `#${hex}`);
            } else {
              d3.select(".bar-yAxis-container")
                .selectAll("text")
                .attr("fill", `#${hex}`);
            }
          }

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

  collapseChange = (key) => {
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
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.goEnrichmenttPubSub);
  }

  exportFile = (type) => {
    let svg, width, height;
    const { bar_margin, rectWidth, rectHeight, bar_height, bar_width } =
      this.state;
    if (this.state.selectValue === "first-image") {
      svg = document.querySelector("#goenrich");
      if (this.state.chartSet.type === "h") {
        width = bar_margin.left + rectWidth + bar_margin.right;
        height = bar_height;
      } else {
        width = bar_width;
        height = bar_margin.top + rectHeight + bar_margin.bottom;
      }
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

    handleFetchPostJson("transformer/svg", {
      source: xml,
      legend: "",
      prefix:
        this.state.selectValue === "first-image"
          ? this.state.compare_group + "-柱状图"
          : this.state.compare_group + "-因子图",
      type: type,
      size: [width, height]
    })
      .then((res) => {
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
      record_list.forEach((item) => {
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

  recordSelect = (value, type) => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type) {
      PubSub.publish("intelligentRecord", {
        type: "intelligentRecordDel",
        record: this.state.recordValue
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.getCompareDetail(params);
  };

  storageButton = () => {
    const {
      recordValue,
      selectValue,
      compare_group,
      project_id,
      bar_margin,
      rectWidth,
      rectHeight,
      bar_height,
      bar_width
    } = this.state;
    let svg, width, height, image_name;
    if (selectValue === "first-image") {
      svg = document.querySelector("#goenrich");
      if (this.state.chartSet.type === "h") {
        width = bar_margin.left + rectWidth + bar_margin.right + 30;
        height = bar_height;
      } else {
        width = bar_width + 30;
        height = bar_margin.top + rectHeight + bar_margin.bottom;
      }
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
        legend: "",
        prefix: image_name + "_" + compare_group,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = (value) => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = (old_obj) => {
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

  sliderChange = (value, name, key) => {
    let state = this.state;
    state[key][name] = value;

    this.setState(state);

    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);

      this.setState(
        {
          update: false
        },
        () => {
          this.drawEnrichmentSecond();
        }
      );
    }, 800);
  };

  sliderInputChange = (value, name, key) => {
    let state = this.state;

    state[key][name] = value;

    this.setState(
      {
        ...state
      },
      () => {
        this.drawEnrichmentSecond();
      }
    );
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { checkedArr } = this.state;
    checkedArr[index].checked = value;

    this.setState(
      {
        checkedArr,
        grid_enabled: checkedArr[0].checked,
        border_enabled: checkedArr[1].checked
      },
      () => {
        this.drawEnrichmentSecond();
      }
    );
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
      downloadUrl,
      old_obj,
      modalVisible,
      resetColor,
      category_color,
      checkedArr
    } = this.state;

    const menuChart = (
      <Menu>
        {!!chartList.length &&
          chartList.map((item) => (
            <Menu.Item key={item.value}>
              <div
                style={{
                  textAlign: "center",
                  color: selectValue === item.value ? "#1d6af2" : "inherit"
                }}
                onClick={(e) => {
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
                          key="chart1"
                          style={{ width: width, height: height }}
                        >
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
              onChange={(key) => {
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
                      selectChange={(value) =>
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
                      selectChange={(value) =>
                        this.selectChange("padjustMethod_method", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={geneSet}
                      selectOptionsArr={geneSet_option}
                      labelName="基因集"
                      selectChange={(value) =>
                        this.selectChange("geneSet", value)
                      }
                      isValue={true}
                    />
                    <InputAnalysisComponent
                      inputValue={topN}
                      inputAnalysisChange={(value) =>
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
                            <div className="modal-content-new-container">
                              <SelectIconColumnComponent
                                value={chartSet.color_name}
                                isValue={true}
                                labelName="图表颜色"
                                selectChartChange={(value) =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "color_name"
                                  )
                                }
                              />

                              <IconFontSymbol
                                icon={"icon-add_group"}
                                iconClass="icon-new-svg"
                                onClick={() => this.modalContent(true)}
                              />
                            </div>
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
                                  onChange={(e) =>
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

                            <SelectComponent
                              labelName="条形间距"
                              selectOptionsArr={[
                                "0.1",
                                "0.2",
                                "0.3",
                                "0.4",
                                "0.5",
                                "0.6",
                                "0.7",
                                "0.8"
                              ]}
                              value={chartSet.bar_padding}
                              selectChartChange={(value) =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bar_padding"
                                )
                              }
                            />

                            <div
                              className="form-details"
                              style={{ paddingTop: 5, paddingBottom: 10 }}
                            >
                              <span className="form-label">
                                {chartSet.type == "h" ? "图表宽度" : "图表高度"}
                              </span>
                              <div className="form-element">
                                <Slider
                                  min={1}
                                  max={20}
                                  step={0.5}
                                  value={chartSet.coefficient}
                                  onChange={(value) =>
                                    this.transparencyChange(
                                      value,
                                      "coefficient"
                                    )
                                  }
                                  style={{
                                    width: 220,
                                    position: "relative",
                                    top: 10
                                  }}
                                />
                              </div>
                            </div>

                            <div
                              className="form-details"
                              style={{ paddingTop: 5, paddingBottom: 10 }}
                            >
                              <span className="form-label">
                                {chartSet.type !== "h"
                                  ? "图表宽度"
                                  : "图表高度"}
                              </span>
                              <div className="form-element">
                                <Slider
                                  min={0.1}
                                  max={1.5}
                                  step={0.1}
                                  value={chartSet.coefficient2}
                                  onChange={(value) =>
                                    this.transparencyChange(
                                      value,
                                      "coefficient2"
                                    )
                                  }
                                  style={{
                                    width: 220,
                                    position: "relative",
                                    top: 10
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="adjustment-form-container">
                            <SelectIconComponent
                              value={chartSetSecond.color_name}
                              labelName="颜色"
                              selectChartChange={(value) =>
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
                              radioChartChange={(value) => {
                                this.radioChartChange(value, "isPvalue");
                              }}
                            />
                            <NodeSizeInput
                              iconType="none"
                              labelName="最小半径比例"
                              inputDisabled={true}
                              startMin={1}
                              sliderMin={1}
                              sliderMax={6}
                              endMax={6}
                              sliderValue={Number(chartSetSecond.minRadius)}
                              sliderChange={(value) =>
                                this.sliderChange(
                                  value,
                                  "minRadius",
                                  "chartSetSecond"
                                )
                              }
                              inputValue={chartSetSecond.minRadius}
                              inputChange={(e) =>
                                this.sliderInputChange(
                                  e.target.value,
                                  "minRadius",
                                  "input"
                                )
                              }
                              iconStyle={{
                                display: "none"
                              }}
                              labelNameStyle={{
                                marginRight: 0,
                                fontWeight: 500
                              }}
                              nodeSizeStyle={{
                                marginTop: 20,
                                paddingLeft: 0
                              }}
                              radioStyle={{
                                display: "none"
                              }}
                              nodeSizeWrap={{
                                marginTop: 3
                              }}
                            />
                            <NodeSizeInput
                              iconType="none"
                              labelName="最大半径比例"
                              inputDisabled={true}
                              startMin={7}
                              sliderMin={7}
                              sliderMax={12}
                              endMax={12}
                              sliderValue={Number(chartSetSecond.maxRadius)}
                              sliderChange={(value) =>
                                this.sliderChange(
                                  value,
                                  "maxRadius",
                                  "chartSetSecond"
                                )
                              }
                              inputValue={chartSetSecond.maxRadius}
                              inputChange={(e) =>
                                this.sliderInputChange(
                                  e.target.value,
                                  "maxRadius",
                                  "input"
                                )
                              }
                              iconStyle={{
                                display: "none"
                              }}
                              labelNameStyle={{
                                marginRight: 0,
                                fontWeight: 500
                              }}
                              nodeSizeStyle={{
                                marginTop: 20,
                                paddingLeft: 0
                              }}
                              radioStyle={{
                                display: "none"
                              }}
                              nodeSizeWrap={{
                                marginTop: 3
                              }}
                            />

                            <MultiCheckboxComponent
                              labelName="图表样式"
                              checkedArr={checkedArr}
                              checkboxChartChange={this.checkboxChartChange}
                              checkedContainer={{
                                marginTop: 20
                              }}
                              checkedStyle={{ marginLeft: 24 }}
                              checkboxStyle={{
                                marginBottom: 8
                              }}
                              labelNameStyle={{ marginRight: 15 }}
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
                            inputChartChange={(value) =>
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
                            inputChartChange={(value) =>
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
                            inputChartChange={(value) =>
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
                          />
                        </div>
                      ) : (
                        <div className="chart-adjustment-detail">
                          <TitleModalComponent
                            modalTitle="标题样式"
                            bg_color={xAxisSetSecond.x_title_color}
                            color_button={"color-button-xAxis-title-second"}
                            inputChartChange={(value) =>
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
                            inputChartChange={(value) =>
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
                            inputChartChange={(value) =>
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
