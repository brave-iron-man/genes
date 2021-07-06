import React, { Component } from "react";
import PubSub from "pubsub-js";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import ColorMpdalComponent from "../../common/plotCommon/ColorModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  stripscript1,
  dataConversion,
  getGroupMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  CheckboxComponent,
  RadioComponent,
  InputAddonAnalysisComponent,
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  IconFoldComponent,
  SelectComponent
} from "../../common/analysisCommon/FormComponent";
import { classificationAnalysis_data } from "../../../utils/collapseData";
import $ from "jquery";
import { history } from "../../../App";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import "../../../style/InteStripBarplot";

const { TabPane } = Tabs;
const { Panel } = Collapse;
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
const long_chapter = "2_composition/2.2_taxa_composition";
const chapter = "taxa_composition";

class ClassificationAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      qzv_down_url: "",
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      process: "None",
      outsort: "inc",
      top: 10,
      level: "phylum",
      classificationLevelOption: [
        { name: "phylum", value: "phylum" },
        { name: "class", value: "class" },
        { name: "order", value: "order" },
        { name: "family", value: "family" },
        { name: "genus", value: "genus" },
        { name: "species", value: "species" }
      ],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      chartSet: {
        color_name: "first_color",
        style: true,
        bar_width: "0.8",
        latin_italics: true,
        isOthers: true,
        legend_pos: "right",
        padding: "0.3"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "13",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Sample",
        x_title_font: "Arial",
        x_title_size: "13",
        x_text_size: "10",
        x_text_font: "Arial",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Relative Abundance (%)",
        y_title_font: "Arial",
        y_title_size: "13",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      record: "",
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 220,
        bottom: 70,
        left: 50
      },
      dataSource_chart: [],
      columns_chart: [],
      samples: [],
      eventsArr: [],
      reSet: false,
      renameArr: [],
      renameVisible: false,
      updateing: false,
      backupSamples: [],
      backupEventsArr: [],
      backupDataSource_chart: [],
      plot_data_backup: [],
      isFold: false,
      max_length: 0,
      legend_max_length: 0,
      delGroup: "",

      colorCycle: false,
      category_color: [],
      colorOrigin: [],
      modalVisible: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", () => {
      this.resizeChange();
    });
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });
    this.taxaCompositionPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
        requestParams = {};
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
        } else if (data.operateType === "taskDelete") {
          if (state && state.state === "successful") {
            history.push(state.route);
          }
        } else if (data.operateType === "taskRoute") {
          requestParams =
            data.state === "successful"
              ? {
                  record: data.name
                }
              : {};
          recordParams = data.state === "successful" ? data.name : "origin";
        }
        this.setState(preState => ({
          recordValue: recordParams,
          activeKey: data.state === "successful" ? "2" : preState.activeKey
        }));
        this.sequence({
          ...requestParams,
          project_id: this.state.project_id
        });
      }
    );
  }

  resizeChange = name => {
    const { dataSource_chart } = this.state;
    const resize_node = document.getElementById("left-process-content");
    const { chartSet, category_color, eventsArr, samples } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          const legend_max_length =
            d3.max(eventsArr, d => {
              return d.length;
            }) *
              7.5 +
            15;

          const groupDetail = getGroupMethod(
            eventsArr.length,
            21,
            legend_max_length,
            legend_max_length
          );

          let color = valueArr[chartSet.color_name];
          let backup_color = [...valueArr[chartSet.color_name]];
          groupDetail.arr.forEach((item, index) => {
            if (index >= 2) {
              color = color.concat(backup_color);
            }
          });

          samples.forEach((item, index) => {
            let obj = {};
            obj["color"] = color[index];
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

        this.setState(
          {
            width: clientWidth * 0.7,
            height: clientHeight * 0.78
          },
          () => {
            if (!this.state.message_tip && dataSource_chart.length) {
              this.drawChart();
            }
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        if (!this.state.message_tip) {
          this.resizeChange();
        }
      }
    );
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

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = value => {
    this.setState({
      top: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, xAxisSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name == "padding") {
        this.drawChart(true);
      }
      if (name === "color_name") {
        this.resizeChange("color_name");
        this.setState({
          chartSet: chartSet
        });
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      if (name === "x_text_rotate") {
        this.drawChart(true);
        // this.rotateMethods(this.state.params_other, value);
      }
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["style"] = value;
    this.setState({
      chartSet: chartSet
    });
    if (value) {
      this.addTrendline(this.state.params_obj, true);
    } else {
      this.addTrendline({}, false);
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.selectAll(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.selectAll(".x-title-text").text(value);
    } else if (obj_name === "legednSet") {
      yAxisSet[name] = value;
      d3.selectAll(".y-title-text").text(value);
    } else {
      legendSet[name] = value;
      d3.selectAll(".legend-title").text(value);
    }
    this.setState({
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      legendSet: legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      let mainTitleText = d3.selectAll(".main-title-text");
      if (type === "font") {
        themeSet["main_title_font"] = value;
        mainTitleText.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        mainTitleText.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        let xTitleText = d3.selectAll(".x-title-text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xTitleText.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xTitleText.attr("font-size", value);
        }
      } else {
        let xaxisContainer = d3.selectAll(".xaxis-container");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    } else if (obj_name == "yAxisSet") {
      if (style === "title") {
        let yTitleText = d3.selectAll(".y-title-text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yTitleText.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yTitleText.attr("font-size", value);
        }
      } else {
        let yaxisContainer = d3.selectAll(".yaxis-container");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        let legend_title = d3.selectAll(".legend-title");
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          legend_title.attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          legend_title.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".legend-text-details");
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          legend_text.attr("font-size", value);
        }
      }
    }
  };

  radioChartChange = (value, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    if (name === "isOthers") {
      const {
        backupEventsArr,
        backupSamples,
        backupDataSource_chart,
        plot_data_backup,
        margin
      } = this.state;
      if (value) {
        const legend_max_length =
          d3.max(backupEventsArr, d => {
            return d.length;
          }) *
            7 +
          15;
        const groupDetail = getGroupMethod(
          backupEventsArr.length,
          21,
          legend_max_length,
          legend_max_length
        );
        const columnLength = backupEventsArr.length;
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (columnLength <= item.all) {
              margin["right"] = item.marginRight + 10;
            }
          } else {
            if (
              columnLength > groupDetail.arr[index - 1].all &&
              columnLength <= item.all
            ) {
              margin["right"] = item.marginRight + 10;
            }
          }
        });

        this.setState(
          {
            eventsArr: backupEventsArr,
            samples: backupSamples,
            dataSource_chart: backupDataSource_chart,
            chartSet: chartSet,
            groupDetail: groupDetail
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        let backupEventsArr1 = [],
          backupSamples1 = [],
          plot_data_backup1 = [];

        backupSamples.forEach(item => {
          backupSamples1.push(item);
        });
        backupEventsArr.forEach(item => {
          backupEventsArr1.push(item);
        });

        plot_data_backup.forEach(item => {
          let arr = [];
          item.forEach(data => {
            arr.push(data);
          });
          plot_data_backup1.push(arr);
        });

        let backupDataSource_chart1 = dataConversion(plot_data_backup1);
        backupDataSource_chart1.forEach(item => {
          item.splice(backupEventsArr.indexOf("Others"), 1);
        });
        backupEventsArr1.splice(backupEventsArr.indexOf("Others"), 1);
        backupSamples1.splice(backupSamples.indexOf("Others"), 1);

        const legend_max_length =
          d3.max(backupEventsArr1, d => {
            return d.length;
          }) *
            7.5 +
          15;
        const groupDetail = getGroupMethod(
          backupEventsArr1.length,
          21,
          legend_max_length,
          legend_max_length
        );
        const columnLength = backupEventsArr1.length;
        groupDetail.arr.forEach((item, index) => {
          if (index == 0) {
            if (columnLength <= item.all) {
              margin["right"] = item.marginRight + 10;
            }
          } else {
            if (
              columnLength > groupDetail.arr[index - 1].all &&
              columnLength <= item.all
            ) {
              margin["right"] = item.marginRight + 10;
            }
          }
        });
        const max_y_arr = [];
        backupDataSource_chart1.forEach(item => {
          let sum = item.reduce((prev, item) => {
            return prev + item;
          }, 0);
          max_y_arr.push(sum);
        });
        const max_y =
          Math.floor(Math.max(...max_y_arr)) == 100
            ? Math.floor(Math.max(...max_y_arr))
            : Math.floor(Math.max(...max_y_arr)) + 2;
        this.setState(
          {
            dataSource_chart: backupDataSource_chart1,
            eventsArr: backupEventsArr1,
            samples: backupSamples1,
            chartSet: chartSet,
            max_y: max_y
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      }
    }
    if (name === "legend_pos" || name === "latin_italics") {
      if (name === "legend_pos") {
        if (value === "bottom") {
          this.state.margin.bottom = 110;
        } else {
          this.state.margin.bottom = 50;
        }
      }
      this.setState(
        {
          chartSet: chartSet
        },
        () => {
          this.drawChart(true);
        }
      );
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.selectAll(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.selectAll(".x-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xaxis-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.selectAll(".y-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yaxis-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          }
        } else {
          legendSet[name] = `#${hex}`;
          if (name == "legend_title_color") {
            d3.selectAll(".legend-title").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".legend-text-details").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          legendSet: legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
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
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    clearTimeout(this.timeOut);
    PubSub.unsubscribe(this.taxaCompositionPubSub);
  }

  drawChart = isTransition => {
    const {
      height,
      width,
      margin,
      columns_chart,
      dataSource_chart,
      samples,
      eventsArr,
      chartSet,
      themeSet,
      yAxisSet,
      xAxisSet,
      max_length,
      category_color
    } = this.state;
    this.state.margin.bottom =
      70 + (xAxisSet.x_text_rotate === "90" ? max_length * 3 : 0);

    const eventsArrReverse = [...eventsArr];
    d3.select(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "svg")
      .attr("height", height)
      .attr("width", width + margin.right);

    const offsetX = $("#svg").offset().left - $(".charts").offset().left;

    const x = d3
      .scaleBand()
      .domain(columns_chart)
      .rangeRound([margin.left, width])
      .padding(Number(chartSet.padding));
    const y = d3
      .scaleLinear()
      .domain([0, chartSet.isOthers ? 100 : this.state.max_y])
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
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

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
      .text(yAxisSet.y_title)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);

    svg
      .append("g")
      .attr("class", "x-title-container")
      .append("text")
      .attr("class", "x-title-text")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left} ${height - 30})`
      )
      .attr("text-anchor", "middle")
      .text(xAxisSet.x_title)
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    const xLines_path = svg
      .append("g")
      .attr("class", "xaxis-container")
      .attr("transform", `translate(0, ${y(0)}  )`)
      .call(d3.axisBottom(x).tickSize(3));

    d3.select(".xaxis-container").select("path").attr("stroke", "#999999");
    d3.select(".xaxis-container").selectAll("line").attr("stroke-width", "0");

    const params_other = {
      xLines_path: xLines_path
    };

    this.setState({
      params_other: params_other
    });
    this.rotateMethods(params_other, xAxisSet.x_text_rotate);

    const yLines_path = svg
      .append("g")
      .attr("class", "yaxis-container")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(
        d3
          .axisLeft(y)
          .tickFormat(d => d)
          .tickSize(3)
      );
    yLines_path
      .selectAll("text")
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font);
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
          return x(sample);
        })
        .attr("width", x.bandwidth())
        .attr("y", () => {
          return y(0);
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
            .style("left", `${Number(left_num) + x.bandwidth() + offsetX}px`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips").style("visibility", "hidden");
        });

      if (isTransition) {
        react_g_other
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return y(0) - y(d);
            } else {
              return y(sum2 - d) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      } else {
        react_g_other
          .transition()
          .duration(1000)
          .attr("y", d => {
            sum = sum + d;
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d;
            if (i === 0) {
              return y(0) - y(d);
            } else {
              return y(sum2 - d) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d;
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      }
    }

    let params_obj = {
      YSpotArr: YSpotArr,
      samples: samples,
      colorArr: colorArr,
      columns_chart: columns_chart,
      x: x,
      y: y,
      svg: svg,
      eventsArrReverse: eventsArrReverse
    };

    this.setState({
      params_obj: params_obj
    });
    //添加趋势线
    if (chartSet.style) {
      this.addTrendline(params_obj, true, isTransition);
    } else {
      this.addTrendline(params_obj, false, isTransition);
    }

    //以下是图例的生成
    svg.append("g").attr("class", "legend-container");
    this.legendMethods(chartSet.legend_pos);
  };

  legendMethods = legend_pos => {
    const {
      width,
      samples,
      eventsArr,
      chartSet,
      groupDetail,
      legend_max_length,
      legendSet,
      category_color
    } = this.state;

    let legend = d3.select(".legend-container");
    d3.select(".legend-container").selectAll("g").remove();
    if (legend_pos !== "bottom") {
      d3.select(".legend-container").attr(
        "transform",
        `translate(${width + 10},50)`
      );

      legend
        .append("g")
        .append("text")
        .attr("transform", `translate(0,-10)`)
        .text(legendSet.legend_title)
        .attr("class", "legend-title")
        .attr("fill", legendSet.legend_title_color)
        .attr("font-size", legendSet.legend_title_size)
        .attr("font-family", legendSet.legend_title_font);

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
          .attr("fill", legendSet.legend_text_color)
          .attr("font-size", legendSet.legend_text_size)
          .attr("font-family", legendSet.legend_text_font)
          .attr("font-style", chartSet.latin_italics ? "italic" : "normal");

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
            .on("mouseover", function (e) {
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
      newYSpotArrBackUp.forEach((item, index) => {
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
    const { xAxisSet } = this.state;
    const { xLines_path } = params;
    xLines_path
      .selectAll("text")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font);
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

  submitClick = () => {
    let smap = [];
    let { level, process, outsort, top, treat, resultArr } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      level: level,
      process: process,
      outsort: outsort,
      top: top,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });

    var preg = /^[0-9]+$/;
    if (!preg.exec(top) || top > 50 || top <= 0) {
      message.warn("丰度取值应该在[1,50]之间的整数");
      return;
    }

    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }

    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/taxa_composition/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      top: top,
      level: level,
      process: process,
      outsort: outsort
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
        let index = store
          .getState()
          .paramData.param_record.findIndex(
            (item, i) => item.record === res.data.rnumber
          );
        if (
          res.data.is_async ||
          (res.data.is_async !== false && index === -1)
        ) {
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>
                记录号为：{res.data.rnumber}
              </span>
            </span>
          );
        } else {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        updateing: false
      });
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/taxa_com_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          let plot_data = [...res.data.table.plot_data.dataSource];
          let plot_data1 = [],
            plot_data2 = [];
          plot_data.forEach(item => {
            let obj1 = [],
              obj2 = [];
            item.forEach(data => {
              obj1.push(data);
              obj2.push(data);
            });
            plot_data1.push(obj1);
            plot_data2.push(obj2);
          });
          let dataSource_chart = dataConversion([...plot_data1]);
          let down_table = res.data.table.down_table;
          let qzv_url;
          this.state.chartSet["isOthers"] = true;
          down_table.forEach(item => {
            if (item.down_format === "qzv") {
              qzv_url = item.down_url;
            }
          });

          const legend_max_length =
            d3.max(res.data.table.plot_data.columns, d => {
              return d.length;
            }) *
              7.5 +
            15;
          const groupDetail = getGroupMethod(
            res.data.table.plot_data.columns.length,
            21,
            legend_max_length,
            legend_max_length
          );
          const margin = this.state.margin;
          const columnLength = res.data.table.plot_data
            ? res.data.table.plot_data.columns.length
            : 0;
          groupDetail.arr.forEach((item, index) => {
            if (index == 0) {
              if (columnLength <= item.all) {
                margin["right"] = item.marginRight + 10;
              }
            } else {
              if (
                columnLength > groupDetail.arr[index - 1].all &&
                columnLength <= item.all
              ) {
                margin["right"] = item.marginRight + 10;
              }
            }
          });

          let samples_arr = res.data.table.plot_data.samples;
          let max_length = d3.max(samples_arr, d => {
            return d.length;
          });
          this.setState(
            {
              columns_chart: [...res.data.table.plot_data.samples],
              samples: [...res.data.table.plot_data.columns],
              dataSource_chart: [...dataSource_chart],
              eventsArr: [...res.data.table.plot_data.columns],
              renameArr: [...res.data.table.plot_data.samples],
              backupSamples: [...res.data.table.plot_data.columns],
              backupEventsArr: [...res.data.table.plot_data.columns],
              backupDataSource_chart: [...dataSource_chart],
              plot_data_backup: [...plot_data2],
              qzv_url: qzv_url,
              groupDetail: groupDetail,
              max_length: max_length,
              legend_max_length: legend_max_length
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        }

        let originalResponse = dataReorganization(
          res.data.table.table_data || []
        );
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            loading: false,
            reSet: true
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        this.state.message_tip = true;
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.process
      ? {}
      : {
          process: "None",
          outsort: "inc",
          top: 10,
          level: "phylum"
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
      this.setState({
        record: value
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#svg");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "分类学组成分析",
      type: type,
      size: [this.state.width + this.state.margin.right, this.state.height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(err => {
        message.error("下载失败！");
      });
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  showRename = obj => {
    this.setState(obj);
    if (obj.renameArr && obj.renameArr.length) {
      this.setState(
        {
          columns_chart: obj.renameArr,
          renameArr: obj.renameArr,
          eventsArr: [...this.state.samples]
        },
        () => {
          this.drawChart(true);
        }
      );
    }
  };

  qzvClick = () => {
    window.location.href = this.state.qzv_url;
  };

  storageButton = () => {
    const { project_id, recordValue, width, height, margin } = this.state;
    const svg = document.querySelector("#svg");
    if (svg == null) {
      message.info("存入报告失败！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        source: xml,
        prefix: "分类学组成分析",
        size: [width + margin.right, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id
    };
    this.setState({
      delGroup: value
    });
    this.sequence(params);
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

  formValueChange = (value, name) => {
    this.selectChartChange(value, "chartSet", name);
  };

  render() {
    const {
      classificationLevelOption,
      outsort,
      level,
      top,
      process,
      plainOptions,
      dataSource,
      columns,
      loading,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      updateing,
      delGroup,
      modalVisible,
      category_color,
      colorCycle,
      colorOrigin
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            formValueChange: this.formValueChange,
            colorCycle: colorCycle,
            colorOrigin: colorOrigin,
            reset: this.state.resetColor
          }}
        />
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类学组成分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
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
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      delGroup,
                      refresh: true,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      showHideRename: this.showRename,
                      rename: true,
                      qzv: true,
                      qzvClick: this.qzvClick,
                      analysisType: "diversity"
                    }}
                  />
                </div>
                <div className="project-overview-other chart-container">
                  <div className="charts">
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
                    title="各水平微生物分类单元数统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="各水平微生物分类单元数统计表"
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
                    collapseData={classificationAnalysis_data}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <SelectAnalysisComponent
                      value={level}
                      selectOptionsArr={classificationLevelOption}
                      labelName="分类水平"
                      selectChange={value => this.selectChange("level", value)}
                      isValue={true}
                    />
                    <InputAddonAnalysisComponent
                      inputValue={top}
                      inputAnalysisChange={this.inputAnalysisChange}
                      labelName="丰度取值"
                      tipContents="展示相对丰度最高的n个物种，其余物种的相对丰度合并，并归为Others。"
                      placeholder="[1,50] 正整数"
                    />
                    {/* <RadioAnalysisComponent
                      labelName="柱形排序"
                      radioValue={outsort}
                      radioList={[
                        { value: "inc", name: "按丰度升序" },
                        {
                          value: "dcr",
                          name: "按丰度降序"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "outsort")}
                      isValue={true}
                    /> */}
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={process}
                      radioList={[
                        { value: "None", name: "无处理" },
                        {
                          value: "Sepr_Avg",
                          name: "组内均值"
                        },
                        {
                          value: "Oa_Avg",
                          name: "按组总体均值"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "process")}
                      isValue={true}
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
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContent}
                            />
                          </div>
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加趋势线"
                            checked={chartSet.style}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.latin_italics}
                            labelName="物种名斜体"
                            radioChartChange={value => {
                              this.radioChartChange(value, "latin_italics");
                            }}
                          />
                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.isOthers}
                            labelName="显示others"
                            radioChartChange={value => {
                              this.radioChartChange(value, "isOthers");
                            }}
                          />
                          {/* <RadioComponent
                            radioArr={[
                              // { value: "bottom", name: "下" },
                              { value: "right", name: "右" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图注位置"
                            radioChartChange={value => {
                              this.radioChartChange(value, "legend_pos");
                            }}
                          /> */}
                          <SelectComponent
                            labelName="条形间距"
                            selectOptionsArr={[
                              "0.1",
                              "0.2",
                              "0.3",
                              "0.4",
                              "0.5",
                              "0.6"
                            ]}
                            value={chartSet.padding}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "padding"
                              )
                            }
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="文本样式"
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "themeSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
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
                          isRotate={true}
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
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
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
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          isValue={true}
                          inputValue={legendSet.legend_title}
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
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

export default ClassificationAnalysis;
