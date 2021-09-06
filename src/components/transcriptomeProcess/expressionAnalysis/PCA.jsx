import React, { Component } from "react";
import {
  Tabs,
  Icon,
  Collapse,
  message,
  Button,
  Tooltip,
  Dropdown,
  Menu
} from "antd";
import * as d3 from "d3";
import $ from "jquery";
import PubSub from "pubsub-js";
import { history } from "./../../../App";
import store from "../../../redux/config/Store";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { customPanelStyle, widthSum } from "../../../utils/utils";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { PCATrans_data } from "../../../utils/collapseData";
import { PCAComponent_data } from "../../../utils/collapseData";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  MultiCheckboxComponent,
  MultiSelectComponent,
  Transparency,
  SelectComponent,
  SelectAnalysisComponent,
  ColpickComponent,
  InputAddonComponent,
  IconFoldComponent,
  ShowGroupName,
  CheckedGroup
} from "../../common/analysisCommon/FormComponent";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/transcriptome";
const { TabPane } = Tabs;
const { Panel } = Collapse;
let rangeRe = /^[1-9]\d*$/;
const numRe = /^(0?|[1-9][0-9]*)$/;
const xyArr = ["PC1", "PC2", "PC3"];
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
const chartList = [
  {
    value: "PCA",
    name: "PCA图"
  },
  {
    value: "scatter",
    name: "载荷图"
  }
];
const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "circle"
  },
  {
    name: (
      <IconFont
        icon="icon-square"
        style={{ color: "#ccc", fontSize: 12, marginLeft: 2 }}
      />
    ),
    value: "square"
  },
  {
    name: (
      <IconFont icon="icon-triangle" style={{ color: "#ccc", fontSize: 13 }} />
    ),
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-symbolcross" style={{ color: "#ccc" }} />,
    value: "cross"
  },
  {
    name: (
      <IconFont
        icon="icon-symbolstar"
        style={{ color: "#ccc", fontSize: 18 }}
      />
    ),
    value: "star"
  },
  {
    name: (
      <IconFont
        icon="icon-symboldiamond"
        style={{ color: "#ccc", fontSize: 20, marginLeft: -2 }}
      />
    ),
    value: "diamond"
  },
  {
    name: <IconFont icon="icon-symbolwye" style={{ color: "#ccc" }} />,
    value: "wye"
  }
];
const symbolIcon = {
  circle: d3.symbolCircle,
  cross: d3.symbolCross,
  diamond: d3.symbolDiamond,
  square: d3.symbolSquare,
  star: d3.symbolStar,
  triangle: d3.symbolTriangle,
  wye: d3.symbolWye
};
const legendClass = {
  // ".subsymbol-pca0": ".icon-pca0",
  // ".subsymbol-pca1": ".icon-pca1",
  // ".subsymbol-pca2": ".icon-pca2",
  // ".subsymbol-pca3": ".icon-pca3"
};
const addLine = {
  PC1_PC2: "PC2_PC1",
  PC2_PC3: "PC3_PC2",
  PC1_PC3: "PC3_PC1"
};

const flatArr = [
  {
    name: "样品得分表",
    type: "matrixTable"
  },
  {
    name: "基因得分表",
    type: "taxaTable"
  }
];
const groupArr = [
  {
    name: "PC1",
    value: "PC1"
  },
  {
    name: "PC2",
    value: "PC2"
  }
];

let groupIndex = {};

