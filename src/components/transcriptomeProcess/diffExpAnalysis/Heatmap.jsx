import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, Checkbox, message, Spin } from "antd";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  removeColPickMethod,
  dataJsonMethod,
  stripscript,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
} from "../../../utils/tableMethods";
import { heatmap_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  ColpickComponent,
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  IconFoldComponent,
  SelectIconComponent,
  SelectComponent,
  heatMapColor,
  valueArr,
  InputAnalysisComponent,
  SelectIconColumnComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";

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

const long_chapter = "5_diffExp/5.4_heatmap";

class Heatmap extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      chartSet: {
        color_name: "first_color",
        group_color: "first_color",
        type: "0",
        clustering: "cols_rows",
        show_group: "0",
        latin_italics: false,
        show_name: "cols_rows",
        text_color: "#000000",
        number: false
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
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

      width: 0,
      height: 0,
      margin: {
        top: 50,
        left: 60,
        bottom: 0,
        right: 0
      },
      gridSize: 0,
      backup_xLines: [],
      backup_yLines: [],
      groupHeight: 20,
      treeDepth_num: 1, //树状图的每层深度
      heatMapData: [],
      colJSON: [],
      rowJSON: [],
      groupArr: [],
      uniqueArr: [],
      xLines: [],
      yLines: [],
      xSelectedArr: [],
      ySelectedArr: [],
      max_length: 0,
      max_x_length: 0,
      group_max_length: 0,
      renameArr: [],
      is_group: false,
      isFold: false,

      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      xls_url: "",

      recordValue: "origin",
      newPlan: true,
      renameVisible: false,
      renameArr: [],
      refresh: true,
      treat: "",
      treat_detail: [],

      FC: "",
      sigMethod: "",
      sigLevel: "",
      base_record: "",
      recordArr: [],

      scale: "none",
      group: false,
      clustering_method_rows: "complete",
      clustering_method_rows_option: ["none", "single", "complete", "average"],
      clustering_method_cols: "complete",
      clustering_method_cols_option: ["none", "single", "complete", "average"],
      clustering_distance_rows: "euclidean",
      clustering_distance_rows_option: ["euclidean", "manhattan"],
      clustering_distance_cols: "euclidean",
      clustering_distance_cols_option: ["euclidean", "manhattan"]
    };
  }

  componentDidMount() {
    this.sequence({ project_id: this.state.project_id });
    this.getDetailList();
  }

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
          FC: res.data.record_list[0] ? res.data.record_list[0].FC : "",
          sigLevel: res.data.record_list[0]
            ? res.data.record_list[0].sigLevel
            : "",
          sigMethod: res.data.record_list[0]
            ? res.data.record_list[0].sigMethod
            : "",
          treat_detail: res.data.record_list[0]
            ? res.data.record_list[0].treat_detail
            : []
        });
      } else {
        message.error(res.data.message);
      }
    });
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });

    this.resizeChange(0.02);
  };

  resizeChange = gride => {
    const resize_node = document.getElementById("left-process-content-heatmap");
    if (resize_node) {
      const { margin, yLines, xLines } = this.state;
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.margin.right =
          this.state.max_length * 10 + this.state.group_max_length * 16 + 100;
        this.state.margin.bottom = this.state.max_x_length * 10 + 20;
        this.state.width = Number.parseInt(
          clientWidth * gride * xLines.length + margin.left + margin.right
        );
        this.state.height = Number.parseInt(
          ((clientWidth * gride) / 10) * yLines.length +
            margin.top +
            margin.bottom
        );
        this.state.gridSize = Number.parseInt(clientWidth * gride);
        this.drawChart();
      }
    }
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    this.drawChart();
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    if (name === "type") {
      chartSet[name] = value ? "1" : "0";
    } else if (name === "show_group") {
      chartSet[name] = value ? "1" : "0";
    } else {
      chartSet[name] = value;
    }
    if (name === "show_group") {
      this.setState(
        {
          chartSet: chartSet,
          groupHeight: value ? 20 : -2,
          disabled: chartSet.show_group === "1" ? false : true
        },
        () => {
          if (name === "type" || name === "show_group") {
            this.drawChart();
          } else {
            d3.selectAll(".chartSet-text").attr(
              "visibility",
              value ? "visible" : "hidden"
            );
          }
        }
      );
    } else {
      this.setState(
        {
          chartSet: chartSet
        },
        () => {
          if (name === "type" || name === "show_group") {
            this.drawChart();
          } else {
            d3.selectAll(".chartSet-text").attr(
              "visibility",
              value ? "visible" : "hidden"
            );
          }
        }
      );
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xaxis-title").text(value);
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
      d3.select(".yaxis-title").text(value);
    } else {
      legendSet[name] = value;
      d3.select(".legend-title").text(value);
    }
    this.setState({
      themeSet: themeSet,
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      legendSet: legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      let main_title_text = d3.select(".main-title-text");
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
          main_title_text.attr("font-family", value);
        } else {
          themeSet["main_title_size"] = value;
          main_title_text.attr("font-size", value);
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        let xAxis_title_text = d3.select(".xaxis-title");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xAxis_title_text.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xAxis_title_text.attr("font-size", value);
        }
      } else {
        let xAxis_text = d3.select(".xLabels-container").selectAll("text");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xAxis_text.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xAxis_text.attr("font-size", value);
        }
      }
    } else if (obj_name === "yAxisSet") {
      if (style === "title") {
        let yAxis_title_text = d3.select(".yaxis-title");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yAxis_title_text.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yAxis_title_text.attr("font-size", value);
        }
      } else {
        let yAxis_text = d3.select(".yLabels-container").selectAll("text");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yAxis_text.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yAxis_text.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          d3.select(".legend-title").attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          d3.select(".legend-title").attr("font-size", value);
        }
      } else {
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          d3.selectAll(".legend-text").attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          d3.selectAll(".legend-text").attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet, chartSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".xaxis-title").attr("fill", `#${hex}`);
          } else {
            d3.select(".xLabels-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".yaxis-title").attr("fill", `#${hex}`);
          } else {
            d3.select(".yLabels-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          }
        } else if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          d3.selectAll(".chartSet-text").attr("fill", `#${hex}`);
        } else {
          legendSet[name] = `#${hex}`;
          if (name === "legend_title_color") {
            d3.select(".legend-title").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".legend-text").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          legendSet: legendSet,
          chartSet: chartSet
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
        this.bindColpickMethods(
          "#color-sub-button",
          "themeSet",
          "subtitle_color"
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

    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "text_color"
        );
      });
    }
  };
  componentWillUnmount() {
    removeColPickMethod();
  }

  drawChart = () => {
    var that = this;
    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSize,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      heatMapData,
      colJSON,
      rowJSON,
      groupArr,
      uniqueArr,
      treeDepth_num,
      legendSet
    } = this.state;

    let treeDepth_num2 = 10;

    this.state.backup_xLines = [];
    this.state.backup_yLines = [];
    let gridSizeHeight = gridSize / 10;
    /*
      横向树状图所需要的变量
    */
    const yLines_treeRoot = d3.hierarchy(rowJSON !== null ? rowJSON : []);
    d3.tree(yLines_treeRoot);
    //nodes
    const yLines_nodes = yLines_treeRoot.descendants();
    //links
    const yLines_links = yLines_treeRoot.links();
    const yLines_depthArr = [];
    let yLines_depthNum,
      i1 = 0,
      yLines_new_depthArr,
      toRight = 0;
    yLines_nodes.forEach(item => {
      yLines_depthArr.push(item.depth);
    });
    yLines_depthNum = yLines_treeRoot.height;
    /*
      纵向树状图所需要的变量 
     */
    const xLines_treeRoot = d3.hierarchy(colJSON !== null ? colJSON : []);
    d3.tree(xLines_treeRoot);
    //nodes
    const xLines_nodes = xLines_treeRoot.descendants();
    //links
    const xLines_links = xLines_treeRoot.links();
    const xLines_depthArr = [];
    let xLines_depthNum,
      i2 = 0,
      xLines_new_depthArr,
      toBottom = 0;
    xLines_nodes.forEach(item => {
      xLines_depthArr.push(item.depth);
    });
    xLines_depthNum = xLines_treeRoot.height;

    if (chartSet.clustering === "rows") {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = 0 + this.state.groupHeight + 2;
    } else if (chartSet.clustering === "cols") {
      toRight = 0;
      toBottom = xLines_depthNum * treeDepth_num2 + this.state.groupHeight + 2;
    } else if (chartSet.clustering === "none") {
      toRight = 0;
      toBottom = 0 + this.state.groupHeight + 2;
    } else {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = xLines_depthNum * treeDepth_num2 + this.state.groupHeight + 2;
    }

    this.setState({
      toRight: toRight,
      toBottom: toBottom
    });

    /*
     正式绘图 
    */
    const colors = heatMapColor[chartSet.color_name];

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width + toRight)
      .attr("height", height + toBottom);

    const offsetX =
      $("#heatmap_chart").offset().left - $(".charts").offset().left;

    // svg
    //   .append("g")
    //   .attr("class", "yLabels-container")
    //   .attr("transform", `translate(${margin.left},${margin.top})`)
    //   .selectAll(".yLabels")
    //   .data(yLines)
    //   .enter()
    //   .append("text")
    //   .attr("class", d => {
    //     return `y-${stripscript(d)}`;
    //   })
    //   .text(d => {
    //     return d;
    //   })
    //   .attr("transform", (d, i) => {
    //     ///////////////////////////////这是一个方案asdhaskjdgasjhkdgajhsdga
    //     return `translate(${xLines.length * gridSize + 5 + toRight},${
    //       i * gridSizeHeight + gridSizeHeight / 2 + toBottom + 5
    //     })`;
    //   })
    //   .attr("text-anchor", "start")
    //   .attr("fill", yAxisSet.y_text_color)
    //   .attr("font-style", chartSet.latin_italics ? "italic" : "normal")
    //   .attr("font-family", yAxisSet.y_text_font)
    //   .attr("font-size", yAxisSet.y_text_size + "px")
    //   .attr(
    //     "opacity",
    //     chartSet.show_name === "rows" || chartSet.show_name === "cols_rows"
    //       ? "1"
    //       : "0"
    //   );

    let newXlinesArr = [];
    this.state.renameArr.forEach((item, index) => {
      let obj = {};
      obj["old"] = xLines[index];
      obj["new"] = item;
      newXlinesArr.push(obj);
    });

    svg
      .append("g")
      .attr("class", "xLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".xLabels")
      .data(newXlinesArr)
      .enter()
      .append("text")
      .attr("class", d => {
        return `x-${stripscript(d.old)}`;
      })
      .text(d => {
        return d.new;
      })
      .attr("transform", (d, i) => {
        return `translate(${i * gridSize + 5 + gridSize / 2 + toRight},${
          yLines.length * gridSizeHeight + 6 + toBottom
        })rotate(-90)`;
      })
      .attr("text-anchor", "end")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-family", xAxisSet.x_text_font)
      .attr("font-size", xAxisSet.x_text_size + "px")
      .attr(
        "opacity",
        chartSet.show_name === "cols" || chartSet.show_name === "cols_rows"
          ? "1"
          : "0"
      );

    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, d => {
        return d.value;
      }),
      // // this.state.scale == "row" || this.state.scale == "column"
      // //   ?
      // 0,
      d3.median(heatMapData, d => {
        return d.value;
      }),
      d3.max(heatMapData, d => {
        return d.value;
      })
    ];

    const data_tip_backup = [];
    data_tip.map(item => {
      data_tip_backup.push(item.toFixed(2));
    });

    const colorScale = d3.scaleLinear().domain(data_tip_backup).range(colors);

    heatMapData.sort((a, b) => {
      return a.value - b.value;
    });

    const rect_container = svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    for (let i = 0; i < heatMapData.length; i++) {
      const rect_details = rect_container
        .append("g")
        .attr("class", "rect-details")
        .attr(
          "hour_length",
          `${xLines.indexOf(heatMapData[i].hour) * gridSize + toRight}`
        )
        .attr(
          "day_length",
          `${yLines.indexOf(heatMapData[i].day) * gridSizeHeight + toBottom}`
        )
        .attr("hour", `${heatMapData[i].hour}`)
        .attr("day", `${heatMapData[i].day}`)
        .attr("value", heatMapData[i].value);
      // .on("mouseover", function () {
      //   let self = d3.select(this);
      //   const hour = self.attr("hour"),
      //     day = self.attr("day"),
      //     value = self.attr("value"),
      //     hour_length = Number.parseInt(self.attr("hour_length")),
      //     day_length = Number.parseInt(self.attr("day_length"));

      //   d3.selectAll(`.xLines${hour_length}`).style("opacity", "0.4");
      //   d3.selectAll(`.yLines${day_length}`).style("opacity", "0.4");

      //   d3.select(".tips-content")
      //     .style("display", "block")
      //     .style(
      //       "left",
      //       (xLines.indexOf(hour) + 1) * gridSize +
      //         toRight +
      //         margin.left +
      //         offsetX +
      //         "px"
      //     )
      //     .style(
      //       "top",
      //       (yLines.indexOf(day) + 1) * gridSize +
      //         toBottom +
      //         margin.top +
      //         "px"
      //     );
      //   d3.select(".data-tips").text(day);
      //   d3.select(".hour-tips").text(
      //     that.state.renameArr[xLines.indexOf(hour)]
      //   );
      //   d3.select(".value-tips").text(value);
      //   d3.select(`.x-${stripscript(hour)}`).attr("fill", "red");
      //   d3.select(`.y-${stripscript(day)}`).attr("fill", "red");
      // })
      // .on("mouseout", function () {
      //   let self = d3.select(this);
      //   const hour_length = Number.parseInt(self.attr("hour_length")),
      //     day_length = Number.parseInt(self.attr("day_length")),
      //     hour = self.attr("hour"),
      //     day = self.attr("day");

      //   d3.select(".tips-content").style("display", "none");
      //   d3.selectAll(`.xLines${hour_length}`).style("opacity", "1");
      //   d3.selectAll(`.yLines${day_length}`).style("opacity", "1");

      //   !that.state.xSelectedArr.includes(hour) &&
      //     d3.selectAll(`.x-${stripscript(hour)}`).attr("fill", "black");

      //   !that.state.ySelectedArr.includes(day) &&
      //     d3.selectAll(`.y-${stripscript(day)}`).attr("fill", "black");
      // });

      rect_details
        .append("rect")
        .attr(
          "class",
          `xLines${Number.parseInt(
            xLines.indexOf(heatMapData[i].hour) * gridSize + toRight
          )} yLines${Number.parseInt(
            yLines.indexOf(heatMapData[i].day) * gridSizeHeight + toBottom
          )}`
        )
        .attr(
          "x",
          Number.parseInt(
            xLines.indexOf(heatMapData[i].hour) * gridSize + toRight
          )
        )
        .attr(
          "y",
          Number.parseInt(
            yLines.indexOf(heatMapData[i].day) * gridSizeHeight + toBottom
          )
        )
        .attr("id", heatMapData[i].value)
        .attr("width", gridSize)
        .attr("height", gridSizeHeight)
        .style("cursor", "pointer")
        .style("fill", colorScale(heatMapData[i].value))
        .style("stroke", "#fefefe")
        .style("stroke-width", chartSet.type === "1" ? "0.7px" : "0px");
      // .style("opacity", 0.2)
      // .transition()
      // .duration(1500)
      // .style("opacity", 1);

      rect_details
        .append("text")
        .attr("class", "chartSet-text")
        .attr(
          "x",
          Number.parseInt(
            xLines.indexOf(heatMapData[i].hour) * gridSize +
              toRight +
              gridSize / 2
          )
        )
        .attr(
          "y",
          Number.parseInt(
            yLines.indexOf(heatMapData[i].day) * gridSizeHeight +
              toBottom +
              gridSizeHeight / 2 +
              5
          )
        )
        .text(heatMapData[i].value.toFixed(4))
        .attr("text-anchor", "middle")
        .attr("cursor", "pointer")
        .attr("fill", chartSet.text_color)
        .attr("font-family", "Arial")
        .attr("font-size", "10px")
        .attr("visibility", chartSet.number ? "visible" : "hidden");
    }

    // svg
    //   .append("g")
    //   .attr("class", "rect-container")
    //   .attr("transform", `translate(${margin.left},${margin.top})`)
    //   .selectAll(".rect")
    //   .data(heatMapData)
    //   .enter()
    //   .append("rect")
    //   .attr("class", d => {
    //     return `xLines${Number.parseInt(
    //       xLines.indexOf(d.hour) * gridSize + toRight
    //     )} yLines${Number.parseInt(
    //       yLines.indexOf(d.day) * gridSize + toBottom
    //     )} rect-details-item`;
    //   })
    //   .attr("x", d => {
    //     return Number.parseInt(xLines.indexOf(d.hour) * gridSize + toRight);
    //   })
    //   .attr("y", d => {
    //     return Number.parseInt(yLines.indexOf(d.day) * gridSize + toBottom);
    //   })
    //   .attr("id", d => {
    //     return d.value;
    //   })
    //   .attr("width", gridSize)
    //   .attr("height", gridSize)
    //   .style("cursor", "pointer")
    //   .on("mouseover", function (e) {
    //     d3.selectAll(
    //       `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
    //     ).style("opacity", "0.4");
    //     d3.selectAll(
    //       `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
    //     ).style("opacity", "0.4");
    //     d3.select(".tips-content")
    //       .style("display", "block")
    //       .style(
    //         "left",
    //         (xLines.indexOf(e.hour) + 1) * gridSize +
    //           toRight +
    //           margin.left +
    //           offsetX +
    //           "px"
    //       )
    //       .style(
    //         "top",
    //         (yLines.indexOf(e.day) + 1) * gridSize +
    //           toBottom +
    //           margin.top +
    //           "px"
    //       );
    //     d3.select(".data-tips").text(e.day);
    //     d3.select(".hour-tips").text(
    //       that.state.renameArr[xLines.indexOf(e.hour)]
    //     );
    //     d3.select(".value-tips").text(e.value);
    //     d3.select(`.x-${stripscript(e.hour)}`).attr("fill", "red");
    //     d3.select(`.y-${stripscript(e.day)}`).attr("fill", "red");
    //   })
    //   .on("mouseout", function (e) {
    //     d3.select(".tips-content").style("display", "none");
    //     d3.selectAll(
    //       `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
    //     ).style("opacity", "1");
    //     d3.selectAll(
    //       `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
    //     ).style("opacity", "1");

    //     !that.state.xSelectedArr.includes(e.hour) &&
    //       d3
    //         .selectAll(`.x-${stripscript(e.hour)}`)
    //         .attr("fill", xAxisSet.x_text_color);

    //     !that.state.ySelectedArr.includes(e.day) &&
    //       d3
    //         .selectAll(`.y-${stripscript(e.day)}`)
    //         .attr("fill", yAxisSet.y_text_color);
    //   })
    //   .style("fill", d => {
    //     return colorScale(d.value);
    //   })
    //   .style("stroke", "#fefefe")
    //   .style("stroke-width", chartSet.type === "1" ? "0.7px" : "0px")
    //   .style("opacity", 0.2)
    //   .transition()
    //   .duration(1500)
    //   .style("opacity", 1);

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSize * xLines.length +
          toRight +
          this.state.max_length * 10 +
          20
        },${margin.top + toBottom})`
      );

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .attr("x", -5)
      .attr("y", 5)
      .attr("class", "legend-title")
      .text(legendSet.legend_title)
      .attr("fill", legendSet.legend_title_color)
      .attr("font-family", legendSet.legend_title_font)
      .attr("font-size", legendSet.legend_title_size);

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
      .selectAll(".ledend_text")
      .data(data_tip_backup)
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
      .attr("fill", legendSet.legend_text_color)
      .attr("font-size", legendSet.legend_text_size)
      .attr("font-family", legendSet.legend_text_font);

    const newGroup = [];
    let nums = 0;
    groupArr.forEach(item => {
      let obj = {
        x: 0,
        w: 0,
        group: 0
      };
      obj.x = nums;
      nums += item.data.length;
      obj.w = item.data.length;
      obj.group = item.groupIndex;
      newGroup.push(obj);
    });

    const group_container = svg
      .append("g")
      .attr("class", "group-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .style(
        "display",
        this.state.chartSet.show_group === "1" ? "block" : "none"
      );

    group_container
      .selectAll(".group-rect")
      .data(newGroup)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x * gridSize + toRight;
      })
      .attr("y", toBottom - this.state.groupHeight)
      .attr("width", d => {
        return d.w * gridSize;
      })
      .attr(
        "height",
        this.state.chartSet.show_group === "1" ? this.state.groupHeight - 3 : 0
      )
      .style("fill", d => {
        return valueArr[chartSet.group_color][d.group];
      });

    const group_legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSize * xLines.length +
          toRight +
          50 +
          this.state.max_length * 10 +
          20
        },${margin.top + toBottom})`
      )
      .style(
        "display",
        this.state.chartSet.show_group === "1" ? "block" : "none"
      );

    group_legend_container
      .selectAll(".rect-group")
      .data(uniqueArr)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => {
        return i * 20 + 10;
      })
      .attr("height", 20)
      .attr("width", 20)
      .style("fill", (d, i) => {
        return valueArr[chartSet.group_color][i];
      });

    group_legend_container
      .append("text")
      .attr("class", "legend-group-detail")
      .text(legendSet.legend_title2)
      .attr("x", 12)
      .attr("y", 4)
      .attr("text-anchor", "middle")
      .attr("fill", legendSet.legend_title_color2)
      .attr("font-size", legendSet.legend_title_size2)
      .attr("font-family", legendSet.legend_title_font2);

    const group_text_container = group_legend_container
      .append("g")
      .attr("class", "group-text");
    group_text_container
      .selectAll(".text-group")
      .data(uniqueArr)
      .enter()
      .append("text")
      .attr("class", "group-text-detail")
      .text(d => {
        return d;
      })
      .attr("y", (d, i) => {
        return i * 20 + 20 / 2 + 15;
      })
      .attr("x", 20 + 5)
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_text_color2)
      .attr("font-size", legendSet.legend_text_size2)
      .attr("font-family", legendSet.legend_title_font2);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr(
        "transform",
        `translate(${
          (width - margin.left - margin.right) / 2 + toRight + margin.left
        } 25)`
      )
      .attr("text-anchor", "middle")
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size + "px")
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    svg
      .append("g")
      .attr("class", "xaxis-title-container")
      .append("text")
      .attr("class", "xaxis-title")
      .attr(
        "transform",
        `translate(${
          (width - margin.left - margin.right) / 2 + margin.left + toRight
        } ${height + toBottom - 40})`
      )
      .attr("text-anchor", "middle")
      .text(xAxisSet.x_title)
      .attr("font-size", xAxisSet.x_title_size + "px")
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    svg
      .append("g")
      .attr("class", "yaxis-title-container")
      .append("text")
      .attr("class", "yaxis-title")
      .attr(
        "transform",
        `translate(${10} ${
          (height - margin.top - margin.bottom) / 2 + margin.top + toBottom
        }) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yAxisSet.y_title)
      .attr("font-size", yAxisSet.y_title_size + "px")
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);
    /*
    
  
  横向树状图

  
  */

    let yLines_num = [];
    for (let i = 0; i < yLines.length; i++) {
      yLines_num.push({
        name: yLines[i],
        num: gridSizeHeight / 2 + i * gridSizeHeight
      });
    }

    yLines_new_depthArr = Array.from(new Set(yLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const transverse_tree = svg
      .append("g")
      .attr("class", "transverse")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    transverse_tree.selectAll(".transverse").data(yLines_nodes, d => {
      return d.id || (d.id = ++i1);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(yLines_nodes);

    //树的深度每层乘以一定的系数
    for (let i = 0; i < yLines_nodes.length; i++) {
      let item = yLines_nodes[i];
      this.state.backup_yLines.push({
        id: "yLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 1;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * treeDepth_num;
        }
      } else {
        item.y = yLines_depthNum * treeDepth_num;
      }
    }

    const outsideArr1 = [];
    function getOutsideArr1(obj) {
      if (obj !== undefined) {
        for (let i = 0; i < obj.length; i++) {
          let item = obj[i];
          if (item.children) {
            getOutsideArr1(item.children);
          } else {
            outsideArr1.push(item.name);
          }
        }
      }
    }
    if (rowJSON !== null) {
      getOutsideArr1(rowJSON.children);
    }

    const outsideX1 = [];
    for (let i = 0; i < outsideArr1.length; i++) {
      let item = outsideArr1[i];
      for (let j = 0; j < yLines_num.length; j++) {
        let data = yLines_num[j];
        if (item === data.name) {
          outsideX1.push({
            name: item,
            x: data.num + toBottom
          });
        }
      }
    }

    for (let i = 0; i < yLines_nodes.length; i++) {
      let item = yLines_nodes[i];
      for (let j = 0; j < outsideX1.length; j++) {
        let data = outsideX1[j];
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      }
    }

    for (let i = 0; i < yLines_new_depthArr.length; i++) {
      let data = yLines_new_depthArr[i];
      for (let j = 0; j < yLines_nodes.length; j++) {
        let item = yLines_nodes[j];
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _transverseFunLine = transverse_tree
      .selectAll("path.links")
      .data(yLines_links, d => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `yLines_${d.target.id}`;
      })
      .attr("class", "links")
      .style("cursor", "pointer")
      .style("fill", "none")
      .style("stroke", "#333333")
      .style("stroke-width", "2px")
      .on("click", function () {
        const self = this;
        that.mouseOperation(yLines_nodes, self, "yLines");
      });

    /**
     *
     *
     *
     * 纵向树状图
     */

    let xLines_num = [];
    for (let i = 0; i < xLines.length; i++) {
      xLines_num.push({
        name: xLines[i],
        num: gridSize / 2 + i * gridSize
      });
    }

    xLines_new_depthArr = Array.from(new Set(xLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const portrait_tree = svg
      .append("g")
      .attr("class", "portrait")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    portrait_tree.selectAll(".portrait").data(xLines_nodes, d => {
      return d.id || (d.id = ++i2);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(xLines_nodes);

    //树的深度每层乘以一定的系数
    for (let i = 0; i < xLines_nodes.length; i++) {
      let item = xLines_nodes[i];
      this.state.backup_xLines.push({
        id: "xLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 2;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * treeDepth_num2;
        }
      } else {
        item.y = xLines_depthNum * treeDepth_num2;
      }
    }

    const outsideArr2 = [];
    function getOutsideArr2(obj) {
      if (obj !== undefined) {
        for (let i = 0; i < obj.length; i++) {
          let item = obj[i];
          if (item.children) {
            getOutsideArr2(item.children);
          } else {
            outsideArr2.push(item.name);
          }
        }
      }
    }

    if (colJSON !== null) {
      getOutsideArr2(colJSON.children);
    }

    const outsideX2 = [];
    for (let i = 0; i < outsideArr2.length; i++) {
      let item = outsideArr2[i];
      for (let j = 0; j < xLines_num.length; j++) {
        let data = xLines_num[j];
        if (item === data.name) {
          outsideX2.push({
            name: item,
            x: data.num + toRight
          });
        }
      }
    }

    for (let i = 0; i < xLines_nodes.length; i++) {
      let item = xLines_nodes[i];
      for (let j = 0; j < outsideX2.length; j++) {
        let data = outsideX2[j];
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      }
    }

    for (let i = 0; i < xLines_new_depthArr.length; i++) {
      let data = xLines_new_depthArr[i];
      for (let j = 0; j < xLines_nodes.length; j++) {
        let item = xLines_nodes[j];
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _portraitFunLine = portrait_tree
      .selectAll("path.links")
      .data(xLines_links, d => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `xLines_${d.target.id}`;
      })
      .attr("class", "links")
      .style("cursor", "pointer")
      .style("fill", "none")
      .style("stroke", "#333333")
      .style("stroke-width", "2px")
      .on("click", function () {
        const self = this;
        that.mouseOperation(xLines_nodes, self, "xLines");
      });

    if (chartSet.clustering === "cols" || chartSet.clustering === "cols_rows") {
      _portraitFunLine.attr("d", this.portraitFunLine);
    }

    if (chartSet.clustering === "rows" || chartSet.clustering === "cols_rows") {
      _transverseFunLine.attr("d", this.transverseFunLine);
    }
  };

  mouseOperation = (nodes_arr, self, lines_tip) => {
    const now_id_item = nodes_arr.filter(items => {
      return `${lines_tip}_${items.id}` === d3.select(self).attr("id");
    })[0];
    const id_arr = [],
      all_arr = [],
      selectedX = [],
      selectedY = [];
    this.getAllChildrenMethod(now_id_item.parent, id_arr, lines_tip);
    this.state.backup_xLines.forEach(item => {
      if (item.isClick) {
        selectedX.push(item);
      }
    });

    this.state.backup_yLines.forEach(item => {
      if (item.isClick) {
        selectedY.push(item);
      }
    });

    if (lines_tip === "xLines") {
      let isSame = this.arrMethod(selectedX, id_arr);
      id_arr.forEach(item => {
        this.state.backup_xLines.forEach(data => {
          if (id_arr.length === selectedX.length && isSame) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    } else {
      let isSamey = this.arrMethod(selectedY, id_arr);
      id_arr.forEach(item => {
        this.state.backup_yLines.forEach(data => {
          if (id_arr.length === selectedY.length && isSamey) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    }

    nodes_arr.forEach(item => {
      all_arr.push({
        id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
        name: item.data.name
      });
    });

    const set = id_arr.map(item => {
      return item.id;
    });
    const resArr = all_arr.filter(item => !set.includes(item.id));
    resArr.forEach(item => {
      item["isClick"] = false;
    });

    let { xSelectedArr, ySelectedArr } = this.state;
    if (lines_tip === "xLines") {
      xSelectedArr.length = 0;
    } else {
      ySelectedArr.length = 0;
    }

    id_arr.forEach(item => {
      if (lines_tip === "xLines") {
        if (item.isClick) {
          xSelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          xSelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      } else {
        if (item.isClick) {
          ySelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          ySelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      }
    });

    this.setState({
      xSelectedArr: [...new Set(xSelectedArr)],
      ySelectedArr: [...new Set(ySelectedArr)]
    });

    this.state.xLines.forEach(item => {
      xSelectedArr.includes(item)
        ? d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "black");
    });

    this.state.yLines.forEach(item => {
      ySelectedArr.includes(item)
        ? d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "black");
    });

    resArr.forEach(item => {
      d3.select(`#${item.id}`).style("stroke", "#333333");
    });
  };

  //判断数组是否相同
  arrMethod = (arr1, arr2) => {
    const new_arr1 = [],
      new_arr2 = [];
    arr1.forEach(item => {
      new_arr1.push(item.id);
    });
    arr2.forEach(item => {
      new_arr2.push(item.id);
    });
    if (new_arr1.sort().toString() === new_arr2.sort().toString()) {
      return true;
    } else {
      return false;
    }
  };

  getAllChildrenMethod = (obj, id_arr, lines_tip) => {
    if (Object.prototype.toString.call(obj) === "[object Array]") {
      obj.forEach(item => {
        id_arr.push({
          id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
          name: item.data.name,
          isClick: false
        });
        if (item.children) {
          this.getAllChildrenMethod(item.children, id_arr, lines_tip);
        }
      });
    } else {
      if (obj.children) {
        this.getAllChildrenMethod(obj.children, id_arr, lines_tip);
      }
    }
  };

  signMethod = arr => {
    arr.forEach(item => {
      if (item.children) {
        this.signMethod(item.children);
        item.children.forEach(d => {
          if (d.depth > 1 && d.children) {
            d.parent.children.forEach(data => {
              data["isChildren"] = true;
            });
          }
        });
      }
    });
  };

  transverseFunLine = obj => {
    //路径 根据节点坐标绘制path的路径
    const s = obj.source,
      t = obj.target,
      treeDepth_num = this.state.treeDepth_num;
    if (t.isChildren) {
      return `M${s.y},${s.x}L${s.y + treeDepth_num},${s.x}L${
        s.y + treeDepth_num
      },${t.x}L${t.y},${t.x}`;
    } else {
      return `M${s.y},${s.x}L${s.y + (t.y - s.y) / 2},${s.x}L${
        s.y + (t.y - s.y) / 2
      },${t.x}L${t.y},${t.x}`;
    }
  };

  portraitFunLine = obj => {
    //路径 根据节点坐标绘制path的路径
    const s = obj.source,
      t = obj.target,
      treeDepth_num = 10; //treeDepth_num2;

    if (t.isChildren) {
      return `M${s.x},${s.y}L${s.x},${s.y + treeDepth_num}L${t.x},${
        s.y + treeDepth_num
      }L${t.x},${t.y}`;
    } else {
      return `M${s.x},${s.y}L${s.x},${s.y + (t.y - s.y) / 2}L${t.x},${
        s.y + (t.y - s.y) / 2
      }L${t.x},${t.y}`;
    }
  };

  exportFile = type => {
    const svg = document.querySelector("#heatmap_chart");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "聚类分析",
      type: type,
      size: [
        this.state.width + this.state.toRight,
        this.state.height + this.state.toBottom
      ]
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
      let { record_list, FC, sigLevel, sigMethod, treat_detail } = this.state;
      record_list.forEach(item => {
        if (value === item.record) {
          FC = item.FC;
          sigLevel = item.sigLevel;
          sigMethod = item.sigMethod;
          treat_detail = item.treat_detail;
        }
      });
      this.setState({
        treat_detail: treat_detail,
        FC: FC,
        sigLevel: sigLevel,
        sigMethod: sigMethod,
        [name]: value
      });
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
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
    this.sequence(params);
  };

  submitClick = () => {
    let {
      FC,
      sigMethod,
      sigLevel,
      scale,
      group,
      clustering_method_rows,
      clustering_distance_rows,
      clustering_method_cols,
      clustering_distance_cols,
      base_record,
      project_id,
      treat_detail
    } = this.state;

    let planValue = "",
      groupArr = [],
      smap = [];

    let type = Object.prototype.toString.call(treat_detail);

    if (type === "[object Array]") {
      let keys = Object.keys(treat_detail[0]);
      let newArr = treat_detail[0][keys[0]];
      let groupArrOther = [];
      newArr.forEach(item => {
        let obj = {};
        obj["list"] = [];
        obj["group"] = Object.keys(item)[0];
        obj["status"] = true;
        groupArrOther.push(obj);
        item[Object.keys(item)[0]].forEach((items, index) => {
          let objs = {};
          objs["value"] = items;
          objs["status"] = true;
          obj["list"].push(objs);
        });
      });
      planValue = keys[0];
      groupArr = groupArrOther;
    } else {
      planValue = treat_detail.treat;
      groupArr = treat_detail.arr;
    }

    groupArr.forEach(item => {
      if (item.status) {
        item.list.forEach(data => {
          if (data.status) {
            smap.push(data.value);
          }
        });
      }
    });

    let jmap = {
      treat: planValue,
      arr: groupArr,
      base_record: base_record
    };

    this.setState({
      updateing: true
    });
    handleFetchPostJson("trans/heatmap/", {
      project_id: project_id,
      treat: planValue,
      smap: smap,
      jmap: jmap,
      FC: FC,
      sigMethod: sigMethod,
      sigLevel: sigLevel,
      scale: scale,
      group: group,
      clustering_method_rows: clustering_method_rows,
      clustering_distance_rows: clustering_distance_rows,
      clustering_method_cols: clustering_method_cols,
      clustering_distance_cols: clustering_distance_cols,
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
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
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
    handleFetchPostJson("trans/heatmap_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let resource = res.data.res.json_data;
        let response = res.data;
        let dataJson = resource;
        let data;
        if (dataJson.grouporder) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }
        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach(item => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach(item => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, d => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, d => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, d => {
          return d.group.length;
        });
        this.state.margin.right = max_length * 10 + group_max_length * 16 + 100;
        this.state.margin.bottom = max_x_length * 10 + 20;
        let chartSet = this.state.chartSet;
        chartSet["show_group"] = dataJson.group.length == 0 ? "0" : "1";

        const table_data = res.data.res.heatmap_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            disabled: dataJson.group.length == 0 ? true : false,
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            xls_url: res.data.res.heatmap_file.down_link || "",
            yLines: data.yLabel,
            xLines: data.xLabel,
            heatMapData: data.heatMapData,
            colJSON: data.colJSON,
            rowJSON: data.rowJSON,
            groupArr: data.groupArr,
            uniqueArr: data.uniqueArr,
            max_length: max_length,
            max_x_length: max_x_length,
            group_max_length: group_max_length,
            renameArr: data.xLabel,
            chartSet: chartSet,
            is_group: dataJson.group.length == 0 ? true : false,
            groupHeight: dataJson.group.length == 0 ? -2 : 20,

            isSpin: false,

            FC: response.FC,
            base_record:
              response.base_record === null ? "origin" : response.base_record,
            clustering_distance_cols: response.clustering_distance_cols,
            clustering_distance_rows: response.clustering_distance_rows,
            clustering_method_cols: response.clustering_method_cols,
            clustering_method_rows: response.clustering_method_rows,
            group: response.group,
            scale: response.scale,
            sigLevel: response.sigLevel,
            sigMethod: response.sigMethod,
            treat_detail: response.treat_detail
          },
          () => {
            this.setState({
              reSet: false
            });
            this.resizeChange(0.02);
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  storageButton = () => {
    const {
      project_id,
      recordValue,
      height,
      width,
      toBottom,
      toRight
    } = this.state;
    const svg = document.querySelector("#heatmap_chart");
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
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "heatmap",
        size: [width + toRight, height + toBottom]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      plainOptions,
      dataSource,
      columns,
      loading,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,

      scale,
      group,
      clustering_method_rows,
      clustering_method_rows_option,
      clustering_method_cols,
      clustering_method_cols_option,
      clustering_distance_rows,
      clustering_distance_rows_option,
      clustering_distance_cols,
      clustering_distance_cols_option,

      sigLevel,
      sigMethod,
      base_record,
      FC,
      recordArr,
      treat_detail,

      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      refresh,
      updateing,
      isSpin
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="聚类分析"
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content-heatmap"
          >
            {/* <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            /> */}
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
                      refresh: refresh,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: "TRheatmap",
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false,
                      reload: () => {
                        this.sequence(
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
                </div>
                <div className="project-overview-other chart-container">
                  {isSpin ? (
                    <div
                      className="charts"
                      style={{ paddingTop: "25%" }}
                      key="chart1"
                    >
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <div key="chart2">
                      <div className="charts"></div>
                      <div className="tips-content">
                        <div>
                          <span>X: </span>
                          <span className="hour-tips"></span>
                        </div>
                        <div>
                          <span>Y: </span>
                          <span className="data-tips"></span>
                        </div>
                        <div>
                          <span>value: </span>
                          <span className="value-tips"></span>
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
                    title="聚类分析统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="聚类分析统计表"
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
                    collapseData={heatmap_data}
                    isTrans={true}
                  />
                </div>
                <div
                  style={{
                    marginTop: "10px",
                    marginLeft: "20px",
                    fontSize: "15px",
                    color: "red"
                  }}
                >
                  请优先使用“聚类分析(优化版)”此节不再提供分析功能，2021年1月1号将下线。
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

                    <AnalysisSetComponentNotDiff treat_detail={treat_detail} />

                    <SelectAnalysisComponent
                      value={sigMethod}
                      labelName="显著性检验"
                      selectOptionsArr={[]}
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={sigLevel}
                      labelName="显著性水平"
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={FC}
                      labelName="差异倍数"
                      isDisabled={true}
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={group}
                      radioList={[
                        { value: false, name: "无" },
                        {
                          value: true,
                          name: "按组求均值"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "group")}
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={clustering_method_rows}
                      selectOptionsArr={clustering_method_rows_option}
                      labelName="基因聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method_rows", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={clustering_method_cols}
                      selectOptionsArr={clustering_method_cols_option}
                      labelName="样品聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method_cols", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={clustering_distance_rows}
                      selectOptionsArr={clustering_distance_rows_option}
                      labelName="基因距离算法"
                      selectChange={value =>
                        this.selectChange("clustering_distance_rows", value)
                      }
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={clustering_distance_cols}
                      selectOptionsArr={clustering_distance_cols_option}
                      labelName="样品距离算法"
                      selectChange={value =>
                        this.selectChange("clustering_distance_cols", value)
                      }
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="标准化"
                      radioValue={scale}
                      radioList={[
                        { value: "none", name: "none" },
                        {
                          value: "log10",
                          name: "log10"
                        },
                        {
                          value: "row",
                          name: "row"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "scale")}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {/* {updateing ? ( */}
                  <div
                    className="form-content-button"
                    style={{ background: "#ddd" }}
                  >
                    运行
                  </div>
                  {/* ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )} */}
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
                          <SelectIconComponent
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

                          {/* <ColpickComponent
                            bg_color={chartSet.text_color}
                            color_button={"color-button-chartSet"}
                            label_name="数值颜色"
                          /> */}
                          <div className="form-details">
                            <span className="form-label">图表样式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(e.target.checked, "type")
                                }
                                checked={chartSet.type === "1" ? true : false}
                                disabled
                              >
                                添加网格线
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(e.target.checked, "number")
                                }
                                checked={chartSet.number}
                                disabled
                              >
                                显示数值
                              </Checkbox>
                            </div>
                          </div>

                          <div className="form-details">
                            <span className="form-label"></span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "show_group"
                                  )
                                }
                                checked={
                                  chartSet.show_group === "1" ? true : false
                                }
                                // disabled={true}
                              >
                                显示分组
                              </Checkbox>
                            </div>
                          </div>

                          <SelectIconColumnComponent
                            value={chartSet.group_color}
                            labelName="分组颜色"
                            disabled={this.state.disabled}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "group_color"
                              )
                            }
                          />

                          <SelectComponent
                            labelName="聚类方式"
                            selectOptionsArr={[
                              { name: "行列", value: "cols_rows" },
                              { name: "列", value: "cols" },
                              { name: "行", value: "rows" },
                              { name: "无", value: "none" }
                            ]}
                            value={chartSet.clustering}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "clustering"
                              )
                            }
                            // disabled={true}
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
export default Heatmap;
