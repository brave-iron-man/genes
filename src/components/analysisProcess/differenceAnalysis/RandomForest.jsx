import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import {
  Tabs,
  Icon,
  Collapse,
  message,
  Menu,
  Dropdown,
  Tooltip,
  Slider,
  Input
} from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  dataStochasticMethod,
  stripscript,
  getOldMethod
} from "../../../utils/tableMethods";
import {
  SelectAnalysisComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  SelectIconComponent,
  CheckboxComponent,
  ColpickComponent,
  IconFoldComponent,
  RadioComponent,
  heatMapColor,
  heatMapcoloArr
} from "../../common/analysisCommon/FormComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import $ from "jquery";
import { stochasticAnalysis_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { history } from "../../../App";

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

const flatArr = [
  {
    name: "随机森林分析特征重要性表",
    type: "topn"
  },
  {
    name: "样本分组预测正误表",
    type: "pred"
  }
];
const long_chapter = "5_comparison/5.7_randomforest";
const chapter = "randomforest";

class RandomForest extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      classificationLevelOptions: [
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
        },
        {
          name: "ASV_OTU",
          value: "otu"
        }
      ],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",
      loading: false,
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
          name: "col",
          value: "col"
        }
      ],
      chartSet: {
        color_name: "first_color",
        add_grid: true,
        bar_color: "#c4c4cc",
        latin_italics: true,
        height_coe: 2,
        width_coe: 2
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      recordValue: "origin",
      newPlan: true,
      treat: "",
      resultArr: [],
      activeKey: "1",
      level: "otu",
      TopN: 20,
      group: false,
      // group: "F",
      scale: "row",
      record: "",
      width: 0,
      height: 0,
      margin: {
        top: 40,
        left: 150,
        bottom: 100,
        right: 220
      },
      rect_W: 0,
      gridSize_H: 0,
      gridSize_W: 0,
      xLines: [],
      yLines: [],
      importanceData: [],
      heatMapData: [],
      analysisVisible: false,
      isFold: false,
      reSet: false,
      renameArr: [],
      renameVisible: false,
      tab: "topn",
      table_data: {},
      table_title: "随机森林分析特征重要性表",
      delGroup: "",
      category_color: [],
      modalVisible: false,
      old_obj: {}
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
    this.randomforestPubSub = PubSub.subscribe(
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
    window.addEventListener("resize", () => {
      this.resizeChange();
    });
  }

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const {
        margin,
        yLines,
        xLines,
        chartSet,
        category_color,
        old_obj
      } = this.state;
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth !== null && clientHeight !== null) {
        if (!this.state.message_tip) {
          if (category_color.length == 0 || name == "color_name") {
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

          this.setState(
            {
              width: Number.parseInt(
                clientWidth * (chartSet.width_coe / 100) * xLines.length +
                  margin.left +
                  margin.right +
                  Number.parseInt(clientWidth * 0.15)
              ),
              height: Number.parseInt(
                clientWidth * (chartSet.height_coe / 100) * yLines.length +
                  margin.top +
                  margin.bottom
              ),
              gridSize_W: Number.parseInt(
                clientWidth * (chartSet.width_coe / 100)
              ),
              gridSize_H: Number.parseInt(
                clientWidth * (chartSet.height_coe / 100)
              ),
              rect_W: Number.parseInt(clientWidth * 0.15)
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

  selectChange = (value, name) => {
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

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    }
    this.resizeChange("color_name");
    this.setState({
      chartSet: chartSet
    });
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

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.selectAll(".main-title-text").text(value);
    }
  };

  selecteOtherChange = (value, type, obj_name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        d3.selectAll(".main-title-text").attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        d3.selectAll(".main-title-text").attr("font-size", value);
      }
    }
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

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state,
      themeSet = this.state.themeSet,
      chartSet = this.state.chartSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.selectAll(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          this.createHeatMap();
        }
        this.setState({
          themeSet: themeSet,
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
      });
    }
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "bar_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.randomforestPubSub);
  }

  createHeatMap = () => {
    const {
      width,
      height,
      margin,
      gridSize_W,
      gridSize_H,
      chartSet,
      themeSet,
      heatMapData,
      xLines,
      yLines,
      importanceData,
      rectScaleMax,
      category_color
    } = this.state;

    const colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width)
      .attr("height", height);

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
        return `translate(-6,${i * gridSize_H + gridSize_H / 2 + 5})`;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
      .attr("font-style", chartSet.latin_italics ? "italic" : "normal")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    svg
      .append("g")
      .attr("class", "xLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".xLabels")
      .data(xLines)
      .enter()
      .append("text")
      .attr("class", d => {
        return `x-${stripscript(d)}`;
      })
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(${i * gridSize_W + gridSize_W / 2 + 5},${
          yLines.length * gridSize_H + 5
        })rotate(-90)`;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    const bar_container = svg
      .append("g")
      .attr("class", "bar-container")
      .attr(
        "transform",
        `translate(${xLines.length * gridSize_W + margin.left},${margin.top})`
      );

    //右侧矩形的绘制
    //计算矩形的四个点
    const rect_W = this.state.rect_W,
      rect_first = {
        x: 10,
        y: -3
      },
      rect_second = {
        x: 10 + rect_W,
        y: -3
      },
      rect_third = {
        x: 10 + rect_W,
        y: yLines.length * gridSize_H + 3
      },
      rect_fourth = {
        x: 10,
        y: yLines.length * gridSize_H + 3
      };

    bar_container
      .append("path")
      .attr(
        "d",
        `M${rect_first.x},${rect_first.y}L${rect_second.x},${rect_second.y}L${rect_third.x},${rect_third.y}L${rect_fourth.x},${rect_fourth.y}L${rect_first.x},${rect_first.y}`
      )
      .style("stroke", "#333333")
      .style("fill", "none")
      .style("stroke-width", "1px");

    bar_container
      .append("g")
      .attr("transform", `translate(${rect_W / 2 + 10},-15)`)
      .append("text")
      .attr("text-anchor", "middle")
      .attr("font-size", "15px")
      .text("Importance");

    //计算刻度标尺 最大值为0.1 最小值为0  0到0.1 的长度为300 ，所以当长度一般的时候此时的值为0.05
    const linerScale = d3
      .scaleLinear()
      .domain([0, rectScaleMax])
      .range([0, rect_W - 5]);
    // 所以坐标轴上的点
    const spot_arr = [
      0,
      (rectScaleMax / 2).toFixed(3),
      rectScaleMax.toFixed(3)
    ];

    bar_container
      .append("g")
      .selectAll(".spot_arr")
      .data(spot_arr)
      .enter()
      .append("text")
      .text((d, i) => {
        return d;
      })
      .attr("transform", d => {
        return `translate(${linerScale(d) + 10},${
          yLines.length * gridSize_H + 20
        })`;
      })
      .attr("text-anchor", "middle")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    //计算矩形框中的各条形图的位置
    let spot_obj_arr = [];

    for (let i = 0; i < importanceData.length; i++) {
      let spot_obj = {
        x: 10,
        y: i * gridSize_H + (gridSize_H * (1 / 5)) / 2,
        w: linerScale(Number.parseFloat(importanceData[i].value)),
        h: gridSize_H * (4 / 5),
        value: importanceData[i].value,
        name: importanceData[i].name
      };
      spot_obj_arr.push(spot_obj);
    }

    bar_container
      .append("g")
      .attr("class", "bars-lines")
      .selectAll(".bars-lines")
      .data(spot_obj_arr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x + 1.5;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.h;
      })
      .style("fill", this.state.chartSet.bar_color)
      .style("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            xLines.length * gridSize_W + margin.left + 15 + e.w + offsetX + "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.name) + 1) * gridSize_H +
              margin.top -
              e.h / 2 +
              "px"
          );
        d3.select(".data-tips1").text(e.name);
        d3.select(".value-tips1").text(e.value);
      })
      .on("mouseout", function () {
        d3.select(".tips-content1").style("display", "none");
      })
      .attr("width", 0)
      .transition()
      .duration(1500)
      .attr("width", d => {
        return d.w;
      });

    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, d => {
        return d.value;
      }),
      this.state.scale == "col" || this.state.scale == "row"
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
          xLines.indexOf(d.hour) * gridSize_W
        )} yLines${Number.parseInt(yLines.indexOf(d.day) * gridSize_H)}`;
      })
      .attr("x", d => {
        return Number.parseInt(xLines.indexOf(d.hour) * gridSize_W);
      })
      .attr("y", d => {
        return Number.parseInt(yLines.indexOf(d.day) * gridSize_H);
      })
      .attr("id", d => {
        return d.value;
      })
      .attr("width", gridSize_W)
      .attr("height", gridSize_H)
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
            (xLines.indexOf(e.hour) + 1) * gridSize_W +
              margin.left +
              offsetX +
              "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSize_H + margin.top + "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(e.hour);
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
        d3.select(`.x-${stripscript(e.hour)}`).attr("fill", "black");
        d3.select(`.y-${stripscript(e.day)}`).attr("fill", "black");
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

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr("transform", `translate(${width / 2} 25)`)
      .attr("text-anchor", "middle")
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size + "px")
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    //下面是图例

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${margin.left + gridSize_W * xLines.length + 25 + rect_W},${
          margin.top
        })`
      );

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
      .attr("y", 0)
      .attr("width", 10)
      .attr("height", 100)
      .style("fill", "url(#" + linearGradient.attr("id") + ")");

    legend_container
      .append("g")
      .selectAll(".ledend_text")
      .data(data_tip_backup, d => {
        return d;
      })
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 15)
      .attr("y", (d, i) => {
        if (i === 0) {
          return 100;
        } else if (i === 1) {
          return 55;
        } else {
          return 10;
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-size", "12px")
      .attr("font-family", "Arial");
  };

  submitClick = () => {
    let smap = [];
    let { level, TopN, group, scale, treat, resultArr, runBool } = this.state;
    if (runBool) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      level: level,
      TopN: parseInt(TopN),
      group: group,
      scale: scale,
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
      newLength = [];
    resultArr.forEach(item => {
      if (item.status) {
        groups.push(item.group);
        let length = [];
        item.list.forEach(data => {
          if (data.status) {
            length.push(data.value);
          }
        });
        newLength.push(length.length);
      }
    });

    const isSamples = newLength.some(item => {
      return item >= 4;
    });

    if (groups.length < 2) {
      message.warn("分组数必须≥2");
      return false;
    }

    if (!isSamples) {
      message.warn("其中要有一个分组的样本数≥4");
      return false;
    }

    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/randomforest/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      level: level,
      TopN: TopN,
      group: group
      // scale: scale
    })
      .then(res => {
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
          message.warning(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/rforest_plot/", params).then(res => {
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
          let dataMap = dataStochasticMethod(dataJson);
          let arr = [];
          dataMap.yLabel.forEach(item => {
            arr.push(item.length);
          });
          let max = Math.max.apply(Math, arr);
          let margin = this.state.margin;
          let rectScaleMax = d3.max(dataMap.importanceData, d => {
            return d.value;
          });
          margin["left"] = max * 10;
          this.setState(
            {
              yLines: dataMap.yLabel,
              xLines: dataMap.xLabel,
              renameArr: dataMap.xLabel,
              dataOrigonal: dataJson,
              heatMapData: dataMap.heatMapData,
              importanceData: dataMap.importanceData,
              margin: margin,
              rectScaleMax: rectScaleMax
            },
            () => {
              this.timer = setTimeout(() => {
                this.resizeChange("color_name");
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
            loading: false,
            reSet: true,
            tab: "topn",
            table_data: dataJson || {},
            table_title: "随机森林分析特征重要性表"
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
        message.warning(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    let obj = params.scale
      ? {}
      : {
          level: "otu",
          TopN: 20,
          group: false,
          // group: "F",
          scale: "row"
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
      this.setState({ record: value });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#heatmap_chart");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "随机森林分析",
      type: type,
      size: [this.state.width, this.state.height]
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
  // 新建分组方案回调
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
      let dataOrigonal = this.state.dataOrigonal;
      obj.renameArr.forEach((item, index) => {
        dataOrigonal.matrix[0][index + 1] = item;
      });
      let dataMap = dataStochasticMethod(dataOrigonal);
      this.setState(
        {
          xLines: dataMap.xLabel,
          heatMapData: dataMap.heatMapData
        },
        () => {
          this.createHeatMap();
        }
      );
    }
  };

  determineClick = (type, name) => {
    if (this.state.table_data[type] === undefined) {
      message.warning("暂无此表格!");
      return false;
    }
    const originalResponse = dataReorganization(
      this.state.table_data[type] || []
    );
    this.setState(
      {
        reSet: true,
        columns: originalResponse.columns,
        originalData: originalResponse.data,
        columns_backend: originalResponse.columns,
        plainOptions: originalResponse.plainOptions,
        dataSource: originalResponse.data,
        tab: type,
        table_title: name
      },
      () => {
        this.setState({
          reSet: false
        });
      }
    );
  };

  storageButton = () => {
    const { project_id, recordValue, width, height } = this.state;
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
        prefix: "随机森林分析",
        size: [width, height]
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
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      classificationLevelOptions,
      level,
      columns,
      plainOptions,
      dataSource,
      loading,
      TopN,
      scaleOptions,
      scale,
      group,
      chartSet,
      themeSet,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      table_title,
      tab,
      delGroup,
      runBool,
      category_color,
      modalVisible,
      old_obj,
      resetColor
    } = this.state;

    const menu = (
      <Menu>
        {flatArr.map(item => (
          <Menu.Item
            key={item.type}
            onClick={() => {
              this.determineClick(item.type, item.name);
            }}
          >
            <div
              style={{
                textAlign: "center",
                color: tab === item.type ? "#1d6af2" : "inherit"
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
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="随机森林分析"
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
                      spinTime: 1000,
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
                      analysisType: "diversity",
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
                  <div className="charts">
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
                    <div className="tips-content1">
                      <div>
                        <span>物种</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>数值</span>
                        <span className="value-tips1"></span>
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
                <div className="project-overview left-process-overview asvOtu-project-overview">
                  <Tooltip
                    title={
                      <span>
                        本表仅展示部分数据，
                        <br />
                        可点击下载全部数据
                      </span>
                    }
                    placement="top"
                    overlayStyle={{ whiteSpace: "nowrap" }}
                  >
                    <Dropdown
                      trigger={["click"]}
                      overlay={menu}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("asvOtu");
                      }}
                    >
                      <div id="asvOtu">
                        <IconFont
                          icon="icon-g_form"
                          style={{ marginRight: "5px" }}
                        />
                        <span>表格切换</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </Tooltip>

                  <TableTitleComponent
                    title={table_title}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={this.state.reSet}
                    dataSource={dataSource}
                    columns={columns}
                    fileName={table_title}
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
                  <CollapseComponent collapseData={stochasticAnalysis_data} />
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
                      selectOptionsArr={classificationLevelOptions}
                      labelName="分类水平"
                      selectChange={value => this.selectChange(value, "level")}
                      isValue={true}
                    />
                    <InputAddonAnalysisComponent
                      inputValue={TopN}
                      inputAnalysisChange={this.inputAnalysisChange}
                      labelName="柱状图数目"
                    />
                    {/* <SelectAnalysisComponent
                      value={scale}
                      selectOptionsArr={scaleOptions}
                      labelName="标准化处理"
                      selectChange={value => this.selectChange(value, "scale")}
                      isValue={true}
                    /> */}
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={group}
                      radioList={[
                        { value: false, name: "无" },
                        {
                          value: true,
                          name: "按组内样本求均值"
                        }
                        // { value: "F", name: "无" },
                        // {
                        //   value: "T",
                        //   name: "按组内样本求均值"
                        // }
                      ]}
                      radioChange={this.radioChange}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {runBool ? (
                    <div className="form-content-button">
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      <span>运行</span>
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
                          <ColpickComponent
                            bg_color={chartSet.bar_color}
                            color_button={"color-button-chartSet"}
                            label_name="柱状图颜色"
                          />

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />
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
export default RandomForest;