let lineShapeArr = [
  {
    value: "0",
    name: (
      <img
        src={require("../../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "10 10",
    name: (
      <img
        src={require("../../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "2 2",
    name: (
      <img src={require("../../../image/point.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "10 10 2 2",
    name: (
      <img
        src={require("../../../image/dash_dot.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "20 10 2 2",
    name: (
      <img
        src={require("../../../image/long_dash.png")}
        style={{ width: 180 }}
      />
    )
  }
];
const symbolR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const realR = {
  1: 10,
  2: 20,
  3: 30,
  4: 40,
  5: 50,
  6: 60,
  7: 70,
  8: 80,
  9: 90,
  10: 100
};
const hoverR = {
  1: 15,
  2: 30,
  3: 45,
  4: 60,
  5: 75,
  6: 90,
  7: 105,
  8: 120,
  9: 135,
  10: 150
};
let chartSetObj = {
  color_name: "first_color",
  xValue: "PC1",
  yValue: "PC2",
  groupClass: ".subsymbol-pca0",
  symbolClass: ".icon-pca0",
  opacity: 0.2,
  lineShape: "0",
  scatterColor: "#1890ff",
  scatterRange: "",
  scatterSymbol: "circle",
  scatterOpacity: 1,
  selectValue: "PCA",
  dotSize: "5"
};
let themeSetObj = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

let xAxisSetObj = {
  x_title: "PC1",
  x_title_font: "Arial",
  x_title_size: "13",
  x_text_size: "13",
  x_text_font: "Arial",
  // x_text_rotate: "0",
  x_title_color: "#000000",
  x_text_color: "#000000"
};

let yAxisSetObj = {
  y_title: "PC2",
  y_title_font: "Arial",
  y_title_size: "13",
  y_text_size: "13",
  y_text_font: "Arial",
  y_title_color: "#000000",
  y_text_color: "#000000"
};

const long_chapter = "4_expression/4.6_PCA";
const chapter = "PCA";
const delChapter = "TRPCA";
let padding = { top: 60, right: 150, bottom: 60, left: 80 };
let scatterPadding = {
  top: 50,
  bottom: 50,
  left: 50,
  right: 70
};
class PCA extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "样品得分表",
      reSet: false,
      loading: false,
      runBool: false,
      // refresh: false,

      symbolObj: {},
      nameObj: {},
      chartSet: {
        ...chartSetObj
      },
      themeSet: {
        ...themeSetObj
      },
      xAxisSet: {
        ...xAxisSetObj
      },
      yAxisSet: {
        ...yAxisSetObj
      },
      checkedArr: [
        {
          checked: false,
          txt: "添加网格线"
        },
        {
          checked: false,
          txt: "添加中心点连线",
          disabled: false
        },
        {
          checked: false,
          txt: "原点辅助线"
        },
        {
          checked: true,
          txt: "添加边框"
        }
      ],
      iconSelectedArr: [
        {
          icon: "icon-g_scatter_plot",
          iconActive: "icon-scatter_plot1",
          name: "散点图"
        },
        {
          icon: "icon-g_group_connection",
          iconActive: "icon-group_connection",
          name: "按组连线",
          disabled: false
        },
        {
          icon: "icon-g_confidence_ellipse",
          iconActive: "icon-confidence_ellipse",
          name: "置信椭圆",
          disabled: false
        }
      ],
      groupcheckedArr: [],
      checkedAll: false,
      indeterminate: false,
      topArr: [],
      topValue: "",
      bottomValue: "",
      placeholder: "",
      selected: [true, false, false],

      selectLeftArr: [],
      selectLeftValue: "A",
      selectRightValue: "circle",
      axisType: "PC1_PC2",
      startIndex: 0,
      endIndex: 1,
      title: [],
      initialData: [],
      immutableData: [],
      tab: "matrixTable",
      matrixTable: {},
      lineAdd: false,
      chartType: "one",
      xyAxis: false,
      taxaScore: [],
      topN: "500",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      isFold: false,

      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.container = document.getElementById("pcoa-container");
    if (state && state.state !== "failed") {
      this.pcaPlot(
        {
          record: state.record || state.name,
          project_id: this.project_id
        },
        "exist"
      );
      this.setState({
        activeKey: "2",
        recordValue: state.record || state.name
      });
      history.push(location.pathname);
    } else {
      this.pcaPlot(
        {
          project_id: this.project_id
        },
        "origin"
      );
    }

    $(window).bind("resize", this.resizeFn);
    this.pcaPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      history.push(location.pathname);
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));
      this.pcaPlot(
        {
          ...requestParams,
          project_id: this.project_id
        },
        data.state === "successful" ? "exist" : "origin"
      );
    });
  }

  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
    PubSub.unsubscribe(this.pcaPubSub);
  }

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight - 20
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        // if (this.state.chartSet.selectValue === "PCA") {
        if (!d3.select(".svg-pca").empty()) {
          this.chartUpdate();
        }
        // } else {
        //   if (!d3.select(".svg-scatter").empty()) {
        //     this.scatterUpdate();
        //   }
        // }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 图形类别
  chartTypeChange = (e, value) => {
    e.stopPropagation();
    let obj = {};
    let {
      checkedArr,
      selected,
      selectLeftArr,
      symbolObj,
      taxaScore
    } = this.state;
    if (value === "PCA") {
      checkedArr.forEach((item, index) => {
        checkedArr[index].checked = false;
        selected[index] = false;
      });
      checkedArr[3].checked = true;
      selected[0] = true;
      for (let i in symbolObj) {
        symbolObj[i] = d3.symbolCircle;
      }
      obj = {
        checkedArr,
        selected,
        symbolObj,
        axisType: "PC1_PC2",
        selectRightValue: "circle",
        selectLeftValue: selectLeftArr[0].name
      };
    }

    this.setState(
      {
        ...obj,
        startIndex: 0,
        endIndex: 1,
        chartSet: {
          ...chartSetObj,
          selectValue: value
        },
        themeSet: { ...themeSetObj },
        xAxisSet: { ...xAxisSetObj },
        yAxisSet: { ...yAxisSetObj }
      },
      () => {
        // if (value === "PCA") {
        this.chartUpdate();
        // } else {
        //   if (d3.select(".svg-scatter").empty() && taxaScore.length) {
        //     this.drawScatter();
        //   } else {
        //     this.scatterUpdate();
        //   }
        // }
      }
    );
    d3.select(".svg-scatter").style(
      "display",
      value === "scatter" ? "block" : "none"
    );
    d3.select(".svg-pca").style("display", value === "PCA" ? "block" : "none");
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

  selectChange = (name, value) => {
    this.setState({
      [name]: value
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

  // 更新绘图
  chartUpdate = () => {
    let {
      title,
      startIndex,
      endIndex,
      chartSet,
      xAxisSet,
      yAxisSet,
      checkedArr,
      themeSet,
      width,
      height,
      initialData
    } = this.state;
    if (!initialData.length) return;

    d3.select(".symbol-pca").attr("opacity", 1);
    d3.select(".legend-pca").attr("opacity", 1);
    d3.select(".line-pca").attr("opacity", 1);
    d3.select(".hull-pca").attr("opacity", 1);
    d3.select(".ellipse-pca").attr("opacity", 1);
    this.processData();
    // 画X轴
    d3.select(".xAxis-pca")
      .attr(
        "transform",
        "translate(" + padding.left + ", " + (height - padding.top) + ")"
      )
      .call(this.xAxis);
    // 画Y轴
    d3.select(".yAxis-pca")
      .attr("class", "yAxis-pca")
      .attr("transform", "translate(" + padding.left + ", " + padding.top + ")")
      .call(this.yAxis);
    // 主题
    d3.select(".t-title-pca text")
      .text(`${themeSet.main_title}`)
      .attr("x", (width - padding.left - padding.right) / 2 + padding.left)
      .attr("y", 40)
      .attr("text-anchor", "middle")
      .attr("fill", `${themeSet.main_title_color}`)
      .attr("font-size", `${themeSet.main_title_size}`)
      .attr("font-family", `${themeSet.main_title_font}`);

    // X、Y title
    d3.select(".x-title-pca text")
      .text(
        `${
          xyArr.indexOf(xAxisSet.x_title) !== -1
            ? chartSet.xValue
            : xAxisSet.x_title
        } [${title[startIndex]}%]`
      )
      .attr("x", (width - padding.left - padding.right) / 2 + padding.left)
      .attr("y", `${height - 10}`)
      .attr("text-anchor", "middle")
      .attr("fill", `${xAxisSet.x_title_color}`)
      .attr("font-size", `${xAxisSet.x_title_size}`)
      .attr("font-family", `${xAxisSet.x_title_font}`);

    d3.select(".y-title-pca text")
      .text(
        `${
          xyArr.indexOf(yAxisSet.y_title) !== -1
            ? chartSet.yValue
            : yAxisSet.y_title
        } [${title[endIndex]}%]`
      )
      // .attr("x", "10")
      // .attr("y", "51%")
      .attr("x", -height / 2)
      .attr("y", "20")
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      // .attr("transform-origin", "10px center")
      .attr("fill", `${yAxisSet.y_title_color}`)
      .attr("font-size", `${yAxisSet.y_title_size}`)
      .attr("font-family", `${yAxisSet.y_title_font}`);

    d3.select(".line-xcenter-pca line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(0) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(0) + padding.top)
      .attr("visibility", checkedArr[2].checked ? "visible" : "hidden");

    d3.select(".line-ycenter-pca line")
      .attr("x1", this.xScale(0) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(0) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("visibility", checkedArr[2].checked ? "visible" : "hidden");

    // d3.select(".line-xAxis-pca line")
    //   .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
    //   .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
    //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
    //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
    //   .attr(
    //     "visibility",
    //     checkedArr[0].checked || checkedArr[2].checked ? "visible" : "hidden"
    //   );

    // d3.select(".line-yAxis-pca line")
    //   .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
    //   .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
    //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
    //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
    //   .attr(
    //     "visibility",
    //     checkedArr[0].checked || checkedArr[2].checked ? "visible" : "hidden"
    //   );

    this.xAxisStyle();
    this.yAxisStyle();
    // this.xAxisTitle();
    // this.yAxisTitle();
    // this.themeTitle();
    this.legendFn();
    this.ellipseFn();
    this.lineFn();
    this.hullFn();
    this.symbolFn();
    this.mouseClick();
    this.gridXY();
  };

  selectChartChange = (value, obj_name, name) => {
    let {
      chartSet,
      xAxisSet,
      yAxisSet,
      initialData,
      axisType,
      startIndex,
      endIndex,
      selectLeftArr,
      old_obj
    } = this.state;
    if (obj_name === "chartSet") {
      if (name === "color_name") {
        chartSet[name] = value;
        let category_color1 = [],
          category_arr = [];
        selectLeftArr.forEach(item => {
          category_arr.push(item.name);
        });

        category_arr.forEach((item, index) => {
          let obj = {};
          obj["color"] = valueArr[value][index];
          obj["name"] = item;
          if (index == 0) {
            obj["selected"] = true;
          } else {
            obj["selected"] = false;
          }
          category_color1.push(obj);
        });

        let pick_color = "";
        category_color1.forEach(item => {
          if (item.selected) {
            pick_color = item.color;
          }
        });
        if (!old_obj.pick_color) {
          let column_color = [];
          valueArr[value].forEach(item => {
            let obj = {};
            obj.color = item;
            if (pick_color == item) {
              obj.selected = true;
            } else {
              obj.selected = false;
            }
            column_color.push(obj);
          });
          old_obj.category_color = category_color1;
          old_obj.pick_color = pick_color;
          old_obj.checkAll = false;
          old_obj.color_name = chartSet.color_name;
          old_obj.column_color = column_color;
        }

        this.setState(
          {
            category_color: category_color1,
            resetColor: true,
            chartSet: chartSet,
            old_obj: old_obj
          },
          () => {
            this.setState({ resetColor: false });
            initialData.forEach((item, index) => {
              d3.selectAll(`.polygon-pca${index}`)
                .attr(
                  "fill",
                  `${category_color1[index % valueArr[value].length].color}`
                )
                .attr(
                  "stroke",
                  `${category_color1[index % valueArr[value].length].color}`
                );
              // .attr(
              //   "fill",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // )
              // .attr(
              //   "stroke",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // );

              d3.selectAll(`.subhull-pca${index}`)
                .attr(
                  "fill",
                  `${category_color1[index % valueArr[value].length].color}`
                )
                .attr(
                  "stroke",
                  `${category_color1[index % valueArr[value].length].color}`
                );
              // .attr(
              //   "fill",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // )
              // .attr(
              //   "stroke",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // );

              d3.selectAll(`.subline-pca${index}`).attr(
                "stroke",
                `${category_color1[index % valueArr[value].length].color}`
                // "stroke",
                // `${valueArr[value][index % valueArr[value].length]}`
              );

              d3.selectAll(`.subsymbol-pca${index}`)
                .attr(
                  "fill",
                  `${category_color1[index % valueArr[value].length].color}`
                )
                .attr(
                  "color",
                  `${category_color1[index % valueArr[value].length].color}`
                );
              // .attr(
              //   "fill",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // )
              // .attr(
              //   "color",
              //   `${valueArr[value][index % valueArr[value].length]}`
              // );

              d3.selectAll(`.icon-pca${index}`).attr(
                "fill",
                `${category_color1[index % valueArr[value].length].color}`
                // "fill",
                // `${valueArr[value][index % valueArr[value].length]}`
              );
            });
          }
        );
      } else if (name === "xValue") {
        if (value === chartSet.yValue) {
          message.warn("X轴不能和Y轴的值相同！");
          return;
        } else {
          chartSet[name] = value;
          xAxisSet.x_title =
            xyArr.indexOf(xAxisSet.x_title) !== -1 ? value : xAxisSet.x_title;
          startIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = value + "_" + chartSet.yValue;
          this.setState(
            {
              chartSet,
              axisType,
              startIndex,
              xAxisSet
            },
            () => {
              // if (chartSet.selectValue === "PCA") {
              this.chartUpdate();
              // } else {
              //   this.scatterUpdate();
              // }
            }
          );
        }
      } else if (name === "yValue") {
        if (value === chartSet.xValue) {
          message.warn("Y轴不能和X轴的值相同！");
          return;
        } else {
          chartSet[name] = value;
          yAxisSet.y_title =
            xyArr.indexOf(yAxisSet.y_title) !== -1 ? value : yAxisSet.y_title;
          endIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = chartSet.xValue + "_" + value;
          this.setState(
            {
              chartSet,
              axisType,
              endIndex,
              yAxisSet
            },
            () => {
              // if (chartSet.selectValue === "PCA") {
              this.chartUpdate();
              // } else {
              //   this.scatterUpdate();
              // }
            }
          );
        }
      } else {
        chartSet[name] = value;
        this.setState(
          {
            chartSet
          },
          () => {
            // if (chartSet.selectValue === "PCA") {
            this.chartUpdate();
            // } else {
            //   this.scatterUpdate();
            // }
          }
        );
      }
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      title,
      startIndex,
      endIndex
    } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      if (chartSet.selectValue === "PCA") {
        d3.select(".t-title-pca text").text(value);
      } else {
        d3.select(".t-title-scatter text").text(value);
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      if (chartSet.selectValue === "PCA") {
        d3.select(".x-title-pca text").text(`${value} [${title[startIndex]}%]`);
      } else {
        d3.select(".x-title-scatter text").text(
          `${value} [${title[startIndex]}%]`
        );
      }
    } else {
      yAxisSet[name] = value;
      if (chartSet.selectValue === "PCA") {
        d3.select(".y-title-pca text").text(`${value} [${title[endIndex]}%]`);
      } else {
        d3.select(".y-title-scatter text").text(
          `${value} [${title[endIndex]}%]`
        );
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    let tTitle = d3.select(".t-title-pca text");
    let xTitle = d3.select(".x-title-pca text");
    let yTitle = d3.select(".y-title-pca text");
    let xStyle = d3.selectAll(".xAxis-pca text");
    let yStyle = d3.selectAll(".yAxis-pca text");

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        if (chartSet.selectValue === "PCA") {
          tTitle.attr("font-family", value);
        } else {
          d3.select(".t-title-scatter text").attr("font-family", value);
        }
      } else {
        themeSet["main_title_size"] = value;
        if (chartSet.selectValue === "PCA") {
          tTitle.attr("font-size", value);
        } else {
          d3.select(".t-title-scatter text").attr("font-size", value);
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          if (chartSet.selectValue === "PCA") {
            xTitle.attr("font-family", value);
          } else {
            d3.select(".x-title-scatter text").attr("font-family", value);
          }
        } else {
          xAxisSet["x_title_size"] = value;
          if (chartSet.selectValue === "PCA") {
            xTitle.attr("font-size", value);
          } else {
            d3.select(".x-title-scatter text").attr("font-size", value);
          }
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          if (chartSet.selectValue === "PCA") {
            xStyle.attr("font-family", value);
          } else {
            d3.selectAll(".xAxis-scatter text").attr("font-family", value);
          }
        } else {
          xAxisSet["x_text_size"] = value;
          if (chartSet.selectValue === "PCA") {
            xStyle.attr("font-size", value);
          } else {
            d3.selectAll(".xAxis-scatter text").attr("font-size", value);
          }
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          if (chartSet.selectValue === "PCA") {
            yTitle.attr("font-family", value);
          } else {
            d3.select(".y-title-scatter text").attr("font-family", value);
          }
        } else {
          yAxisSet["y_title_size"] = value;
          if (chartSet.selectValue === "PCA") {
            yTitle.attr("font-size", value);
          } else {
            d3.select(".y-title-scatter text").attr("font-size", value);
          }
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          if (chartSet.selectValue === "PCA") {
            yStyle.attr("font-family", value);
          } else {
            d3.selectAll(".yAxis-scatter text").attr("font-family", value);
          }
        } else {
          yAxisSet["y_text_size"] = value;
          if (chartSet.selectValue === "PCA") {
            yStyle.attr("font-size", value);
          } else {
            d3.selectAll(".yAxis-scatter text").attr("font-size", value);
          }
        }
      }
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    // const { chartSet, themeSet } = this.state;

    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          this.state.chartSet[name] = `#${hex}`;
          d3.selectAll(".symbol-scatter path").attr("fill", `#${hex}`);
          this.setState({
            chartSet: this.state.chartSet
          });
        } else if (obj_name === "themeSet") {
          this.state.themeSet[name] = `#${hex}`;
          if (this.state.chartSet.selectValue === "PCA") {
            d3.select(".t-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.select(".t-title-scatter text").attr("fill", `#${hex}`);
          }
          this.setState({
            themeSet: this.state.themeSet
          });
        } else if (obj_name === "xAxisSet") {
          this.state.xAxisSet[name] = `#${hex}`;
          if (this.state.chartSet.selectValue === "PCA") {
            if (name === "x_title_color") {
              d3.select(".x-title-pca text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".xAxis-pca text").attr("fill", `#${hex}`);
            }
          } else {
            if (name === "x_title_color") {
              d3.select(".x-title-scatter text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".xAxis-scatter text").attr("fill", `#${hex}`);
            }
          }
          this.setState({
            xAxisSet: this.state.xAxisSet
          });
        } else {
          this.state.yAxisSet[name] = `#${hex}`;
          if (this.state.chartSet.selectValue === "PCA") {
            if (name === "y_title_color") {
              d3.select(".y-title-pca text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".yAxis-pca text").attr("fill", `#${hex}`);
            }
          } else {
            if (name === "y_title_color") {
              d3.select(".y-title-scatter text").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".yAxis-scatter text").attr("fill", `#${hex}`);
            }
          }
          this.setState({
            yAxisSet: this.state.yAxisSet
          });
        }

        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-scatter",
          "chartSet",
          "scatterColor"
        );
      });
    }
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
  };

  // 图表样式
  checkboxChartChange = (checked, index) => {
    let { checkedArr, initialData } = this.state;
    checkedArr[index].checked = checked;
    if (!index) {
      d3.selectAll(".x-grid-pca").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.selectAll(".y-grid-pca").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      // d3.selectAll(".line-xAxis-pca line").attr(
      //   "visibility",
      //   checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      // );
      // d3.selectAll(".line-yAxis-pca line").attr(
      //   "visibility",
      //   checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      // );
    } else if (index === 1) {
      if (checked) {
        this.lineFn();
      } else {
        d3.select(".line-pca")
          .attr("visible", "false")
          .selectAll(".subline-pca")
          .attr("visibility", "hidden");
      }
    } else if (index === 2) {
      // d3.selectAll(".line-xAxis-pca line").attr(
      //   "visibility",
      //   checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      // );
      // d3.selectAll(".line-yAxis-pca line").attr(
      //   "visibility",
      //   checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      // );
      if (this.yDomain[0] <= 0 && this.yDomain[1] >= 0) {
        d3.select(".line-xcenter-pca line").attr(
          "visibility",
          checked ? "visible" : "hidden"
        );
      }
      if (this.xDomain[0] <= 0 && this.xDomain[1] >= 0) {
        d3.select(".line-ycenter-pca line").attr(
          "visibility",
          checked ? "visible" : "hidden"
        );
      }
    }

    this.setState(
      {
        checkedArr
      },
      () => {
        if (index === 3) {
          this.chartUpdate();
        }
      }
    );
  };

  // 图表类型
  selectClick = index => {
    let { selected, chartType } = this.state;
    if (
      (chartType === "one" && index !== 0) ||
      (chartType === "two" && index === 2)
    )
      return;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    this.setState(
      {
        selected
      },
      () => {
        this.chartUpdate();
        if (index === 2) {
          this.ellipseFn();
        } else if (index === 1) {
          this.hullFn();
        } else {
          this.ellHullLine();
        }
      }
    );
  };

  scatterRangeChange = (e, name) => {
    const { chartSet } = this.state;
    if (
      !e.target.value ||
      (e.target.value <= 20 && rangeRe.test(e.target.value))
    ) {
      chartSet[name] = e.target.value;
      this.setState({
        chartSet
      });
      this.scatterUpdate();
    }
  };

  selectLeftChange = value => {
    const { chartSet, selectLeftArr } = this.state;
    chartSet.groupClass = value;
    chartSet.symbolClass = legendClass[value];
    let index = selectLeftArr.findIndex((item, index) => item.value === value);
    this.setState({
      chartSet,
      selectLeftValue: selectLeftArr[index].name,
      selectRightValue: selectLeftArr[index].type
    });
  };

  selectLeftSizeChange = value => {
    const {
      symbolRadius,
      selectLeftSizeValue,
      selectRightSizeValue
    } = this.state;
    let obj = {};
    if (value !== "所有") {
      obj = {
        selectRightSizeValue: symbolRadius[value]
      };
    }
    this.setState({
      ...obj,
      selectLeftSizeValue: value
    });
  };

  selectRightChange = value => {
    const { chartSet, selectLeftValue, symbolObj, selectLeftArr } = this.state;
    d3.selectAll(chartSet.groupClass).attr(
      "d",
      d3.symbol().type(symbolIcon[value])
    );
    d3.selectAll(chartSet.symbolClass).attr(
      "d",
      d3.symbol().type(symbolIcon[value])
    );
    symbolObj[selectLeftValue] = symbolIcon[value];
    let index = selectLeftArr.findIndex(
      (item, index) => item.name === selectLeftValue
    );
    selectLeftArr[index].type = value;
    this.setState({
      symbolObj,
      selectLeftArr,
      selectRightValue: value
    });
  };

  selectRightSizeChange = value => {
    const {
      symbolRadius,
      selectLeftSizeValue,
      selectRightSizeValue
    } = this.state;
    if (selectLeftSizeValue === "所有") {
      for (let key in symbolRadius) {
        symbolRadius[key] = value;
      }
      d3.selectAll(".subsymbol-g-pca path")
        .attr("d", d3.symbol().size(realR[value]))
        .attr("radius", value);
    } else {
      symbolRadius[selectLeftSizeValue] = value;
      d3.selectAll(`.${selectLeftSizeValue}`)
        .attr("d", d3.symbol().size(realR[value]))
        .attr("radius", value);
    }
    this.setState({
      symbolRadius,
      selectRightSizeValue: value
    });
  };

  // 透明度
  transparencyChange = value => {
    const { chartSet } = this.state;
    if (chartSet.selectValue === "PCA") {
      chartSet.opacity = value;
      d3.selectAll(".ellipse-pca polygon").attr("fill-opacity", value);
      d3.selectAll(".hull-pca polygon").attr("fill-opacity", value);
    } else {
      chartSet.scatterOpacity = value;
      d3.selectAll(".symbol-scatter path").attr("fill-opacity", value);
    }
    this.setState({
      chartSet
    });
  };

  // 返回X、Y轴的区间
  processData = () => {
    let {
      width,
      height,
      initialData,
      axisType,
      startIndex,
      endIndex,
      checkedArr,
      chartType,
      selected
    } = this.state;
    let arr = [];
    let selectIndex = selected.findIndex((item, index) => item === true);
    initialData.forEach((item, index) => {
      if (chartType === "two" && selectIndex === 1) {
        arr.push(...item.line[axisType].hull);
      } else if (chartType === "three" && selectIndex === 2) {
        arr.push(...item.line[axisType].ellipse, ...item.line[axisType].hull);
      }
      item.data.forEach((val, i) => {
        arr.push([Number(val[startIndex + 1]), Number(val[endIndex + 1])]);
      });
    });
    let minX = d3.min(arr, function (d) {
      return d[0];
    });
    let minY = d3.min(arr, function (d) {
      return d[1];
    });
    let maxX = d3.max(arr, function (d) {
      return d[0];
    });
    let maxY = d3.max(arr, function (d) {
      return d[1];
    });

    // return {
    //   xDomain: [minX * 1.2, maxX * 1.2],
    //   yDomain: [minY * 1.2, maxY * 1.2]
    // };
    this.xDomain = [minX - (maxX - minX) * 0.05, maxX + (maxX - minX) * 0.05];
    this.yDomain = [minY - (maxY - minY) * 0.05, maxY + (maxY - minY) * 0.05];
    // x轴取值范围
    this.xScale = d3
      .scaleLinear()
      .domain(this.xDomain)
      .range([0, width - padding.left - padding.right]);

    // y轴取值范围
    this.yScale = d3
      .scaleLinear()
      .domain(this.yDomain)
      .range([height - padding.top - padding.bottom, 0]);

    // x轴
    this.xAxis = d3
      .axisBottom(this.xScale)
      .tickSizeOuter(
        checkedArr[3].checked ? padding.top + padding.bottom - height : 0
      );
    // y轴
    this.yAxis = d3
      .axisLeft(this.yScale)
      .tickSizeOuter(
        checkedArr[3].checked ? padding.left + padding.right - width : 0
      );
  };

  // 椭圆点转换
  ellipseTrans = arr => {
    let data = JSON.parse(JSON.stringify(arr));
    for (let i = 0; i < data.length; i++) {
      data[i][0] = this.xScale(data[i][0]) + padding.left;
      data[i][1] = this.yScale(data[i][1]) + padding.top;
    }
    return data;
  };

  // 还原symbol和字体的颜色
  legendChild = () => {
    const { chartSet, initialData, category_color } = this.state;
    d3.selectAll(".legend-pca text")
      .attr("click", "false")
      .attr("fill", "#666");

    initialData.forEach((item, index) => {
      d3.select(`.icon-pca${index}`)
        .attr("click", "false")
        .attr(
          "fill",
          category_color[index % valueArr[chartSet.color_name].length].color
        );
      // .attr(
      //   "fill",
      //   valueArr[chartSet.color_name][
      //     index % valueArr[chartSet.color_name].length
      //   ]
      // );
    });
  };

  // 画椭圆
  ellipseFn = () => {
    d3.selectAll(".polygon-pca").attr("visibility", "hidden");
    const {
      chartType,
      initialData,
      axisType,
      chartSet,
      selected,
      category_color
    } = this.state;
    if (chartType !== "three" || !selected[2]) return;
    this.legendChild();
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
    d3.select(".hull-pca").attr("visible", "false");
    d3.selectAll(".hull-pca polygon").attr("visibility", "hidden");
    // 椭圆
    let eUpdate = d3
      .select(".ellipse-pca")
      .attr("visible", "true")
      .selectAll(".polygon-pca")
      .data(initialData);
    let eEnter = eUpdate.enter();
    let eExit = eUpdate.exit();
    eUpdate
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("visibility", "visible")
      .attr("points", (d, i) => {
        return this.ellipseTrans(d.line[axisType].ellipse).join(" ");
      })
      .style("stroke-dasharray", chartSet.lineShape);
    eEnter
      .append("polygon")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("points", (d, i) => {
        return this.ellipseTrans(d.line[axisType].ellipse).join(" ");
      })
      .attr("class", (d, i) => {
        return `polygon-pca${i} polygon-pca`;
      })
      .attr("fill", (d, i) => {
        return category_color[i % valueArr[chartSet.color_name].length].color;
        // return valueArr[chartSet.color_name][
        //   i % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", (d, i) => {
        return category_color[i % valueArr[chartSet.color_name].length].color;
        // return valueArr[chartSet.color_name][
        //   i % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("stroke-opacity", 0.6)
      .style("stroke-dasharray", chartSet.lineShape)
      .attr("visibility", "visible");
    eExit.remove();
  };

  lineData = (data, center, group) => {
    let arrData = JSON.parse(JSON.stringify(data));
    let centerData = JSON.parse(JSON.stringify(center));
    let arr = [];
    arrData.forEach((item, i) => {
      arr.push({
        data: item,
        center: centerData[0],
        group: group
      });
    });
    return arr;
  };
  // 连线
  lineFn = () => {
    d3.selectAll(".subline-pca").attr("visibility", "hidden");
    const {
      initialData,
      startIndex,
      endIndex,
      checkedArr,
      chartSet,
      lineAdd,
      category_color
    } = this.state;
    if (!lineAdd || !checkedArr[1].checked) return;
    let lUpdate = d3
      .select(".line-pca")
      .attr("visible", "true")
      .selectAll(".line-g-pca")
      .data(initialData);
    let lEnter = lUpdate.enter();
    let lExit = lUpdate.exit();
    let lUpdateChild = lUpdate
      .selectAll(".subline-pca")
      .data((d, i) => this.lineData(d.data, d.center, d.group));
    let lEnterChild = lUpdateChild.enter();
    let lExitChild = lUpdateChild.exit();
    lUpdateChild
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("visibility", "visible")
      .attr("x1", (d, i) => {
        return this.xScale(d.center[startIndex]) + padding.left;
      })
      .attr("y1", (d, i) => {
        return this.yScale(d.center[endIndex]) + padding.top;
      })
      .attr("x2", d => {
        return this.xScale(Number(d.data[startIndex + 1])) + padding.left;
      })
      .attr("y2", d => {
        return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
      });
    lEnterChild
      .append("line")
      .transition()
      .duration(500)
      .ease(d3.easeLinear)
      .attr("x1", (d, i) => {
        return this.xScale(d.center[startIndex]) + padding.left;
      })
      .attr("y1", (d, i) => {
        return this.yScale(d.center[endIndex]) + padding.top;
      })
      .attr("x2", d => {
        return this.xScale(Number(d.data[startIndex + 1])) + padding.left;
      })
      .attr("y2", d => {
        return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
      })
      .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
      .attr("class", (d, i) => {
        return `subline-pca${groupIndex[d.group]} subline-pca`;
      })
      .attr("stroke", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("stroke-opacity", 0.3);
    lEnter
      .append("g")
      .attr("class", (d, i) => `line-g-pca${i} line-g-pca`)
      .selectAll("line")
      .data((d, i) => this.lineData(d.data, d.center, d.group))
      .enter()
      .append("line")
      .transition()
      .duration(500)
      .ease(d3.easeLinear)
      .attr("x1", (d, i) => {
        return this.xScale(d.center[startIndex]) + padding.left;
      })
      .attr("y1", (d, i) => {
        return this.yScale(d.center[endIndex]) + padding.top;
      })
      .attr("x2", d => {
        return this.xScale(Number(d.data[startIndex + 1])) + padding.left;
      })
      .attr("y2", d => {
        return this.yScale(Number(d.data[endIndex + 1])) + padding.top;
      })
      .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
      .attr("class", (d, i) => {
        return `subline-pca${groupIndex[d.group]} subline-pca`;
      })
      .attr("stroke", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("stroke-opacity", 0.3);
    lExit.remove();
    lExitChild.remove();
  };

  // 画外围连线
  hullFn = () => {
    d3.selectAll(".subhull-pca").attr("visibility", "hidden");
    let {
      initialData,
      chartSet,
      axisType,
      chartType,
      selected,
      category_color
    } = this.state;
    if (chartType === "one" || !selected[1]) return;
    this.legendChild();
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll(".polygon-pca")
      .attr("visibility", "hidden");

    let hUpdate = d3
      .select(".hull-pca")
      .attr("visible", "true")
      .selectAll(".subhull-pca")
      .data(initialData);
    let hEnter = hUpdate.enter();
    let hExit = hUpdate.exit();
    hUpdate
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("visibility", "visible")
      .attr("points", (d, i) => {
        return this.ellipseTrans(d.line[axisType].hull).join(" ");
      })
      .style("stroke-dasharray", chartSet.lineShape);
    hEnter
      .append("polygon")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("points", (d, i) => {
        return this.ellipseTrans(d.line[axisType].hull).join(" ");
      })
      .attr("class", (d, i) => {
        return `subhull-pca${i} subhull-pca`;
      })
      .attr("fill", (d, i) => {
        return category_color[i % valueArr[chartSet.color_name].length].color;
        // return valueArr[chartSet.color_name][
        //   i % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", (d, i) => {
        return category_color[i % valueArr[chartSet.color_name].length].color;
        // return valueArr[chartSet.color_name][
        //   i % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 1)
      .attr("visibility", "visible")
      .style("stroke-dasharray", chartSet.lineShape);

    hExit.remove();
  };

  // 散点
  ellHullLine = () => {
    this.legendChild();
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll(".polygon-pca")
      .attr("visibility", "hidden");
    d3.select(".hull-pca")
      .attr("visible", "false")
      .selectAll(".subhull-pca")
      .attr("visibility", "hidden");
  };

  // 图例
  legendFn = () => {
    const {
      initialData,
      width,
      symbolObj,
      chartSet,
      category_color
    } = this.state;
    let update = d3
      .select(".legend-pca")
      .attr("transform", `translate(${width - 120}, ${padding.top + 7})`)
      .selectAll(".legend-pca-g")
      .data(initialData);
    let enter = update.enter();
    let exit = update.exit();
    update.attr("class", (d, i) => `legend-pca-g legend-pca-g${i}`);
    update
      .select("text")
      .attr("x", 6)
      .attr("y", 1)
      .text((d, i) => d.group)
      .attr("font-size", "12px")
      .attr("dominant-baseline", "middle");
    update.select("path").attr(
      "d",
      d3
        .symbol()
        .type((d, i) => {
          return symbolObj[d.group];
        })
        .size(90)
    );

    let enterBox = enter
      .append("g")
      .attr("class", (d, i) => `legend-pca-g legend-pca-g${i}`);
    enterBox
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type((d, i) => {
            return symbolObj[d.group];
          })
          .size(90)
      )
      .attr("fill", (d, i) => {
        return category_color[i % valueArr[chartSet.color_name].length].color;
        // return valueArr[chartSet.color_name][
        //   i % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("click", "false")
      .attr("cursor", "pointer")
      .attr("class", (d, i) => {
        return `icon-pca${i} icon-pca`;
      });
    enterBox
      .append("text")
      .attr("x", 6)
      .attr("y", 1)
      .text((d, i) => d.group)
      .attr("font-size", "12px")
      .attr("dominant-baseline", "middle")
      .attr("fill", "#666")
      .attr("click", "false")
      .attr("cursor", "pointer")
      .attr("class", (d, i) => {
        return `text-pca${i} text-pca`;
      });
    exit.remove();

    let r =
      (!d3.select(".legend-pca-g path").empty() &&
        Math.ceil(
          d3.select(".legend-pca-g path").node().getBBox().width / 2
        )) ||
      0;
    d3.selectAll(".legend-pca-g text").attr("x", r + 5);
    var sNumber = 0;
    var lArr = [];
    var sArr = [];
    var lHeight = 0;
    d3.selectAll(".legend-pca-g")._groups[0].forEach((item, index) => {
      lArr.push({
        width: item.getBBox().width,
        height: item.getBBox().height
      });
    });
    lHeight = (lArr.length && lArr[0].height) || 0;
    sNumber = Math.floor(
      (this.state.height - padding.top - padding.bottom) / (lHeight + 2)
    );
    lArr.forEach((item, index) => {
      if (!sArr[Math.floor(index / sNumber)]) {
        sArr[Math.floor(index / sNumber)] = [];
      }
      sArr[Math.floor(index / sNumber)].push(item.width);
    });
    sArr.forEach((item, index) => {
      item.sort((a, b) => b - a);
    });
    d3.selectAll(".legend-pca-g").attr(
      "transform",
      (d, i) =>
        `translate(${widthSum(sArr, Math.floor(i / sNumber))}, ${
          (i % sNumber) * (lHeight + 2)
        })`
    );
    let svgWidth =
      d3.select(".legend-pca").node().getBBox().width > 120
        ? (100 *
            (width - 120 + d3.select(".legend-pca").node().getBBox().width)) /
            width +
          "%"
        : "100%";
    d3.select(".svg-pca").attr("width", svgWidth);
    // let iUpdate = d3
    //   .select(".legend-pca")
    //   .selectAll(".icon-pca")
    //   .data(initialData);
    // let iEnter = iUpdate.enter();
    // let iExit = iUpdate.exit();

    // iUpdate
    //   .attr(
    //     "d",
    //     d3
    //       .symbol()
    //       .type((d, i) => {
    //         return symbolObj[d.group];
    //       })
    //       .size(110)
    //   )
    //   .attr("transform", (d, i) => {
    //     return (
    //       "translate(" + (width - 120) + ", " + (padding.top + 7 + 20 * i) + ")"
    //     );
    //   });
    // iEnter
    //   .append("path")
    //   .attr(
    //     "d",
    //     d3
    //       .symbol()
    //       .type((d, i) => {
    //         return symbolObj[d.group];
    //       })
    //       .size(110)
    //   )
    //   .attr("transform", (d, i) => {
    //     return (
    //       "translate(" + (width - 120) + ", " + (padding.top + 7 + 20 * i) + ")"
    //     );
    //   })
    //   .attr("click", "false")
    //   .attr("cursor", "pointer")
    //   .attr("class", (d, i) => {
    //     return `icon-pca${i} icon-pca`;
    //   })
    //   .attr("fill", (d, i) => {
    //     return valueArr[chartSet.color_name][
    //       i % valueArr[chartSet.color_name].length
    //     ];
    //   });
    // iExit.remove();

    // let tUpdate = d3
    //   .select(".legend-pca")
    //   .selectAll(".text-pca")
    //   .data(initialData);
    // let tEnter = tUpdate.enter();
    // let tExit = tUpdate.exit();

    // tUpdate
    //   .attr("transform", (d, i) => {
    //     return (
    //       "translate(" + (width - 120) + ", " + (padding.top + 7 + 20 * i) + ")"
    //     );
    //   })
    //   .text(d => d.group);

    // tEnter
    //   .append("text")
    //   .text(d => d.group)
    //   .attr("font-size", 12)
    //   .attr("fill", "#666")
    //   .attr("cursor", "pointer")
    //   .attr("class", (d, i) => {
    //     return `text-pca${i} text-pca`;
    //   })
    //   .attr("click", "false")
    //   .attr("x", 10)
    //   .attr("y", 5)
    //   .attr("transform", (d, i) => {
    //     return (
    //       "translate(" + (width - 120) + ", " + (padding.top + 7 + 20 * i) + ")"
    //     );
    //   });

    // tExit.remove();
  };

  symbolData = (data, type) => {
    let arrData = JSON.parse(JSON.stringify(data));
    let arr = [];
    arrData.forEach((item, i) => {
      arr.push({
        data: item,
        group: type
      });
    });
    return arr;
  };
  // symbol符号
  symbolFn = () => {
    const {
      initialData,
      symbolObj,
      nameObj,
      chartSet,
      startIndex,
      endIndex,
      category_color
      // symbolRadius
    } = this.state;
    let sUpdate = d3
      .select(".symbol-pca")
      .selectAll(".subsymbol-g-pca")
      .data(initialData);

    let sEnter = sUpdate.enter();
    let sExit = sUpdate.exit();
    let sUpdateChild = sUpdate
      .selectAll(".subsymbol-pca")
      .data((d, i) => this.symbolData(d.data, d.group));
    let sEnterChild = sUpdateChild.enter();
    let sExitChild = sUpdateChild.exit();

    sUpdateChild
      .attr(
        "d",
        d3
          .symbol()
          .type((d, i) => {
            return symbolObj[d.group];
          })
          // .size(50)
          .size(realR[chartSet.dotSize])
      )
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      // .attr("radius", d => symbolRadius[d.group])
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
          ")"
        );
      });

    sEnterChild
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type((d, i) => {
            return symbolObj[d.group];
          })
          // .size(50)
          .size(realR[chartSet.dotSize])
      )
      .attr("color", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("group", d => d.data[0])
      .attr("fill", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      // .attr("radius", d => symbolRadius[d.group])
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
          ")"
        );
      });

    let sTextUpdate = sUpdate
      .selectAll(".subsymbol-pca-txt")
      .data((d, i) => this.symbolData(d.data, d.group));

    let sTextEnter = sTextUpdate.enter();
    let sTextEixt = sTextUpdate.exit();

    sTextUpdate
      .text(d => d.data[0])
      .attr("visibility", (d, i) => {
        return i < nameObj[d.group].len && nameObj[d.group].checked
          ? "visible"
          : "hidden";
      })
      .attr("class", (d, i) => {
        return i < nameObj[d.group].len
          ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
          : " subsymbol-pca-txt";
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) +
            padding.top -
            Number(chartSet.dotSize) -
            5) +
          ")"
        );
      });
    sTextEnter
      .append("text")
      .attr("class", (d, i) => {
        return i < nameObj[d.group].len
          ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
          : " subsymbol-pca-txt";
      })
      .text(d => d.data[0])
      .attr("visibility", (d, i) => {
        return i < nameObj[d.group].len && nameObj[d.group].checked
          ? "visible"
          : "hidden";
      })
      .attr("font-size", 10)
      .attr("text-anchor", "middle")
      .attr("domain-baseline", "text-after-edge")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) +
            padding.top -
            Number(chartSet.dotSize) -
            5) +
          ")"
        );
      });

    let sEnterUpdate = sEnter.append("g").attr("class", (d, i) => {
      return `subsymbol-g-pca${i} subsymbol-g-pca`;
    });
    sEnterUpdate
      .selectAll("path")
      .data((d, i) => this.symbolData(d.data, d.group))
      .enter()
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type((d, i) => {
            return symbolObj[d.group];
          })
          .size(realR[chartSet.dotSize])
      )
      .attr("color", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .attr("group", d => d.data[0])
      .attr("fill", (d, i) => {
        return category_color[
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ].color;
        // return valueArr[chartSet.color_name][
        //   groupIndex[d.group] % valueArr[chartSet.color_name].length
        // ];
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
          ")"
        );
      });

    sEnterUpdate
      .selectAll("text")
      .data((d, i) => this.symbolData(d.data, d.group))
      .enter()
      .append("text")
      .attr("class", (d, i) => {
        return i < nameObj[d.group].len
          ? `subsymbol-pca-txt subsymbol-pca-txt-${d.group}`
          : " subsymbol-pca-txt";
      })
      .text(d => d.data[0])
      .attr("visibility", (d, i) => {
        return i < nameObj[d.group].len && nameObj[d.group].checked
          ? "visible"
          : "hidden";
      })
      .attr("font-size", 10)
      .attr("text-anchor", "middle")
      .attr("domain-baseline", "text-after-edge")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) +
            padding.top -
            Number(chartSet.dotSize) -
            5) +
          ")"
        );
      });

    sExit.remove();
    sExitChild.remove();
    sTextEixt.remove();
  };
  opacityChagne = i => {
    d3.selectAll(".polygon-pca").attr("opacity", 0.3);
    d3.selectAll(".subline-pca").attr("opacity", 0.3);
    d3.selectAll(".subsymbol-pca").attr("opacity", 0.3);
    d3.selectAll(".subhull-pca").attr("opacity", 0.3);
    d3.selectAll(`.polygon-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subline-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subsymbol-pca${i}`).attr("opacity", 1);
    d3.selectAll(`.subhull-pca${i}`).attr("opacity", 1);
  };
  opacityFn = () => {
    d3.selectAll(".polygon-pca").attr("opacity", 1);
    d3.selectAll(".subline-pca").attr("opacity", 1);
    d3.selectAll(".subsymbol-pca").attr("opacity", 1);
    d3.selectAll(".subhull-pca").attr("opacity", 1);
  };

  visibilityFn = (i, bool, d) => {
    const {
      chartSet,
      initialData,
      checkedArr,
      nameObj,
      category_color
    } = this.state;
    let ellipse =
      d3.select(".ellipse-pca").attr("visible") === "true" ? true : false;
    let hull = d3.select(".hull-pca").attr("visible") === "true" ? true : false;
    let line = d3.select(".line-pca").attr("visible") === "true" ? true : false;
    d3.selectAll(`.text-pca${i}`)
      .attr("fill", `${bool ? "#ccc" : "#666"}`)
      .attr("click", bool);
    d3.selectAll(`.icon-pca${i}`)
      .attr(
        "fill",
        `${
          bool
            ? "#ccc"
            : category_color[i % valueArr[chartSet.color_name].length].color
          // : valueArr[chartSet.color_name][
          //     i % valueArr[chartSet.color_name].length
          //   ]
        }`
      )
      .attr("click", bool);
    d3.selectAll(`.polygon-pca${i}`).attr(
      "visibility",
      `${ellipse ? (bool ? "hidden" : "visible") : "hidden"}`
    );
    d3.selectAll(`.subhull-pca${i}`).attr(
      "visibility",
      `${hull ? (bool ? "hidden" : "visible") : "hidden"}`
    );

    d3.selectAll(`.subline-pca${i}`).attr(
      "visibility",
      `${
        line
          ? bool
            ? "hidden"
            : checkedArr[1].checked
            ? "visible"
            : "hidden"
          : "hidden"
      }`
    );
    d3.selectAll(`.subsymbol-pca${i}`).attr(
      "visibility",
      `${bool ? "hidden" : "visible"}`
    );

    d3.selectAll(`.subsymbol-pca-txt-${d.group}`).attr(
      "visibility",
      bool ? "hidden" : "visible"
    );
    nameObj[d.group].checked = !bool;
    this.setState({
      nameObj
    });
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { width, height, checkedArr } = this.state;
    d3.selectAll(".x-grid-pca").remove();
    d3.selectAll(".y-grid-pca").remove();
    // 网格线X轴
    d3.selectAll(".xAxis-pca .tick")
      .append("line")
      .attr("class", "x-grid-pca")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -(height - padding.top - padding.bottom))
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");
    // 网格线Y轴
    d3.selectAll(".yAxis-pca .tick")
      .append("line")
      .attr("class", "y-grid-pca")
      .attr("x1", 0)
      .attr("y1", -0.12)
      .attr("x2", width - padding.left - padding.right)
      .attr("y2", 0)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");
  };

  // X轴、Y轴外围线
  lineOuter = () => {
    const { checkedArr } = this.state;
    // X轴的最外线
    let lineXAxis = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "line-xAxis-pca");
    // Y轴的最外线
    let lineYAxis = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "line-yAxis-pca");
    lineXAxis
      .append("line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr(
        "visibility",
        `${
          checkedArr[0].checked || checkedArr[2].checked ? "hidden" : "hidden"
        }`
      );

    lineYAxis
      .append("line")
      .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr(
        "visibility",
        `${
          checkedArr[0].checked || checkedArr[2].checked ? "hidden" : "hidden"
        }`
      );
  };
  // X轴、Y轴零点线
  lineCenter = () => {
    // X轴的零点
    let lineXAxisCenter = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "line-xcenter-pca");
    // Y轴的零点
    let lineYAxisCenter = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "line-ycenter-pca");
    lineXAxisCenter
      .append("line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(0) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(0) + padding.top)
      .attr("stroke", "rgba(0, 0, 0, 0.4)")
      .attr("stroke-width", 1)
      // .style("stroke-dasharray", "5 5")
      .attr("visibility", "hidden");

    lineYAxisCenter
      .append("line")
      .attr("x1", this.xScale(0) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(0) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "rgba(0, 0, 0, 0.4)")
      .attr("stroke-width", 1)
      // .style("stroke-dasharray", "5 5")
      .attr("visibility", "hidden");
  };

  // X轴坐标样式
  xAxisStyle = () => {
    const { xAxisSet } = this.state;
    // X轴的坐标样式
    d3.selectAll(".xAxis-pca text")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font);
    // .attr("transform", "rotate(30, 0, 13) ")
    // .attr("text-anchor", "start");
  };
  // Y轴坐标样式
  yAxisStyle = () => {
    const { yAxisSet } = this.state;
    d3.selectAll(".yAxis-pca text")
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font);
  };

  // 主题标题
  themeTitle = () => {
    const { width, themeSet } = this.state;
    let themeTitle = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "t-title-pca");
    themeTitle
      .append("text")
      .text(`${themeSet.main_title}`)
      .attr("x", (width - padding.left - padding.right) / 2 + padding.left)
      .attr("y", 40)
      .attr("text-anchor", "middle")
      .attr("fill", `${themeSet.main_title_color}`)
      .attr("font-size", `${themeSet.main_title_size}`)
      .attr("font-family", `${themeSet.main_title_font}`);
  };
  // X轴标题
  xAxisTitle = () => {
    const { width, height, title, startIndex, xAxisSet } = this.state;
    let xAxisTitle = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "x-title-pca");
    xAxisTitle
      .append("text")
      .text(`${xAxisSet.x_title} [${title[startIndex]}%]`)
      .attr("x", (width - padding.left - padding.right) / 2 + padding.left)
      .attr("y", `${height - 10}`)
      .attr("text-anchor", "middle")
      .attr("fill", `${xAxisSet.x_title_color}`)
      .attr("font-size", `${xAxisSet.x_title_size}`)
      .attr("font-family", `${xAxisSet.x_title_font}`);
  };
  // Y轴标题
  yAxisTitle = () => {
    const { title, endIndex, yAxisSet, height } = this.state;
    let yAxisTitle = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "y-title-pca");
    yAxisTitle
      .append("text")
      .text(`${yAxisSet.y_title} [${title[endIndex]}%]`)
      // .attr("x", "10")
      // .attr("y", "51%")
      .attr("x", -height / 2)
      .attr("y", "20")
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      // .attr("transform-origin", "10px center")
      .attr("fill", `${yAxisSet.y_title_color}`)
      .attr("font-size", `${yAxisSet.y_title_size}`)
      .attr("font-family", `${yAxisSet.y_title_font}`);
  };

  // symbol、legend的mouse、click
  mouseClick = () => {
    const { startIndex, endIndex, chartSet, nameObj } = this.state;
    let _this = this;
    d3.selectAll(".symbol-pca path")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("d", d3.symbol().size(hoverR[chartSet.dotSize]));
        d3.select(".svgtooltip")
          .html(
            `<div>X轴：${d.data[startIndex + 1]}</div><div>Y轴：${
              d.data[endIndex + 1]
            }</div><div>
             group: ${d.group}</div><div>sample: ${d.data[0]}</div>`
          )
          .style("left", `${d3.event.pageX + 15}px`)
          .style("top", `${d3.event.pageY - 27}px`)
          .style("background", "rgba(255, 255,  255, .8)")
          .style("visibility", "visible")
          .style("border-color", d3.select(this).attr("color"));
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("d", d3.symbol().size(realR[chartSet.dotSize]));
        d3.select(".svgtooltip").style("visibility", "hidden");
      });

    d3.selectAll(".legend-pca .icon-pca")
      .on("mouseover", function (d, i) {
        d3.select(`.text-pca${i}`)
          .attr("fill", "#000")
          .style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function (d, i) {
        d3.select(`.text-pca${i}`)
          .attr("fill", "#666")
          .style("font-weight", "normal");
        _this.opacityFn();
      });
    d3.selectAll(".legend-pca .text-pca")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("fill", "#000").style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("fill", "#666").style("font-weight", "normal");
        _this.opacityFn();
      });

    d3.selectAll(".legend-pca text").on("click", function (d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool, d);
    });
    d3.selectAll(".legend-pca .icon-pca").on("click", function (d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool, d);
    });
  };
  // 画图
  drawPCA = () => {
    let {
      initialData,
      axisType,
      startIndex,
      endIndex,
      width,
      height,
      chartSet,
      checkedArr
    } = this.state;
    if (!initialData.length) return;
    let container = d3.select("#pcoa-container");
    let svg = container
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-pca")
      .attr("id", "svg-pca");
    this.processData();
    // 画X轴
    svg
      .append("g")
      .attr("class", "xAxis-pca")
      .attr(
        "transform",
        "translate(" + padding.left + ", " + (height - padding.top) + ")"
      )
      .call(this.xAxis);

    // 画Y轴
    svg
      .append("g")
      .attr("class", "yAxis-pca")
      .attr("transform", "translate(" + padding.left + ", " + padding.top + ")")
      .call(this.yAxis);

    this.gridXY();
    // this.lineOuter();
    this.lineCenter();

    // 椭圆
    let ellipse = svg
      .append("g")
      .attr("class", "ellipse-pca")
      .attr("visible", "false");
    // .attr("fill-opacity", 0);

    // 外围连线
    let hull = svg
      .append("g")
      .attr("class", "hull-pca")
      .attr("visible", "false");

    // 线段
    let line = svg
      .append("g")
      .attr("class", "line-pca")
      .attr("visible", "false");

    // 画圈
    let symbol = svg.append("g").attr("class", "symbol-pca");

    // 提示信息
    let tooltip = d3
      .select("body")
      .append("div")
      .attr("class", "svgtooltip")
      .style("visibility", "hidden");

    // 图例
    let legend = svg.append("g").attr("class", "legend-pca");
    // .attr("transform", "translate(0, 17)");
    this.legendFn();
    this.symbolFn();
    this.xAxisStyle();
    this.yAxisStyle();
    this.xAxisTitle();
    this.yAxisTitle();
    this.themeTitle();

    // symbol mouseover、mouseout
    this.mouseClick();
  };

  // 数据格式转换
  dataTransform = data => {
    let arr = JSON.parse(JSON.stringify(data));
    data.forEach((item, index) => {
      Object.keys(data[index].line).forEach((key, i) => {
        arr[index].line[addLine[key]] = {
          hull: [],
          ellipse: []
        };
      });
    });
    data.forEach((item, index) => {
      Object.keys(data[index].line).forEach((key, i) => {
        data[index].line[key].hull.forEach((val, j) => {
          arr[index].line[addLine[key]].hull.push(
            JSON.parse(JSON.stringify(val)).reverse()
          );
        });
        data[index].line[key].ellipse.forEach((val, j) => {
          arr[index].line[addLine[key]].ellipse.push(
            JSON.parse(JSON.stringify(val)).reverse()
          );
        });
      });
    });
    return arr;
  };

  // 画散点图
  drawScatter = () => {
    const { width, height, taxaScore } = this.state;
    if (!taxaScore.length) return;
    let svg = d3
      .select("#pcoa-container")
      .append("svg")
      .attr("class", "svg-scatter")
      .attr("id", "svg-scatter")
      .attr("width", "100%")
      .attr("height", "100%");

    // 画X轴
    svg.append("g").attr("class", "xAxis-scatter");

    // 画Y轴
    svg.append("g").attr("class", "yAxis-scatter");

    // X轴的最外线
    // let lineXAxis = svg
    //   .append("g")
    //   .attr("class", "line-xAxis-scatter")
    //   .append("line");

    // Y轴的最外线
    // let lineYAxis = svg
    //   .append("g")
    //   .attr("class", "line-yAxis-scatter")
    //   .append("line");

    svg.append("g").attr("class", "symbol-sample-scatter");

    svg.append("g").attr("class", "symbol-scatter");

    svg.append("g").attr("class", "t-title-scatter").append("text");

    svg.append("g").attr("class", "x-title-scatter").append("text");

    svg.append("g").attr("class", "y-title-scatter").append("text");
    this.scatterUpdate();
  };
  // 散点图数据处理
  scatterData = params => {
    const { startIndex, endIndex, width, height } = this.state;
    let arr = [];
    params.forEach((item, index) => {
      arr.push([Number(item[startIndex + 1]), Number(item[endIndex + 1])]);
    });
    let minX = d3.min(arr, function (d) {
      return d[0];
    });
    let minY = d3.min(arr, function (d) {
      return d[1];
    });
    let maxX = d3.max(arr, function (d) {
      return d[0];
    });
    let maxY = d3.max(arr, function (d) {
      return d[1];
    });

    // this.sxDomain = [minX * 1.2, maxX * 1.2];
    // this.syDomain = [minY * 1.2, maxY * 1.2];
    this.sxDomain = [minX - (maxX - minX) * 0.05, maxX + (maxX - minX) * 0.05];
    this.syDomain = [minY - (maxY - minY) * 0.05, maxY + (maxY - minY) * 0.05];
    // x轴取值范围
    this.sxScale = d3
      .scaleLinear()
      .domain(this.sxDomain)
      .range([0, width - scatterPadding.left - scatterPadding.right]);

    // y轴取值范围
    this.syScale = d3
      .scaleLinear()
      .domain(this.syDomain)
      .range([height - scatterPadding.top - scatterPadding.bottom, 0]);

    // x轴
    let sxAxis = d3
      .axisBottom(this.sxScale)
      .tickSizeOuter(scatterPadding.top + scatterPadding.bottom - height);
    // y轴
    let syAxis = d3
      .axisLeft(this.syScale)
      .tickSizeOuter(scatterPadding.left + scatterPadding.right - width);
    // 画X轴
    d3.select(".xAxis-scatter")
      .attr(
        "transform",
        "translate(" +
          (scatterPadding.left + 20) +
          ", " +
          (height - scatterPadding.top) +
          ")"
      )
      .call(sxAxis);

    // 画Y轴
    d3.select(".yAxis-scatter")
      .attr(
        "transform",
        "translate(" +
          (scatterPadding.left + 20) +
          ", " +
          scatterPadding.top +
          ")"
      )
      .call(syAxis);
  };

  // X轴、Y轴最外线
  scatterLineOuter = () => {
    d3.select(".line-xAxis-scatter line")
      .attr("x1", this.sxScale(this.sxDomain[0]) + scatterPadding.left)
      .attr("y1", this.syScale(this.syDomain[1]) + scatterPadding.top)
      .attr("x2", this.sxScale(this.sxDomain[1]) + scatterPadding.left)
      .attr("y2", this.syScale(this.syDomain[1]) + scatterPadding.top)
      .attr("stroke", "currentColor")
      .attr("stroke-width", 1);

    d3.select(".line-yAxis-scatter line")
      .attr("x1", this.sxScale(this.sxDomain[1]) + scatterPadding.left)
      .attr("y1", this.syScale(this.syDomain[0]) + scatterPadding.top)
      .attr("x2", this.sxScale(this.sxDomain[1]) + scatterPadding.left)
      .attr("y2", this.syScale(this.syDomain[1]) + scatterPadding.top)
      .attr("stroke", "currentColor")
      .attr("stroke-width", 1);
  };

  // 散点图更新
  scatterUpdate = () => {
    const { chartSet, taxaScore, startIndex, endIndex } = this.state;
    if (!taxaScore.length) return;
    this.scatterData(taxaScore);

    let textUpate = d3
      .select(".symbol-sample-scatter")
      .selectAll("text")
      .data(taxaScore);
    let textEnter = textUpate.enter();
    let textExit = textUpate.exit();

    textUpate
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .text(function (d, i) {
        return d[0];
      })
      .attr("font-size", 10)
      .attr("x", (d, i) => {
        return (
          this.sxScale(Number(d[startIndex + 1])) + scatterPadding.left + 20
        );
      })
      .attr("y", (d, i) => {
        return this.syScale(Number(d[endIndex + 1])) + scatterPadding.top;
      })
      .attr("visibility", function (d, i) {
        return Number(chartSet.scatterRange) && i <= chartSet.scatterRange - 1
          ? "visible"
          : "hidden";
      })
      .attr("text-anchor", "middle")
      .attr("dy", -8);

    textEnter
      .append("text")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .text(function (d, i) {
        return d[0];
      })
      .attr("font-size", 10)
      .attr("x", (d, i) => {
        return (
          this.sxScale(Number(d[startIndex + 1])) + scatterPadding.left + 20
        );
      })
      .attr("y", (d, i) => {
        return this.syScale(Number(d[endIndex + 1])) + scatterPadding.top;
      })
      .attr("visibility", function (d, i) {
        return Number(chartSet.scatterRange) && i <= chartSet.scatterRange - 1
          ? "visible"
          : "hidden";
      })
      .attr("text-anchor", "middle")
      .attr("dy", -8);

    textExit.remove();
    let update = d3.select(".symbol-scatter").selectAll("path").data(taxaScore);
    let enter = update.enter();
    let exit = update.exit();
    update
      .attr("d", d3.symbol().type(symbolIcon[chartSet.scatterSymbol]).size(50))
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-scatter${i} subsymbol-scatter`;
      })
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.sxScale(Number(d[startIndex + 1])) + scatterPadding.left + 20) +
          ", " +
          (this.syScale(Number(d[endIndex + 1])) + scatterPadding.top) +
          ")"
        );
      })
      .attr("color", chartSet.scatterColor)
      .attr("fill", chartSet.scatterColor)
      .attr("fill-opacity", chartSet.scatterOpacity);
    enter
      .append("path")
      .attr("d", d3.symbol().type(symbolIcon[chartSet.scatterSymbol]).size(50))
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-scatter${i} subsymbol-scatter`;
      })
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.sxScale(Number(d[startIndex + 1])) + scatterPadding.left + 20) +
          ", " +
          (this.syScale(Number(d[endIndex + 1])) + scatterPadding.top) +
          ")"
        );
      })
      .attr("color", chartSet.scatterColor)
      .attr("fill", chartSet.scatterColor)
      .attr("fill-opacity", chartSet.scatterOpacity);
    exit.remove();

    // this.scatterLineOuter();
    this.sxAxisStyle();
    this.syAxisStyle();
    this.sthemeTitle();
    this.sxAxisTitle();
    this.syAxisTitle();
    this.scatterMouse();
  };

  // 散点鼠标事件
  scatterMouse = () => {
    const { startIndex, endIndex } = this.state;
    d3.selectAll(".symbol-scatter path")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("d", d3.symbol().size(100));
        d3.select(".svgtooltip")
          .html(
            `<div>X轴：${d[startIndex + 1]}</div><div>Y轴：${
              d[endIndex + 1]
            }</div><div>gene: ${d[0]}</div>`
          )
          .style("left", `${d3.event.pageX + 15}px`)
          .style("top", `${d3.event.pageY - 27}px`)
          .style("background", "rgba(255, 255,  255, .8)")
          .style("visibility", "visible")
          .style("border-color", d3.select(this).attr("color"));
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("d", d3.symbol().size(50));
        d3.select(".svgtooltip").style("visibility", "hidden");
      });
  };

  // X轴坐标样式
  sxAxisStyle = () => {
    const { xAxisSet } = this.state;
    // X轴的坐标样式
    d3.selectAll(".xAxis-scatter text")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font);
    // .attr("transform", "rotate(30, 0, 13) ")
    // .attr("text-anchor", "start");
  };
  // Y轴坐标样式
  syAxisStyle = () => {
    const { yAxisSet } = this.state;
    d3.selectAll(".yAxis-scatter text")
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font);
  };

  // 主题标题
  sthemeTitle = () => {
    const { width, themeSet } = this.state;
    d3.select(".t-title-scatter")
      .select("text")
      .text(`${themeSet.main_title}`)
      .attr(
        "x",
        (width - scatterPadding.left - scatterPadding.right) / 2 +
          scatterPadding.left
      )
      .attr("y", 40)
      .attr("text-anchor", "middle")
      .attr("fill", `${themeSet.main_title_color}`)
      .attr("font-size", `${themeSet.main_title_size}`)
      .attr("font-family", `${themeSet.main_title_font}`);
  };
  // X轴标题
  sxAxisTitle = () => {
    const { width, height, title, startIndex, xAxisSet } = this.state;
    d3.select(".x-title-scatter")
      .select("text")
      .text(`${xAxisSet.x_title} [${title[startIndex]}%]`)
      .attr(
        "x",
        (width - scatterPadding.left - scatterPadding.right) / 2 +
          scatterPadding.left
      )
      .attr("y", `${height - 5}`)
      .attr("text-anchor", "middle")
      .attr("fill", `${xAxisSet.x_title_color}`)
      .attr("font-size", `${xAxisSet.x_title_size}`)
      .attr("font-family", `${xAxisSet.x_title_font}`);
  };
  // Y轴标题
  syAxisTitle = () => {
    const { title, endIndex, yAxisSet, height } = this.state;
    d3.select(".y-title-scatter")
      .select("text")
      .text(`${yAxisSet.y_title} [${title[endIndex]}%]`)
      // .attr("x", "10")
      // .attr("y", "51%")
      .attr("x", -height / 2)
      .attr("y", "15")
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      // .attr("transform-origin", "10px center")
      .attr("fill", `${yAxisSet.y_title_color}`)
      .attr("font-size", `${yAxisSet.y_title_size}`)
      .attr("font-family", `${yAxisSet.y_title_font}`);
  };

  submitClick = () => {
    let smap = [];
    let { treat, resultArr, runBool, topN } = this.state;
    if (!resultArr.length || runBool) return;

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      topN
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (arr.length <= 1 || smap.length < 3) {
      message.warn("分组不能少于两个且总样品数不能少于3个！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(api.pca, {
      project_id: this.project_id,
      treat,
      topN,
      smap,
      jmap
    })
      .then(res => {
        if (res && res.data && res.data.code === 2000) {
          // this.setState({
          //   refresh: res.data.is_async ? true : false
          // });
          PubSub.publish("delRecordAnalysis", {
            analysisType: "transcriptome"
          });
          if (!res.data.is_async) {
            this.setState({
              recordValue: res.data.rnumber
            });
            this.pcaPlot(
              {
                project_id: this.project_id,
                record: res.data.rnumber
              },
              "exist"
            );
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
          } else {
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
          }
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
        message.error("运行失败，请重新提交！");
      });
  };

  pcaPlot = (params, type) => {
    let symbolObj = {};
    let nameObj = {};
    let topArr = [];
    let groupcheckedArr = [];
    // let symbolRadius = {};
    let selectLeftArr = [];
    // let selectLeftSizeArr = [];
    let {
      checkedArr,
      selected,
      iconSelectedArr,
      chartSet,
      old_obj
    } = this.state;
    this.setState({
      loading: true
    });
    handleFetchPostJson(api.pca_record, params)
      .then(({ data }) => {
        if (data && data.code === 2000) {
          // if (res.data.table && res.data.table.messages) {
          //   message.error(res.data.table.messages);
          //   return;
          // }
          let matrixData = data.res.table_data || [];
          let taxaData = data.res.gene_score || [];
          let originalMatrix = dataReorganization(matrixData);
          let originTaxa = dataReorganization(taxaData);
          let taxaScore = [...JSON.parse(JSON.stringify(data.res.gene_score))];
          taxaScore.shift();
          let taxaTable = dataReorganization(taxaScore);
          data.res.list.forEach((item, index) => {
            legendClass[`.subsymbol-pca${index}`] = `.icon-pca${index}`;
            symbolObj[item.group] = d3.symbolCircle;
            topArr.push({
              input: 0,
              value: item.group,
              name: item.group,
              placeholder: `[0 - ${item.data.length}]`
            });
            groupcheckedArr.push({
              name: item.group,
              checked: true
            });
            nameObj[item.group] = {
              len: 0,
              checked: true
            };
            selectLeftArr.push({
              name: item.group,
              type: "circle",
              value: `.subsymbol-pca${index}`
            });
            groupIndex[item.group] = index;
          });
          checkedArr.forEach((item, index) => {
            checkedArr[index].checked = index === 3 ? true : false;
            selected[index] = index ? false : true;
          });
          checkedArr[1].disabled = data.res.line_add ? false : true;
          iconSelectedArr[1].disabled = data.res.type === "one" ? true : false;
          iconSelectedArr[2].disabled =
            data.res.type !== "three" ? true : false;

          let category_color1 = [],
            category_arr = [];
          selectLeftArr.forEach(item => {
            category_arr.push(item.name);
          });

          category_arr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let pick_color = "";
          category_color1.forEach(item => {
            if (item.selected) {
              pick_color = item.color;
            }
          });
          if (!old_obj.pick_color) {
            let column_color = [];
            valueArr[chartSet.color_name].forEach(item => {
              let obj = {};
              obj.color = item;
              if (pick_color == item) {
                obj.selected = true;
              } else {
                obj.selected = false;
              }
              column_color.push(obj);
            });
            old_obj.category_color = category_color1;
            old_obj.pick_color = pick_color;
            old_obj.checkAll = false;
            old_obj.color_name = chartSet.color_name;
            old_obj.column_color = column_color;
          }

          this.setState(
            {
              topArr,
              topValue: topArr.length ? topArr[0].name : "",
              bottomValue: topArr.length ? topArr[0].input : "",
              placeholder: topArr.length ? topArr[0].placeholder : "暂无数据",
              taxaTable,
              taxaScore,
              selected,
              symbolObj,
              nameObj,
              selectLeftArr,
              loading: false,
              reSet: true,
              checkedArr,
              groupcheckedArr,
              checkedAll: !!data.res.list.length,
              indeterminate: false,
              axisType: "PC1_PC2",
              selectLeftValue: "A",
              selectRightValue: "circle",
              startIndex: 0,
              endIndex: 1,
              iconSelectedArr,
              chartSet: {
                ...chartSetObj,
                selectValue: this.state.chartSet.selectValue
              },
              themeSet: { ...themeSetObj },
              xAxisSet: { ...xAxisSetObj },
              yAxisSet: { ...yAxisSetObj },
              lineAdd: data.res.line_add,
              topN: data.topN,
              chartType: data.res.type,
              xyAxis: data.res.axis,
              title: data.res.var,
              width: this.container.clientWidth,
              height: this.container.clientHeight - 20,
              selectLeftValue: data.res.list[0].group,
              initialData: this.dataTransform(data.res.list),
              immutableData: this.dataTransform(data.res.list),
              columns: originalMatrix.columns,
              originalData: originalMatrix.data,
              dataSource: originalMatrix.data,
              columns_backend: originalMatrix.columns,
              plainOptions: originalMatrix.plainOptions,
              matrixTable: originalMatrix,
              taxaTable: originTaxa,

              category_color: category_color1,
              resetColor: true,
              old_obj: old_obj
            },
            () => {
              this.setState({
                reSet: false,
                resetColor: false
              });
              if (type === "exist") {
                // if (this.state.chartSet.selectValue === "PCA") {
                if (!data.res.list) {
                  message.error("分组或样品数据不满足要求！");
                  return;
                } else if (d3.select(".svg-pca").empty()) {
                  this.drawPCA();
                } else {
                  this.chartUpdate();
                }
                // } else {
                //   if (!this.state.taxaScore.length) {
                //     message.error("分组或样品数据不满足要求！");
                //     return;
                //   }
                //   if (d3.select("#svg-scatter").empty()) {
                //     this.drawScatter();
                //   } else {
                //     this.scatterUpdate();
                //   }
                // }
              } else {
                if (!data.res.list) {
                  message.error("分组或样品数据不满足要求！");
                } else {
                  this.drawPCA();
                }
              }
            }
          );
        } else {
          message.error(data.message);
          this.setState({
            loading: false
          });
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = (value, type) => {
    let params = {
      project_id: this.project_id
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
    this.pcaPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    let { height, chartSet, initialData } = this.state;
    if (!initialData.length) return;
    // let svg = document.querySelector(
    //   `#${chartSet.selectValue === "PCA" ? "svg-pca" : "svg-scatter"}`
    // );
    let svg = document.querySelector("#svg-pca");
    let xml = new XMLSerializer().serializeToString(svg);
    let width = svg.clientWidth;
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "PCA图",
      // prefix: `${chartSet.selectValue === "PCA" ? "PCA图" : "载荷图"}`,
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

  resizeChange = () => {
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight - 20
      },
      () => {
        if (this.state.chartSet.selectValue === "PCA") {
          this.chartUpdate();
        } else {
          this.scatterUpdate();
        }
      }
    );
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  storageButton = () => {
    const { recordValue, width, height, chartSet } = this.state;
    let svg = document.querySelector(
      `#${chartSet.selectValue === "PCA" ? "svg-pca" : "svg-scatter"}`
    );
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: chartSet.selectValue,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  checkedAllChange = e => {
    let {
      groupcheckedArr,
      initialData,
      immutableData,
      chartSet,
      old_obj
    } = this.state;
    if (e.target.checked) {
      initialData = JSON.parse(JSON.stringify(immutableData));
    } else {
      initialData = [];
      d3.select(".symbol-pca").attr("opacity", 0);
      d3.select(".legend-pca").attr("opacity", 0);
      d3.select(".line-pca").attr("opacity", 0);
      d3.select(".hull-pca").attr("opacity", 0);
      d3.select(".ellipse-pca").attr("opacity", 0);
    }
    groupcheckedArr.forEach((item, index) => {
      groupcheckedArr[index].checked = e.target.checked;
    });
    this.setState(
      {
        initialData,
        checkedAll: e.target.checked,
        indeterminate: false,
        groupcheckedArr
      },
      () => {
        if (initialData.length) {
          let category_color1 = [],
            category_arr = [];
          groupcheckedArr.forEach(item => {
            if (item.checked) {
              category_arr.push(item.name);
            }
          });
          category_arr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });
          let pick_color = "";
          category_color1.forEach(item => {
            if (item.selected) {
              pick_color = item.color;
            }
          });
          if (!old_obj.pick_color) {
            let column_color = [];
            valueArr[chartSet.color_name].forEach(item => {
              let obj = {};
              obj.color = item;
              if (pick_color == item) {
                obj.selected = true;
              } else {
                obj.selected = false;
              }
              column_color.push(obj);
            });
            old_obj.category_color = category_color1;
            old_obj.pick_color = pick_color;
            old_obj.checkAll = false;
            old_obj.color_name = chartSet.color_name;
            old_obj.column_color = column_color;
          }
          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_obj
            },
            () => {
              this.setState({
                resetColor: false
              });
              this.chartUpdate();
            }
          );
        }
      }
    );
  };

  checkedChange = (e, name, index) => {
    let initialData = [];
    const { groupcheckedArr, immutableData, chartSet, old_obj } = this.state;
    groupcheckedArr[index].checked = e.target.checked;
    let arr = groupcheckedArr.filter((item, index) => item.checked === true);
    groupcheckedArr.forEach((item, i) => {
      if (groupcheckedArr[i].checked) {
        initialData.push(immutableData[i]);
      }
    });

    this.setState(
      {
        initialData,
        checkedAll: arr.length === groupcheckedArr.length,
        indeterminate: !(arr.length === groupcheckedArr.length || !arr.length)
      },
      () => {
        if (!arr.length) {
          d3.select(".symbol-pca").attr("opacity", 0);
          d3.select(".legend-pca").attr("opacity", 0);
          d3.select(".line-pca").attr("opacity", 0);
          d3.select(".hull-pca").attr("opacity", 0);
          d3.select(".ellipse-pca").attr("opacity", 0);
        } else {
          let category_color1 = [],
            category_arr = [];
          groupcheckedArr.forEach(item => {
            if (item.checked) {
              category_arr.push(item.name);
            }
          });
          category_arr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let pick_color = "";
          category_color1.forEach(item => {
            if (item.selected) {
              pick_color = item.color;
            }
          });
          if (!old_obj.pick_color) {
            let column_color = [];
            valueArr[chartSet.color_name].forEach(item => {
              let obj = {};
              obj.color = item;
              if (pick_color == item) {
                obj.selected = true;
              } else {
                obj.selected = false;
              }
              column_color.push(obj);
            });
            old_obj.category_color = category_color1;
            old_obj.pick_color = pick_color;
            old_obj.checkAll = false;
            old_obj.color_name = chartSet.color_name;
            old_obj.column_color = column_color;
          }

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_obj
            },
            () => {
              this.setState({
                resetColor: false
              });
              this.chartUpdate();
            }
          );
        }
      }
    );
  };

  topChange = value => {
    const { topArr } = this.state;
    let index = topArr.findIndex((item, i) => item.name === value);
    this.setState({
      topValue: value,
      bottomValue: topArr[index].input,
      placeholder: topArr[index].placeholder
    });
  };
  bottomChange = e => {
    const { topArr, topValue, nameObj } = this.state;
    if (!numRe.test(e.target.value)) return;
    let index = topArr.findIndex((item, i) => item.name === topValue);
    topArr[index].input = e.target.value;
    nameObj[topValue].len = e.target.value;
    this.setState(
      {
        topArr,
        nameObj,
        bottomValue: e.target.value
      },
      () => {
        this.chartUpdate();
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
        modalVisible: false,
        category_color: old_obj.category_color,
        chartSet: chartSet,
        old_obj: old_obj
      },
      () => {
        const { initialData, chartSet, category_color } = this.state;
        initialData.forEach((item, index) => {
          d3.selectAll(`.polygon-pca${index}`)
            .attr(
              "fill",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            )
            .attr(
              "stroke",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            );

          d3.selectAll(`.subhull-pca${index}`)
            .attr(
              "fill",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            )
            .attr(
              "stroke",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            );

          d3.selectAll(`.subline-pca${index}`).attr(
            "stroke",
            `${
              category_color[index % valueArr[chartSet.color_name].length].color
            }`
          );

          d3.selectAll(`.subsymbol-pca${index}`)
            .attr(
              "fill",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            )
            .attr(
              "color",
              `${
                category_color[index % valueArr[chartSet.color_name].length]
                  .color
              }`
            );

          d3.selectAll(`.icon-pca${index}`).attr(
            "fill",
            `${
              category_color[index % valueArr[chartSet.color_name].length].color
            }`
          );
        });
      }
    );
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plainOptions,
      dataSource,
      columns,
      reSet,
      activeKey,
      newPlan,
      recordValue,
      checkedArr,
      selected,
      selectLeftValue,
      selectRightValue,
      selectLeftArr,
      tab,
      tableTitle,
      xyAxis,
      chartType,
      iconSelectedArr,
      runBool,
      isFold,
      topN,
      groupcheckedArr,
      indeterminate,
      checkedAll,
      topArr,
      topValue,
      bottomValue,
      placeholder,
      modalVisible,
      category_color,
      old_obj,
      resetColor
    } = this.state;
    const menu = (
      <Menu>
        {!!flatArr.length &&
          flatArr.map((item, index) => (
            <Menu.Item key={item.type}>
              <div
                style={{
                  textAlign: "center",
                  color: tab === item.type ? "#1d6af2" : "inherit"
                }}
                onClick={() => {
                  this.setState(
                    {
                      reSet: true,
                      tab: item.type,
                      tableTitle: item.name,
                      columns: this.state[item.type].columns,
                      originalData: this.state[item.type].data,
                      dataSource: this.state[item.type].data,
                      columns_backend: this.state[item.type].columns,
                      plainOptions: this.state[item.type].plainOptions
                    },
                    () => {
                      this.setState({
                        reSet: false
                      });
                    }
                  );
                }}
              >
                {item.name}
              </div>
            </Menu.Item>
          ))}
      </Menu>
    );
    const menuChart = (
      <Menu>
        {!!chartList.length &&
          chartList.map((item, index) => (
            <Menu.Item key={item.value}>
              <div
                style={{
                  textAlign: "center",
                  color:
                    chartSet.selectValue === item.value ? "#1d6af2" : "inherit"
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
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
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
          firstTitle="表达量分析"
          secondTitle="PCA分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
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
                <div
                  className="project-overview left-process-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    width: "100%"
                  }}
                >
                  <div style={{ position: "relative", marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter,
                        newPlan,
                        recordValue,
                        exportArr,
                        refresh: true,
                        chapter: delChapter,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile
                      }}
                    />
                    {/* <Dropdown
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
                          right: 106,
                          // right: refresh ? 106 : 43,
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
                        <span>{chartSet.selectValue === "PCA" ? "PCA图": "载荷图"}</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown> */}
                  </div>
                  <div
                    id="pcoa-container"
                    style={{
                      width: "100%",
                      height: "calc(100% - 58px)",
                      position: "relative",
                      overflowX: "auto",
                      overflowY: "hidden"
                    }}
                  ></div>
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
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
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
                    collapseData={PCATrans_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        app_type: "trans",
                        newPlan,
                        chapter: delChapter,
                        long_chapter,
                        recordValue,
                        delHide: true,
                        createPlan: this.createPlan,
                        project_id: this.project_id,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={topN}
                        selectOptionsArr={["500", "1000", "2000", "all"]}
                        labelName="基因数目"
                        selectChange={value => this.selectChange("topN", value)}
                        isValue={true}
                      />
                    </div>
                  </div>
                </div>
                <div className="button-container">
                  <Button
                    className="button-container-custom"
                    onClick={this.submitClick}
                  >
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </Button>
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
                          {/* <div
                            style={
                              chartSet.selectValue === "scatter"
                                ? { display: "none" }
                                : {}
                            }
                          > */}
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

                          <MultiCheckboxComponent
                            {...{
                              labelName: "图表样式",
                              checkedArr: checkedArr,
                              checkedContainer: {
                                marginTop: 15
                              },
                              checkedStyle: {
                                marginLeft: 33
                              },
                              checkboxStyle: {
                                marginRight: 5,
                                marginBottom: 15
                              },
                              checkboxChartChange: this.checkboxChartChange
                            }}
                          />
                          {/* </div> */}
                          <div
                            className="form-details"
                            // style={
                            //   chartSet.selectValue === "scatter"
                            //     ? { display: "none" }
                            //     : {}
                            // }
                          >
                            <CheckedGroup
                              labelName="显示分组"
                              indeterminate={indeterminate}
                              checkedAll={checkedAll}
                              checkedArr={groupcheckedArr}
                              checkedAllChange={this.checkedAllChange}
                              checkedChange={this.checkedChange}
                              checkedGroupStyle={{ marginBottom: 30 }}
                            />
                            <ShowGroupName
                              groupNameContainer={{ marginBottom: 30 }}
                              labelName="显示名称"
                              topArr={topArr}
                              topValue={topValue}
                              bottomValue={bottomValue}
                              placeholder={placeholder}
                              topChange={this.topChange}
                              bottomChange={this.bottomChange}
                            />

                            <span
                              className="form-label"
                              style={{ verticalAlign: "super" }}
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
                          {/* <div
                            style={
                              chartSet.selectValue === "PCA"
                                ? { display: "none" }
                                : {}
                            }
                          >
                            <InputAddonComponent
                              {...{
                                labelName: "显示基因名",
                                addonBefore: "TOP",
                                placeholder: "范围1-20",
                                inputValue: chartSet.scatterRange,
                                onChange: e =>
                                  this.scatterRangeChange(e, "scatterRange"),
                                inputAddonStyle: {
                                  marginTop: 15,
                                  marginBottom: 30
                                },
                                inputStyle: {
                                  marginLeft: 20
                                }
                              }}
                            />
                            <SelectComponent
                              selectOptionsArr={symbolArr}
                              value={chartSet.scatterSymbol}
                              labelName="点的形状"
                              defaulBool={true}
                              selectStyle={{ marginLeft: 34 }}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "scatterSymbol"
                                )
                              }
                            />
                          </div> */}
                          {/* <div
                            style={
                              chartSet.selectValue === "scatter"
                                ? { display: "none" }
                                : {}
                            }
                          > */}
                          <MultiSelectComponent
                            {...{
                              labelName: "点的形状",
                              selectLeftValue: selectLeftValue,
                              selectRightValue: selectRightValue,
                              selectLeftArr: selectLeftArr,
                              selectRightArr: symbolArr,
                              selectContainer: {
                                margin: "15px 0"
                              },
                              selectLeftChange: this.selectLeftChange,
                              selectRightChange: this.selectRightChange,
                              selectStyle: {
                                marginLeft: 34
                              },
                              selectLeftStyle: {
                                fontWeight: "normal",
                                width: 140
                              },
                              selectRightStyle: {
                                fontWeight: "normal",
                                width: 68
                              }
                            }}
                          />
                          <SelectComponent
                            selectOptionsArr={symbolR}
                            value={chartSet.dotSize}
                            labelName="点的大小"
                            defaulBool={true}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "dotSize"
                              )
                            }
                          />
                          <SelectComponent
                            selectOptionsArr={lineShapeArr}
                            value={chartSet.lineShape}
                            labelName="线条形状"
                            defaulBool={true}
                            disabled={
                              chartSet.selectValue === "scatter"
                                ? true
                                : chartType !== "one"
                                ? false
                                : true
                            }
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "lineShape"
                              )
                            }
                          />
                          {/* </div> */}
                          {/* <div
                            style={
                              chartSet.selectValue === "PCA"
                                ? { display: "none" }
                                : {}
                            }
                          >
                            <ColpickComponent
                              label_name="颜色"
                              bg_color={chartSet.scatterColor}
                              color_button="color-button-chartSet-scatter"
                            />
                          </div> */}
                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              value: chartSet.opacity,
                              // value:
                              //   chartSet.selectValue === "PCA"
                              //     ? chartSet.opacity
                              //     : chartSet.scatterOpacity,
                              labelName: "填充透明度",
                              disabled: chartType !== "one" ? false : true,
                              // disabled:
                              //   chartSet.selectValue === "scatter"
                              //     ? false
                              //     : chartType !== "one"
                              //     ? false
                              //     : true,
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 20
                              },
                              transparencyStyle: {
                                marginTop: 30,
                                marginBottom: 15
                              }
                            }}
                          />
                          <SelectComponent
                            selectOptionsArr={
                              !xyAxis
                                ? groupArr
                                : [...groupArr, { name: "PC3", value: "PC3" }]
                            }
                            value={chartSet.xValue}
                            labelName="X轴"
                            defaulBool={true}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "xValue"
                              )
                            }
                          />
                          <SelectComponent
                            selectOptionsArr={
                              !xyAxis
                                ? groupArr
                                : [...groupArr, { name: "PC3", value: "PC3" }]
                            }
                            value={chartSet.yValue}
                            labelName="Y轴"
                            defaulBool={true}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "yValue"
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
                          isValue={true}
                          inputValue={themeSet.main_title}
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
                          isValue={true}
                          inputValue={xAxisSet.x_title}
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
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
                          // rotateValue={xAxisSet.x_text_rotate}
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
                          isValue={true}
                          inputValue={yAxisSet.y_title}
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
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
                          // rotateValue={yAxisSet.y_text_rotate}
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
                  </Collapse>
                </div>
                {/* <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  {drawing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 更新中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default PCA;
