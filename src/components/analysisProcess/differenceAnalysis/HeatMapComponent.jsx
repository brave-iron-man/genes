import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { history } from "../../../App";
import { Tabs, Icon, Collapse, message, Checkbox, Slider, Input } from "antd";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { heatMapComponent_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import {
  SelectAnalysisComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  SelectIconColumnComponent,
  SelectIconComponent,
  CheckboxComponent,
  IconFoldComponent,
  RadioComponent,
  heatMapColor,
  valueArr,
  heatMapcoloArr,
  coloArr
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  dataJsonMethod,
  stripscript,
  getGroupMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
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
const long_chapter = "5_comparison/5.2_heatmap";
const chapter = "heatmap";

class HeatMapComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",
      loading: false,
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      scaleOptions: [
        {
          name: "无",
          value: "none"
        },
        {
          name: "log10",
          value: "log10"
        },
        {
          name: "row",
          value: "row"
        },
        {
          name: "column",
          value: "column"
        }
      ],
      levelOptions: [
        {
          name: "phylum",
          value: "phylum"
        },
        {
          name: "class",
          value: "class"
        },
        {
          name: "order",
          value: "order"
        },
        {
          name: "family",
          value: "family"
        },
        {
          name: "genus",
          value: "genus"
        },
        {
          name: "species",
          value: "species"
        }
      ],

      clustering_method_options: [
        {
          name: "none",
          value: "none"
        },
        {
          name: "ward.D",
          value: "ward.D"
        },
        {
          name: "ward.D2",
          value: "ward.D2"
        },
        {
          name: "single",
          value: "single"
        },
        {
          name: "complete",
          value: "complete"
        },
        {
          name: "average",
          value: "average"
        },
        {
          name: "mcquitty",
          value: "mcquitty"
        },
        {
          name: "median",
          value: "median"
        },
        {
          name: "centroid",
          value: "centroid"
        }
      ],
      clustering_options: [
        {
          name: "无",
          value: "none"
        },
        {
          name: "按行聚类",
          value: "cols"
        },
        {
          name: "按列聚类",
          value: "rows"
        },
        {
          name: "按行列聚类",
          value: "cols_rows"
        }
      ],
      chartSet: {
        color_name: "first_color",
        column_color_name: "first_color",
        add_grid: true,
        isGroup: true,
        clustering: "cols_rows",
        latin_italics: true,
        species_tree: true,
        sample_tree: true,
        height_coe: 2,
        width_coe: 2
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_color: "#000000",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial"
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
        legend_text_color: "#000000",
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: "12",
        legend_text_color2: "#000000"
      },
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      TopN: 20,
      group: "F",
      scale: "row",
      clustering_method_cols: "average",
      clustering_method_rows: "average",
      level: "genus",
      treat: "",
      resultArr: [],
      record: "",
      width: 0,
      height: 0,
      margin: {
        top: 70,
        left: 50,
        bottom: 50,
        right: 0
      },
      gridSizeHeight: 0,
      gridSizeWidth: 0,
      backup_xLines: [],
      backup_yLines: [],
      analysisVisible: false,
      groupHeight: 20,
      treeDepth_num: 10, //树状图的每层深度
      heatMapData: [],
      colJSON: [],
      rowJSON: [],
      groupArr: [],
      uniqueArr: [],
      xLines: [],
      yLines: [],
      xSelectedArr: [],
      ySelectedArr: [],
      isFold: false,
      reSet: false,
      renameArr: [],
      renameVisible: false,
      updateing: false,
      max_length: 0,
      group_max_length: 0,
      max_x_length: 0,
      delGroup: "",

      category_color: [],
      category_color_group: [],
      modalVisible: false,
      modalVisible_group: false,
      colorCycle: false,
      colorOrigin: [],
      old_obj1: {},
      old_obj2: {}
    };
    this.timer = null;
  }

  componentDidMount() {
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
    this.heatmapPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    });
    window.addEventListener("resize", () => {
      this.resizeChange();
    });
  }

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    const height_other = document.getElementById("project-overview-other");
    if (resize_node) {
      const {
        margin,
        yLines,
        xLines,
        uniqueArr,
        max_length,
        category_color,
        category_color_group,
        chartSet,
        old_obj1,
        old_obj2
      } = this.state;
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth !== null && clientHeight !== null) {
        if (!this.state.message_tip) {
          const legend_max_length =
            d3.max(uniqueArr, d => {
              return d.length;
            }) *
              8 +
            45;
          const groupDetail = getGroupMethod(
            uniqueArr.length,
            15,
            legend_max_length,
            legend_max_length
          );

          if (
            category_color.length == 0 ||
            name == "color_name" ||
            this.state.uploadRender == "re"
          ) {
            let category_color1 = [
              { name: "lower", color: "", selected: true },
              { name: "middle", color: "", selected: false },
              { name: "high", color: "", selected: false }
            ];
            const backup_data = [...heatMapColor[chartSet.color_name]];
            category_color1.forEach((item, index) => {
              item.color = backup_data[index];
            });

            let color_arr = heatMapColor[chartSet.color_name];
            const old_data1 = getOldMethod(
              category_color1,
              old_obj1,
              color_arr,
              chartSet.color_name
            );

            this.setState(
              {
                category_color: category_color1,
                resetColor: true,
                old_obj1: old_data1
              },
              () => {
                this.setState({
                  resetColor: false
                });
              }
            );
          }

          if (
            category_color_group.length == 0 ||
            name == "column_color_name" ||
            this.state.uploadRender == "re"
          ) {
            let color = valueArr[chartSet.column_color_name];
            let backup_color = [...valueArr[chartSet.column_color_name]];
            groupDetail.arr.forEach((item, index) => {
              if (index >= 2) {
                color = color.concat(backup_color);
              }
            });

            let category_color_group1 = [];
            uniqueArr.forEach((item, index) => {
              let obj = {};
              obj.name = item;
              obj.color = color[index];
              if (index == 0) {
                obj["selected"] = true;
              } else {
                obj["selected"] = false;
              }
              category_color_group1.push(obj);
            });

            let color_arr = valueArr[chartSet.column_color_name];
            const old_data2 = getOldMethod(
              category_color_group1,
              old_obj2,
              color_arr,
              chartSet.column_color_name
            );

            this.setState(
              {
                category_color_group: category_color_group1,
                resetColor_group: true,
                old_obj2: old_data2
              },
              () => {
                this.setState({
                  resetColor_group: false
                });
              }
            );
          }

          const columnLength = uniqueArr.length;
          groupDetail.arr.forEach((item, index) => {
            if (index == 0) {
              if (columnLength <= item.all) {
                margin["right"] = item.marginRight + max_length * 8 + 50;
              }
            } else {
              if (
                columnLength > groupDetail.arr[index - 1].all &&
                columnLength <= item.all
              ) {
                margin["right"] = item.marginRight + max_length * 8 + 50;
              }
            }
          });
          this.state.margin.bottom = this.state.max_x_length * 10 + 20;
          this.setState(
            {
              width: Number.parseInt(
                clientWidth * (chartSet.width_coe / 100) * xLines.length +
                  margin.left +
                  margin.right
              ),
              height:
                height_other.offsetHeight >
                Number.parseInt(
                  clientWidth * (chartSet.height_coe / 100) * yLines.length +
                    margin.top +
                    margin.bottom
                )
                  ? height_other.offsetHeight - margin.bottom
                  : Number.parseInt(
                      clientWidth *
                        (chartSet.height_coe / 100) *
                        yLines.length +
                        margin.top +
                        margin.bottom
                    ),
              gridSizeHeight: Number.parseInt(
                clientWidth * (chartSet.height_coe / 100)
              ),
              gridSizeWidth: Number.parseInt(
                clientWidth * (chartSet.width_coe / 100)
              ),
              groupDetail: groupDetail,
              legend_max_length: legend_max_length
            },
            () => {
              this.createHeatMap();
            }
          );
        }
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
    const new_columns = [],
      columns_backend = this.state.columns_backend;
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

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = value => {
    this.setState({
      TopN: value
    });
  };

  radioChange = value => {
    this.setState({
      group: value
    });
  };

  onChangeCheck = (value, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    this.createHeatMap();
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      this.resizeChange(name);
      this.setState({
        chartSet: chartSet
      });
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet: chartSet
    });
    if (value) {
      d3.selectAll(".rect-container")
        .selectAll("rect")
        .style("stroke-width", "0.7px");
    } else {
      d3.selectAll(".rect-container")
        .selectAll("rect")
        .style("stroke-width", "0px");
    }
  };

  checkboxChartChangeGroup = value => {
    const chartSet = this.state.chartSet;
    chartSet["isGroup"] = value;
    this.setState(
      {
        chartSet: chartSet,
        groupHeight: value ? 20 : -2,
        disabled: value ? false : true
      },
      () => {
        this.createHeatMap();
      }
    );
  };

  transparencyChange = (value, name) => {
    const chartSet = this.state.chartSet;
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

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, legendSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.selectAll(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xaxis-title-container")
        .selectAll("text")
        .text(xAxisSet.x_title);
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
      d3.select(".yaxis-title-container")
        .selectAll("text")
        .text(yAxisSet.y_title);
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
      d3.select(".legend-title").text(value);
    } else {
      legendSet[name] = value;
      d3.select(".legend-group-detail").text(value);
    }
    this.setState({
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      themeSet: themeSet,
      legendSet: legendSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, legendSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        d3.selectAll(".main-title-text").attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        d3.selectAll(".main-title-text").attr("font-size", value);
      }
    } else if (obj_name == "xAxisSet") {
      if (style === "title") {
        let xTitleText = d3.select(".xaxis-title-container").selectAll("text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xTitleText.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xTitleText.attr("font-size", value);
        }
      } else {
        let xLabel = d3.select(".xLabels-container").selectAll("text");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xLabel.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xLabel.attr("font-size", value);
        }
      }
    } else if (obj_name == "yAxisSet") {
      if (style === "title") {
        let yTitleText = d3.select(".yaxis-title-container").selectAll("text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yTitleText.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yTitleText.attr("font-size", value);
        }
      } else {
        let yLabel = d3.select(".yLabels-container").selectAll("text");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yLabel.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yLabel.attr("font-size", value);
        }
      }
    } else if (obj_name === "legendSet") {
      if (style === "title") {
        let legend_title_text = d3.select(".legend-title");
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          legend_title_text.attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          legend_title_text.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".legend-text");
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          legend_text.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        let legend_title_text = d3.select(".legend-group-detail");
        if (type === "font") {
          legendSet["legend_title_font2"] = value;
          legend_title_text.attr("font-family", value);
        } else {
          legendSet["legend_title_size2"] = value;
          legend_title_text.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".group-text-detail");
        if (type === "font") {
          legendSet["legend_text_font2"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size2"] = value;
          legend_text.attr("font-size", value);
        }
      }
    }
  };

  radioChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["latin_italics"] = value;
    this.setState({
      chartSet: chartSet
    });
    d3.selectAll(".yLabels-container")
      .selectAll("text")
      .attr("font-style", value ? "italic" : "normal");
  };

  bindColpickMethods = (type, obj_name, name, tip) => {
    const obj = this.state;
    const { themeSet, legendSet, xAxisSet, yAxisSet } = this.state;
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
          let xTitleText = d3
            .select(".xaxis-title-container")
            .selectAll("text");
          let xLabel = d3.select(".xLabels-container").selectAll("text");
          if (name === "x_title_color") {
            xTitleText.attr("fill", `#${hex}`);
          } else {
            xLabel.attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          let yTitleText = d3
            .select(".yaxis-title-container")
            .selectAll("text");
          let yLabel = d3.select(".yLabels-container").selectAll("text");
          if (name === "y_title_color") {
            yTitleText.attr("fill", `#${hex}`);
          } else {
            yLabel.attr("fill", `#${hex}`);
          }
        } else {
          legendSet[name] = `#${hex}`;
          if (tip === "F") {
            legendSet[name] = `#${hex}`;
            if (name === "legend_title_color2") {
              d3.select(".legend-group-detail").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".group-text-detail").attr("fill", `#${hex}`);
            }
          } else {
            if (name === "legend_title_color") {
              d3.select(".legend-title").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".legend-text").attr("fill", `#${hex}`);
            }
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
        this.bindColpickMethods(
          "#color-button-legend-text2",
          "legendSet",
          "legend_text_color2",
          "F"
        );
        this.bindColpickMethods(
          "#color-button-legend-title2",
          "legendSet",
          "legend_title_color2",
          "F"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.heatmapPubSub);
  }

  createHeatMap = () => {
    var that = this;
    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSizeWidth,
      gridSizeHeight,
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
      legendSet,
      groupDetail,
      legend_max_length,
      category_color_group,
      category_color
    } = this.state;

    this.state.backup_xLines = [];
    this.state.backup_yLines = [];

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

    if (chartSet.clustering === "cols") {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = 0 + this.state.groupHeight + 2;
    } else if (chartSet.clustering === "rows") {
      toRight = 0;
      toBottom = xLines_depthNum * treeDepth_num + this.state.groupHeight + 2;
    } else if (chartSet.clustering === "none") {
      toRight = 0;
      toBottom = 0 + this.state.groupHeight + 2;
    } else {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = xLines_depthNum * treeDepth_num + this.state.groupHeight + 2;
    }

    this.setState({
      toRight: toRight,
      toBottom: toBottom
    });

    /*
     正式绘图 
    */
    const colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width + toRight)
      .attr("height", height + toBottom);

    const offsetX =
      $("#heatmap_chart").offset().left - $(".charts").offset().left;
    svg
      .append("g")
      .attr("class", "yLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".yLabels")
      .data(yLines)
      .enter()
      .append("text")
      .attr("class", d => {
        return `y-${stripscript(d)}`;
      })
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(${xLines.length * gridSizeWidth + 5 + toRight},${
          i * gridSizeHeight + gridSizeHeight / 2 + toBottom + 5
        })`;
      })
      .attr("text-anchor", "start")
      .attr("font-style", chartSet.latin_italics ? "italic" : "normal")
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-family", yAxisSet.y_text_font)
      .attr("font-size", yAxisSet.y_text_size + "px");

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
        return `translate(${
          i * gridSizeWidth + 5 + gridSizeWidth / 2 + toRight
        },${yLines.length * gridSizeHeight + 6 + toBottom})rotate(-90)`;
      })
      .attr("text-anchor", "end")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-family", xAxisSet.x_text_font)
      .attr("font-size", xAxisSet.x_text_size + "px");
    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, d => {
        return d.value;
      }),
      this.state.scale == "row" || this.state.scale == "column"
        ? 0
        : d3.median(heatMapData, d => {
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

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".rect")
      .data(heatMapData)
      .enter()
      .append("rect")
      .attr("class", d => {
        return `xLines${Number.parseInt(
          xLines.indexOf(d.hour) * gridSizeWidth + toRight
        )} yLines${Number.parseInt(
          yLines.indexOf(d.day) * gridSizeHeight + toBottom
        )}`;
      })
      .attr("x", d => {
        return Number.parseInt(
          xLines.indexOf(d.hour) * gridSizeWidth + toRight
        );
      })
      .attr("y", d => {
        return Number.parseInt(
          yLines.indexOf(d.day) * gridSizeHeight + toBottom
        );
      })
      .attr("id", d => {
        return d.value;
      })
      .attr("width", gridSizeWidth)
      .attr("height", gridSizeHeight)
      .style("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "0.4");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "0.4");
        d3.select(".tips-content")
          .style("display", "block")
          .style(
            "left",
            (xLines.indexOf(e.hour) + 1) * gridSizeWidth +
              toRight +
              margin.left +
              offsetX +
              "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSizeHeight +
              toBottom +
              margin.top +
              "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(
          that.state.renameArr[xLines.indexOf(e.hour)]
        );
        d3.select(".value-tips").text(e.value);
        d3.select(`.x-${stripscript(e.hour)}`).attr("fill", "red");
        d3.select(`.y-${stripscript(e.day)}`).attr("fill", "red");
      })
      .on("mouseout", function (e) {
        d3.select(".tips-content").style("display", "none");
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "1");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "1");

        !that.state.xSelectedArr.includes(e.hour) &&
          d3.selectAll(`.x-${stripscript(e.hour)}`).attr("fill", "black");

        !that.state.ySelectedArr.includes(e.day) &&
          d3.selectAll(`.y-${stripscript(e.day)}`).attr("fill", "black");
      })
      .style("fill", d => {
        return colorScale(d.value);
      })
      .style("stroke", "#fefefe")
      .style("stroke-width", chartSet.add_grid ? "0.7px" : "0px")
      .style("opacity", 0.2)
      .transition()
      .duration(1500)
      .style("opacity", 1);

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSizeWidth * xLines.length +
          toRight +
          this.state.max_length * 8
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
        } ${height + toBottom})`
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
      .style("display", this.state.chartSet.isGroup ? "block" : "none");

    group_container
      .selectAll(".group-rect")
      .data(newGroup)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x * gridSizeWidth + toRight;
      })
      .attr("y", toBottom - this.state.groupHeight)
      .attr("width", d => {
        return d.w * gridSizeWidth;
      })
      .attr("height", this.state.groupHeight - 3)
      .style("fill", d => {
        return category_color_group[d.group].color;
      });

    const group_legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSizeWidth * xLines.length +
          toRight +
          50 +
          this.state.max_length * 8
        },${margin.top + toBottom})`
      )
      .style("display", this.state.chartSet.isGroup ? "block" : "none");

    for (let i = 0; i < uniqueArr.length; i++) {
      let rect_details = group_legend_container
        .append("rect")
        .attr("class", "rect-group")
        .attr("height", 20)
        .attr("width", 20)
        .style("fill", category_color_group[i].color)
        .attr("transform", `translate(0,10)`);

      let text_details = group_legend_container
        .append("text")
        .text(uniqueArr[i])
        .attr("text-anchor", "start")
        .attr("fill", legendSet.legend_text_color2)
        .attr("font-size", legendSet.legend_text_size2)
        .attr("font-family", legendSet.legend_title_font2)
        .attr("transform", `translate(0,10)`);

      if (groupDetail.group == 1) {
        rect_details
          .attr("x", () => {
            return 0;
          })
          .attr("y", () => {
            return 20 * i;
          });

        text_details
          .attr("x", () => {
            return 25;
          })
          .attr("y", () => {
            return 20 * i + 15;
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
                  return 20 * i;
                });
              text_details
                .attr("x", () => {
                  return 25;
                })
                .attr("y", () => {
                  return 20 * i + 15;
                });
            }
          } else {
            if (i <= item.all - 1 && i > groupDetail.arr[index - 1].all - 1) {
              rect_details
                .attr("x", () => {
                  return index * legend_max_length;
                })
                .attr("y", () => {
                  return 20 * (i - groupDetail.arr[index - 1].all);
                });
              text_details
                .attr("x", () => {
                  return index * legend_max_length + 25;
                })
                .attr("y", () => {
                  return 20 * (i - groupDetail.arr[index - 1].all) + 15;
                });
            }
          }
        });
      }
    }

    group_legend_container
      .append("text")
      .attr("class", "legend-group-detail")
      .text(legendSet.legend_title2)
      .attr("x", 12)
      .attr("y", 0)
      .attr("text-anchor", "middle")
      .attr("fill", legendSet.legend_title_color2)
      .attr("font-size", legendSet.legend_title_size2)
      .attr("font-family", legendSet.legend_title_font2);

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
          item.y = 2;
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
        num: gridSizeWidth / 2 + i * gridSizeWidth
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
          item.y = item.depth * treeDepth_num;
        }
      } else {
        item.y = xLines_depthNum * treeDepth_num;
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

    if (this.state.clustering_method_cols !== "none") {
      if (chartSet.sample_tree) {
        _portraitFunLine.attr("d", this.portraitFunLine);
      }
    }

    if (this.state.clustering_method_rows !== "none") {
      if (chartSet.species_tree) {
        _transverseFunLine.attr("d", this.transverseFunLine);
      }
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
      treeDepth_num = this.state.treeDepth_num;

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

  /*
  
  */

  submitClick = () => {
    let smap = [];
    let {
      level,
      TopN,
      group,
      scale,
      clustering_method_cols,
      clustering_method_rows,
      treat,
      resultArr
    } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      level: level,
      TopN: TopN,
      group: group,
      scale: scale,
      clustering_method_cols: clustering_method_cols,
      clustering_method_rows: clustering_method_rows,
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
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }

    let groups = [],
      allSample = [];
    resultArr.forEach(item => {
      if (item.status) {
        groups.push(item.group);
        item.list.forEach(data => {
          if (data.status) {
            allSample.push(data.value);
          }
        });
      }
    });

    if (groups.length < 1) {
      message.warn("分组数必须≥1");
      return false;
    }

    if (allSample.length < 3) {
      message.warn("总样本数必须≥3");
      return false;
    }

    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/heatmap/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      clustering_method_cols: clustering_method_cols,
      clustering_method_rows: clustering_method_rows,
      TopN: parseInt(TopN),
      level: level,
      group: group,
      scale: scale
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
            recordValue: res.data.rnumber,
            updateing: false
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
    handleFetchPostJson("imdiv/heatmap_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let dataJson = res.data.table;
        let originalResponse = dataJson.topn
          ? dataReorganization(dataJson.topn)
          : dataReorganization([]);
        if (dataJson.messages) {
          message.warning(dataJson.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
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
          let chartSet = this.state.chartSet;
          chartSet["isGroup"] = data.groupArr.length == 0 ? false : true;
          this.state.margin.bottom = max_x_length * 10 + 20;
          this.setState(
            {
              checkDisabled: data.groupArr.length == 0 ? true : false,
              disabled: data.groupArr.length == 0 ? true : false,
              chartSet: chartSet,
              yLines: data.yLabel,
              xLines: data.xLabel,
              renameArr: data.xLabel,
              heatMapData: data.heatMapData,
              colJSON: data.colJSON,
              rowJSON: data.rowJSON,
              groupArr: data.groupArr,
              uniqueArr: data.uniqueArr,
              max_length: max_length,
              max_x_length: max_x_length,
              group_max_length: group_max_length,
              uploadRender: "re"
            },
            () => {
              this.timer = setTimeout(() => {
                this.resizeChange();
                this.state.uploadRender = "";
              }, 500);
            }
          );
        }

        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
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
      this.setState({
        loading: false
      });
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.scale
      ? {}
      : {
          TopN: 20,
          group: "F",
          scale: "row",
          clustering_method_cols: "average",
          clustering_method_rows: "average",
          level: "genus"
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
      this.setState(
        {
          record: value
        },
        () => {
          this.sequence(params);
        }
      );
    }
    this.setState(
      {
        activeKey: "2",
        recordValue: value
      },
      () => {
        this.sequence(params);
      }
    );
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#heatmap_chart");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "物种组成热图",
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
      .catch(err => {
        message.error("下载失败！");
      });
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    if (!this.state.message_tip) {
      this.resizeChange();
    }
  };

  showRename = obj => {
    this.setState(obj);
    if (obj.renameArr && obj.renameArr.length) {
      let newXlinesArr = [];
      let xLines = this.state.xLines;

      obj.renameArr.forEach((item, index) => {
        let obj = {};
        obj["old"] = xLines[index];
        obj["new"] = item;
        newXlinesArr.push(obj);
      });

      d3.selectAll(".xLabels-container").selectAll("text").remove();

      d3.selectAll(".xLabels-container")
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
          return `translate(${
            i * this.state.gridSizeWidth +
            5 +
            this.state.gridSizeWidth / 2 +
            this.state.toRight
          },${
            this.state.yLines.length * this.state.gridSizeHeight +
            6 +
            this.state.toBottom
          })rotate(-90)`;
        })
        .attr("text-anchor", "end")
        .attr("fill", "#000000")
        .attr("font-family", "Arial")
        .attr("font-size", "12px");
      this.setState({
        renameArr: obj.renameArr
      });
    }
  };

  storageButton = () => {
    const {
      project_id,
      recordValue,
      width,
      height,
      toRight,
      toBottom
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
      args_info: {
        source: xml,
        prefix: "物种组成热图",
        size: [width + toRight, height + toBottom]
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
    this.setState(
      {
        delGroup: value
      },
      () => {
        this.sequence(params);
      }
    );
  };

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true
    });
  };

  handleCancel_group = () => {
    this.setState({
      modalVisible_group: false
    });
  };

  handleOk_group = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.column_color_name = old_obj.color_name;
    this.setState(
      {
        modalVisible_group: false,
        category_color_group: old_obj.category_color,
        old_obj2: old_obj,
        chartSet: chartSet
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        old_obj1: old_obj,
        modalVisible: false,
        category_color: old_obj.category_color
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      TopN,
      scaleOptions,
      scale,
      group,
      level,
      levelOptions,
      clustering_method_cols,
      clustering_method_rows,
      clustering_method_options,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      newPlan,
      recordValue,
      columns,
      plainOptions,
      dataSource,
      loading,
      renameVisible,
      renameArr,
      updateing,
      legendSet,
      delGroup,

      category_color,
      category_color_group,
      modalVisible,
      modalVisible_group,
      old_obj1,
      old_obj2,
      resetColor
    } = this.state;

    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj1
          }}
        />

        <ColorModalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.column_color_name,
            reset: this.state.resetColor_group,
            old_obj: old_obj2
          }}
        />

        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="物种组成热图"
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
                      analysisType: "diversity"
                    }}
                  />
                </div>
                <div
                  className="project-overview-other chart-container"
                  id="project-overview-other"
                >
                  <div className="charts"></div>
                  <div className="tips-content">
                    <div>
                      <span>样品</span>
                      <span className="hour-tips"></span>
                    </div>
                    <div>
                      <span>物种</span>
                      <span className="data-tips"></span>
                    </div>
                    <div>
                      <span>数值</span>
                      <span className="value-tips"></span>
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
                    title="分类单元丰度表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={this.state.reSet}
                    dataSource={dataSource}
                    columns={columns}
                    fileName="分类单元丰度表"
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
                  <CollapseComponent collapseData={heatMapComponent_data} />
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
                      selectOptionsArr={levelOptions}
                      labelName="分类水平"
                      selectChange={value => this.selectChange("level", value)}
                      isValue={true}
                    />
                    <InputAddonAnalysisComponent
                      inputValue={TopN}
                      inputAnalysisChange={this.inputAnalysisChange}
                      labelName="物种数目"
                    />
                    <SelectAnalysisComponent
                      value={clustering_method_cols}
                      selectOptionsArr={clustering_method_options}
                      labelName="样本聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method_cols", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={clustering_method_rows}
                      selectOptionsArr={clustering_method_options}
                      labelName="物种聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method_rows", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={scale}
                      selectOptionsArr={scaleOptions}
                      labelName="标准化处理"
                      selectChange={value => this.selectChange("scale", value)}
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={group}
                      radioList={[
                        { value: "F", name: "无" },
                        {
                          value: "T",
                          name: "按组内样本求均值"
                        }
                      ]}
                      radioChange={this.radioChange}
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
                            <SelectIconComponent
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
                            labelName="样品分组"
                            checkboxName="显示样品分组"
                            checked={chartSet.isGroup}
                            checkboxChartChange={this.checkboxChartChangeGroup}
                            disabled={this.state.checkDisabled}
                          />
                          <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.column_color_name}
                              isValue={true}
                              labelName="分组颜色"
                              disabled={this.state.disabled}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "column_color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContentGroup}
                            />
                          </div>

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <div className="form-details">
                            <span className="form-label">显示聚类树</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "species_tree"
                                  )
                                }
                                disabled={
                                  clustering_method_rows === "none"
                                    ? true
                                    : false
                                }
                                checked={chartSet.species_tree}
                              >
                                物种
                              </Checkbox>
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "sample_tree"
                                  )
                                }
                                disabled={
                                  clustering_method_cols === "none"
                                    ? true
                                    : false
                                }
                                checked={chartSet.sample_tree}
                              >
                                样品
                              </Checkbox>
                            </div>
                          </div>

                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.latin_italics}
                            labelName="拉丁文斜体"
                            radioChartChange={this.radioChartChange}
                          />

                          <div
                            className="form-details"
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <span className="form-label">单元格宽度</span>
                            <div className="form-element">
                              <Slider
                                min={1}
                                max={10}
                                step={0.5}
                                value={chartSet.width_coe}
                                onChange={value =>
                                  this.transparencyChange(value, "width_coe")
                                }
                                style={{
                                  width: 220,
                                  margin: 0
                                }}
                              />
                            </div>
                          </div>
                          <div
                            className="form-details"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              padding: 0,
                              position: "relative",
                              top: "-10px"
                            }}
                          >
                            <span className="form-label"></span>
                            <div
                              className="form-element"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                fontWeight: 300
                              }}
                            >
                              <span>1</span>
                              <Input
                                style={{
                                  width: "52px",
                                  marginLeft: "75px",
                                  marginRight: "75px",
                                  textAlign: "center"
                                }}
                                disabled={true}
                                value={chartSet.width_coe}
                              />
                              <span>10</span>
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <span className="form-label">单元格高度</span>
                            <div className="form-element">
                              <Slider
                                min={1}
                                max={10}
                                step={0.5}
                                value={chartSet.height_coe}
                                onChange={value =>
                                  this.transparencyChange(value, "height_coe")
                                }
                                style={{
                                  width: 220,
                                  margin: 0
                                }}
                              />
                            </div>
                          </div>

                          <div
                            className="form-details"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              padding: 0,
                              position: "relative",
                              top: "-10px"
                            }}
                          >
                            <span className="form-label"></span>
                            <div
                              className="form-element"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                fontWeight: 300
                              }}
                            >
                              <span>1</span>
                              <Input
                                style={{
                                  width: "52px",
                                  marginLeft: "75px",
                                  marginRight: "75px",
                                  textAlign: "center"
                                }}
                                disabled={true}
                                value={chartSet.height_coe}
                              />
                              <span>10</span>
                            </div>
                          </div>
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
                          modalTitle="丰度图例"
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
                          modalTitle="丰度图例标签"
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

                        <TitleModalComponent
                          modalTitle="分组图例"
                          bg_color={legendSet.legend_title_color2}
                          color_button={"color-button-legend-title2"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet2",
                              "legend_title2"
                            )
                          }
                          isValue={true}
                          inputValue={legendSet.legend_title2}
                          fontsizeValue={legendSet.legend_title_size2}
                          fontValue={legendSet.legend_title_font2}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet2",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="分组图例标签"
                          bg_color={legendSet.legend_text_color2}
                          color_button={"color-button-legend-text2"}
                          type="tag"
                          fontsizeValue={legendSet.legend_text_size2}
                          fontValue={legendSet.legend_text_font2}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet2",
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
export default HeatMapComponent;
