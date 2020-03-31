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
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  valueArr,
  MultiCheckboxComponent,
  MultiSelectComponent,
  Transparency,
  SelectComponent,
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import { pcoaAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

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
const iconSelectedArr = [
  {
    icon: "icon-g_confidence_ellipse",
    iconActive: "icon-confidence_ellipse",
    name: "PCoA图"
  },
  {
    icon: "icon-g_group_connection",
    iconActive: "icon-group_connection",
    name: "NMDS图"
  },
  {
    icon: "icon-g_scatter_plot",
    iconActive: "icon-scatter_plot1",
    name: "散点图"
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
    name: "距离矩阵表",
    type: "matrixTable"
  },
  {
    name: "主坐标样本得分表",
    type: "sampleTable"
  }
];

const long_chapter = "7_function/7.2_fun_pcoa";
const chapter = "fun_pcoa";
let padding = { top: 60, right: 150, bottom: 60, left: 80 };
class FunctionalUnit extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "距离矩阵表",
      reSet: false,
      loading: false,

      symbolObj: {
        // A: d3.symbolCircle,
        // B: d3.symbolCircle,
        // C: d3.symbolCircle,
        // D: d3.symbolCircle
      },
      chartSet: {
        color_name: "first_color",
        xValue: "PC1",
        yValue: "PC2",
        groupClass: ".subsymbol-pca0",
        symbolClass: ".icon-pca0",
        opacity: 0.2
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "13",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "13",
        x_text_size: "13",
        x_text_font: "Arial",
        // x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "13",
        y_text_size: "13",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      checkedArr: [
        {
          checked: false,
          txt: "添加网格线"
        },
        {
          checked: true,
          txt: "添加中心点连线"
        },
        {
          checked: false,
          txt: "原点辅助线"
        }
      ],
      selected: [true, false, false],
      // opacity: 0.2,
      groupArr: [
        {
          name: "PCo1",
          value: "PC1"
        },
        {
          name: "PCo2",
          value: "PC2"
        },
        {
          name: "PCo3",
          value: "PC3"
        }
      ],
      selectLeftArr: [
        // {
        //   name: "A",
        //   value: ".subsymbol-pca0"
        // },
        // {
        //   name: "B",
        //   value: ".subsymbol-pca1"
        // },
        // {
        //   name: "C",
        //   value: ".subsymbol-pca2"
        // },
        // {
        //   name: "D",
        //   value: ".subsymbol-pca3"
        // }
      ],
      selectLeftValue: "A",
      selectRightValue: "circle",
      axisType: "PC1_PC2",
      startIndex: 0,
      endIndex: 1,
      // inverted: false,
      title: [],
      // title: JSON.parse(JSON.stringify(apiData)).var,
      initialData: [],
      // initialData: JSON.parse(JSON.stringify(apiData)).list,
      tab: "matrixTable",
      matrixTable: {},
      sampleTable: {},

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      dist: "weighted_unifrac",
      c_level: "0.95"
    };
    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("pcoa-container");
    this.pcoaPlot(
      {
        project_id: this.project_id
      },
      "origin"
    );
  }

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
  chartUpate = () => {
    let {
      axisType,
      title,
      startIndex,
      endIndex,
      initialData,
      checkedArr,
      chartSet,
      symbolObj,
      xAxisSet,
      yAxisSet
    } = this.state;
    this.processData();
    // 画X轴
    d3.select(".xAxis-pca").call(this.xAxis);
    // 画Y轴
    d3.select(".yAxis-pca").call(this.yAxis);
    d3.select(".x-title-pca text").text(
      `${xAxisSet.x_title}[${title[startIndex]}]`
    );
    d3.select(".y-title-pca text").text(
      `${yAxisSet.y_title}[${title[endIndex]}]`
    );
    d3.select(".line-xcenter-pca line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(0) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(0) + padding.top);

    d3.select(".line-ycenter-pca line")
      .attr("x1", this.xScale(0) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(0) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

    d3.select(".line-xAxis-pca line")
      .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

    d3.select(".line-yAxis-pca line")
      .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

    initialData.forEach((item, index) => {
      // 椭圆
      d3.select(`.polygon-pca${index}`)
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("points", this.ellipseTrans(item.line[axisType].ellipse).join(" "));

      // 连线
      let lUpdate = d3.selectAll(`.subline-pca${index}`).data(item.data);
      let lEnter = lUpdate.enter();
      let lExit = lUpdate.exit();
      lUpdate
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("x1", this.xScale(item.center[0][startIndex]) + padding.left)
        .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
        .attr("x2", d => {
          return this.xScale(Number(d[startIndex + 1])) + padding.left;
        })
        .attr("y2", d => {
          return this.yScale(Number(d[endIndex + 1])) + padding.top;
        });
      lEnter
        .append("line")
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("x1", this.xScale(item.center[0][startIndex]) + padding.left)
        .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
        .attr("x2", d => {
          return this.xScale(Number(d[startIndex + 1])) + padding.left;
        })
        .attr("y2", d => {
          return this.yScale(Number(d[endIndex + 1])) + padding.top;
        })
        .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
        .attr("class", `subline-pca${index} subline-pca`)
        .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
        .attr("stroke-opacity", 0.3);
      lExit.remove();

      // symbol
      let sUpdate = d3.selectAll(`.subsymbol-pca${index}`).data(item.data);
      let sEnter = sUpdate.enter();
      let sExit = sUpdate.exit();
      sUpdate
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("transform", (d, i) => {
          return (
            "translate(" +
            (this.xScale(Number(d[startIndex + 1])) + padding.left) +
            ", " +
            (this.yScale(Number(d[endIndex + 1])) + padding.top) +
            ")"
          );
        });
      sEnter
        .append("path")
        .attr(
          "d",
          d3
            .symbol()
            .type(symbolObj[item.group])
            .size(50)
        )
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("color", `${valueArr[chartSet.color_name][index]}`)
        .attr("group", item.group)
        .attr("fill", `${valueArr[chartSet.color_name][index]}`)
        .attr("class", `subsymbol-pca${index} subsymbol-pca`)
        .attr("transform", (d, i) => {
          return (
            "translate(" +
            (this.xScale(Number(d[startIndex + 1])) + padding.left) +
            ", " +
            (this.yScale(Number(d[endIndex + 1])) + padding.top) +
            ")"
          );
        });
      sExit.remove();

      // 外围连线
      let visible = d3.select(".hull-pca").attr("visible");
      let empty = d3.selectAll(".hull-pca polygon").empty();
      if (visible === "true" && empty) {
        d3.select(".hull-pca")
          .attr("visible", "true")
          .append("polygon")
          .attr("points", this.ellipseTrans(item.line[axisType].hull).join(" "))
          .transition()
          .duration(300)
          .ease(d3.easeLinear)
          .attr("class", `subhull-pca${index} subhull-pca`)
          .attr("fill", `${valueArr[chartSet.color_name][index]}`)
          .attr("fill-opacity", chartSet.opacity)
          .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
          .attr("stroke-opacity", 0.6)
          .attr("stroke-width", 1)
          .attr("visibility", "visible")
          .style("stroke-dasharray", "5 5 20");
      } else if (!empty) {
        d3.select(`.subhull-pca${index}`)
          .transition()
          .duration(1000)
          .ease(d3.easeLinear)
          .attr("points", this.ellipseTrans(item.line[axisType].hull).join(" "));
      }
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let {
      chartSet,
      initialData,
      axisType,
      startIndex,
      endIndex
      // xAxisSet,
      // yAxisSet,
      // title,
      // checkedArr,
      // symbolObj
      // inverted
    } = this.state;
    if (obj_name === "chartSet") {
      if (name === "color_name") {
        initialData.forEach((item, index) => {
          d3.selectAll(`.polygon-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("stroke", `${valueArr[value][index]}`);

          d3.selectAll(`.subhull-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("stroke", `${valueArr[value][index]}`);

          d3.selectAll(`.subline-pca${index}`).attr(
            "stroke",
            `${valueArr[value][index]}`
          );

          d3.selectAll(`.subsymbol-pca${index}`)
            .attr("fill", `${valueArr[value][index]}`)
            .attr("color", `${valueArr[value][index]}`);

          d3.select(`.icon-pca${index}`).attr(
            "fill",
            `${valueArr[value][index]}`
          );
        });
      } else if (name === "xValue") {
        if (value === chartSet.yValue) {
          message.warn("X轴不能和Y轴的值相同！");
          return;
        } else {
          startIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = value + "_" + chartSet.yValue;
          this.setState(
            {
              axisType,
              startIndex
            },
            () => {
              this.chartUpate();
            }
          );
          // inverted =
          //   value === "PC3" || (value === "PC2" && chartSet.yValue === "PC1")
          //     ? true
          //     : false;
          // this.processData(type);
          // // 画X轴
          // d3.select(".xAxis-pca").call(this.xAxis);
          // // 画Y轴
          // d3.select(".yAxis-pca").call(this.yAxis);
          // d3.select(".x-title-pca text").text(
          //   `${xAxisSet.x_title}[${title[startIndex]}]`
          // );
          // d3.select(".y-title-pca text").text(
          //   `${yAxisSet.y_title}[${title[endIndex]}]`
          // );
          // d3.select(".line-xcenter-pca line")
          //   .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
          //   .attr("y1", this.yScale(0) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(0) + padding.top);

          // d3.select(".line-ycenter-pca line")
          //   .attr("x1", this.xScale(0) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
          //   .attr("x2", this.xScale(0) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

          // d3.select(".line-xAxis-pca line")
          //   .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

          // d3.select(".line-yAxis-pca line")
          //   .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

          // initialData.forEach((item, index) => {
          //   // 椭圆
          //   d3.select(`.polygon-pca${index}`)
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "points",
          //       this.ellipseTrans(item.line[type].ellipse).join(" ")
          //     );

          //   // 连线
          //   let lUpdate = d3.selectAll(`.subline-pca${index}`).data(item.data);
          //   let lEnter = lUpdate.enter();
          //   let lExit = lUpdate.exit();
          //   lUpdate
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "x1",
          //       this.xScale(item.center[0][startIndex]) + padding.left
          //     )
          //     .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
          //     .attr("x2", d => {
          //       return this.xScale(Number(d[startIndex + 1])) + padding.left;
          //     })
          //     .attr("y2", d => {
          //       return this.yScale(Number(d[endIndex + 1])) + padding.top;
          //     });
          //   lEnter
          //     .append("line")
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "x1",
          //       this.xScale(item.center[0][startIndex]) + padding.left
          //     )
          //     .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
          //     .attr("x2", d => {
          //       return this.xScale(Number(d[startIndex + 1])) + padding.left;
          //     })
          //     .attr("y2", d => {
          //       return this.yScale(Number(d[endIndex + 1])) + padding.top;
          //     })
          //     .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
          //     .attr("class", `subline-pca${index} subline-pca`)
          //     .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("stroke-opacity", 0.3);
          //   lExit.remove();

          //   // symbol
          //   let sUpdate = d3
          //     .selectAll(`.subsymbol-pca${index}`)
          //     .data(item.data);
          //   let sEnter = sUpdate.enter();
          //   let sExit = sUpdate.exit();
          //   sUpdate
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr("transform", (d, i) => {
          //       return (
          //         "translate(" +
          //         (this.xScale(Number(d[startIndex + 1])) + padding.left) +
          //         ", " +
          //         (this.yScale(Number(d[endIndex + 1])) + padding.top) +
          //         ")"
          //       );
          //     });
          //   sEnter
          //     .append("path")
          //     .attr(
          //       "d",
          //       d3
          //         .symbol()
          //         .type(symbolObj[item.group])
          //         .size(50)
          //     )
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr("color", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("group", item.group)
          //     .attr("fill", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("class", `subsymbol-pca${index} subsymbol-pca`)
          //     .attr("transform", (d, i) => {
          //       return (
          //         "translate(" +
          //         (this.xScale(Number(d[startIndex + 1])) + padding.left) +
          //         ", " +
          //         (this.yScale(Number(d[endIndex + 1])) + padding.top) +
          //         ")"
          //       );
          //     });
          //   sExit.remove();

          //   // 外围连线
          //   let visible = d3.select(".hull-pca").attr("visible");
          //   let empty = d3.selectAll(".hull-pca polygon").empty();
          //   if (visible === "true" && empty) {
          //     d3.select(".hull-pca")
          //       .attr("visible", "true")
          //       .append("polygon")
          //       .attr(
          //         "points",
          //         this.ellipseTrans(item.line[type].hull).join(" ")
          //       )
          //       .transition()
          //       .duration(300)
          //       .ease(d3.easeLinear)
          //       .attr("class", `subhull-pca${index} subhull-pca`)
          //       .attr("fill", `${valueArr[chartSet.color_name][index]}`)
          //       .attr("fill-opacity", chartSet.opacity)
          //       .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
          //       .attr("stroke-opacity", 0.6)
          //       .attr("stroke-width", 1)
          //       .attr("visibility", "visible")
          //       .style("stroke-dasharray", "5 5 20");
          //   } else if (!empty) {
          //     d3.select(`.subhull-pca${index}`)
          //       .transition()
          //       .duration(1000)
          //       .ease(d3.easeLinear)
          //       .attr(
          //         "points",
          //         this.ellipseTrans(item.line[type].hull).join(" ")
          //       );
          //   }
          // });
        }
      } else {
        if (value === chartSet.xValue) {
          message.warn("Y轴不能和X轴的值相同！");
          return;
        } else {
          endIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = chartSet.xValue + "_" + value;
          // inverted =
          //   chartSet.xValue === "PC3" ||
          //   (chartSet.xValue === "PC2" && value === "PC1")
          //     ? true
          //     : false;
          this.setState(
            {
              axisType,
              endIndex
            },
            () => {
              this.chartUpate();
            }
          );
          // this.processData(type);
          // // 画X轴
          // d3.select(".xAxis-pca").call(this.xAxis);
          // // 画Y轴
          // d3.select(".yAxis-pca").call(this.yAxis);
          // d3.select(".x-title-pca text").text(
          //   `${xAxisSet.x_title}[${title[startIndex]}]`
          // );
          // d3.select(".y-title-pca text").text(
          //   `${yAxisSet.y_title}[${title[endIndex]}]`
          // );
          // d3.select(".line-xcenter-pca line")
          //   .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
          //   .attr("y1", this.yScale(0) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(0) + padding.top);

          // d3.select(".line-ycenter-pca line")
          //   .attr("x1", this.xScale(0) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
          //   .attr("x2", this.xScale(0) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);
          // d3.select(".line-xAxis-pca line")
          //   .attr("x1", this.xScale(this.xDomain[0]) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[1]) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

          // d3.select(".line-yAxis-pca line")
          //   .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
          //   .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
          //   .attr("y2", this.yScale(this.yDomain[1]) + padding.top);

          // initialData.forEach((item, index) => {
          //   // 椭圆
          //   d3.select(`.polygon-pca${index}`)
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "points",
          //       this.ellipseTrans(item.line[type].ellipse).join(" ")
          //     );

          //   // 连线
          //   let lUpdate = d3.selectAll(`.subline-pca${index}`).data(item.data);
          //   let lEnter = lUpdate.enter();
          //   let lExit = lUpdate.exit();

          //   lUpdate
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "x1",
          //       this.xScale(item.center[0][startIndex]) + padding.left
          //     )
          //     .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
          //     .attr("x2", d => {
          //       return this.xScale(Number(d[startIndex + 1])) + padding.left;
          //     })
          //     .attr("y2", d => {
          //       return this.yScale(Number(d[endIndex + 1])) + padding.top;
          //     });
          //   lEnter
          //     .append("line")
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "x1",
          //       this.xScale(item.center[0][startIndex]) + padding.left
          //     )
          //     .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
          //     .attr("x2", d => {
          //       return this.xScale(Number(d[startIndex + 1])) + padding.left;
          //     })
          //     .attr("y2", d => {
          //       return this.yScale(Number(d[endIndex + 1])) + padding.top;
          //     })
          //     .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
          //     .attr("class", `subline-pca${index} subline-pca`)
          //     .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("stroke-opacity", 0.3);
          //   lExit.remove();

          //   // symbol
          //   let sUpdate = d3
          //     .selectAll(`.subsymbol-pca${index}`)
          //     .data(item.data);
          //   let sEnter = sUpdate.enter();
          //   let sExit = sUpdate.exit();
          //   sUpdate
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr("transform", (d, i) => {
          //       return (
          //         "translate(" +
          //         (this.xScale(Number(d[startIndex + 1])) + padding.left) +
          //         ", " +
          //         (this.yScale(Number(d[endIndex + 1])) + padding.top) +
          //         ")"
          //       );
          //     });
          //   sEnter
          //     .append("path")
          //     .transition()
          //     .duration(1000)
          //     .ease(d3.easeLinear)
          //     .attr(
          //       "d",
          //       d3
          //         .symbol()
          //         .type(symbolObj[item.group])
          //         .size(50)
          //     )
          //     .attr("color", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("group", item.group)
          //     .attr("fill", `${valueArr[chartSet.color_name][index]}`)
          //     .attr("class", `subsymbol-pca${index} subsymbol-pca`)
          //     .attr("transform", (d, i) => {
          //       return (
          //         "translate(" +
          //         (this.xScale(Number(d[startIndex + 1])) + padding.left) +
          //         ", " +
          //         (this.yScale(Number(d[endIndex + 1])) + padding.top) +
          //         ")"
          //       );
          //     });
          //   sExit.remove();

          //   // 外围连线
          //   let visible = d3.select(".hull-pca").attr("visible");
          //   let empty = d3.selectAll(".hull-pca polygon").empty();
          //   if (visible === "true" && empty) {
          //     d3.select(".hull-pca")
          //       .attr("visible", "true")
          //       .append("polygon")
          //       .attr(
          //         "points",
          //         this.ellipseTrans(item.line[type].hull).join(" ")
          //       )
          //       .transition()
          //       .duration(300)
          //       .ease(d3.easeLinear)
          //       .attr("class", `subhull-pca${index} subhull-pca`)
          //       .attr("fill", `${valueArr[chartSet.color_name][index]}`)
          //       .attr("fill-opacity", chartSet.opacity)
          //       .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
          //       .attr("stroke-opacity", 0.6)
          //       .attr("stroke-width", 1)
          //       .attr("visibility", "visible")
          //       .style("stroke-dasharray", "5 5 20");
          //   } else if (!empty) {
          //     d3.select(`.subhull-pca${index}`)
          //       .transition()
          //       .duration(1000)
          //       .ease(d3.easeLinear)
          //       .attr(
          //         "points",
          //         this.ellipseTrans(item.line[type].hull).join(" ")
          //       );
          // }
          // });
        }
      }
    }
    chartSet[name] = value;
    this.setState({
      chartSet
      // startIndex,
      // endIndex,
      // type
      // inverted
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      title,
      startIndex,
      endIndex
    } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".t-title-pca text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".x-title-pca text").text(`${value}[${title[startIndex]}]`);
    } else {
      yAxisSet[name] = value;
      d3.select(".y-title-pca text").text(`${value}[${title[endIndex]}]`);
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    let tTitle = d3.select(".t-title-pca text");
    let xTitle = d3.select(".x-title-pca text");
    let yTitle = d3.select(".y-title-pca text");
    let xStyle = d3.selectAll(".xAxis-pca text");
    let yStyle = d3.selectAll(".yAxis-pca text");

    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
        tTitle.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        tTitle.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xTitle.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xTitle.attr("font-size", value);
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xStyle.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xStyle.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yTitle.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yTitle.attr("font-size", value);
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yStyle.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yStyle.attr("font-size", value);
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
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".t-title-pca text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".x-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-pca text").attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".y-title-pca text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-pca text").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet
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
      d3.selectAll(".line-xAxis-pca line").attr(
        "visibility",
        checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.selectAll(".line-yAxis-pca line").attr(
        "visibility",
        checkedArr[2].checked ? "visible" : checked ? "visible" : "hidden"
      );
    } else if (index === 1) {
      initialData.forEach((item, i) => {
        let visibility = d3.selectAll(`.subsymbol-pca${i}`).attr("visibility");
        if (visibility !== "hidden") {
          d3.selectAll(`.line-pca .subline-pca${i}`).attr(
            "visibility",
            checked ? "visible" : "hidden"
          );
        }
      });
    } else {
      d3.selectAll(".line-xAxis-pca line").attr(
        "visibility",
        checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.selectAll(".line-yAxis-pca line").attr(
        "visibility",
        checkedArr[0].checked ? "visible" : checked ? "visible" : "hidden"
      );
      d3.select(".line-xcenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.select(".line-ycenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
    }

    this.setState({
      checkedArr
    });
  };

  // 图表类型
  selectClick = index => {
    let { selected } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    if (!index) {
      this.ellipseFn();
    } else if (index === 1) {
      this.hullFn();
    } else {
      this.ellHullLine();
    }
    this.setState({
      selected
    });
  };

  selectLeftChange = value => {
    const { chartSet } = this.state;
    chartSet.groupClass = value;
    chartSet.symbolClass = legendClass[value];

    this.setState({
      chartSet,
      selectLeftValue: value
    });
  };
  selectRightChange = value => {
    const { chartSet, selectLeftValue, symbolObj } = this.state;
    d3.selectAll(chartSet.groupClass).attr(
      "d",
      d3.symbol().type(symbolIcon[value])
    );
    d3.selectAll(chartSet.symbolClass).attr(
      "d",
      d3.symbol().type(symbolIcon[value])
    );
    symbolObj[selectLeftValue] = symbolIcon[value];
    this.setState({
      selectRightValue: value
    });
  };

  // 透明度
  transparencyChange = value => {
    const { chartSet } = this.state;
    chartSet.opacity = value;
    d3.selectAll(".ellipse-pca polygon").attr("fill-opacity", value);
    d3.selectAll(".hull-pca polygon").attr("fill-opacity", value);
    this.setState({
      chartSet
    });
  };

  // 返回X、Y轴的区间
  processData = () => {
    let { width, height, initialData, axisType } = this.state;
    // console.log(data);
    // console.log(type);
    let arr = [];
    initialData.forEach((item, index) => {
      arr.push(...item.line[axisType].ellipse, ...item.line[axisType].hull);
      // arr.push(...JSON.parse(JSON.stringify(item.line[type].ellipse)), JSON.parse(JSON.stringify(item.line[type].hull)));
    });
    let minX = d3.min(arr, function(d) {
      return d[0];
    });
    let minY = d3.min(arr, function(d) {
      return d[1];
    });
    let maxX = d3.max(arr, function(d) {
      return d[0];
    });
    let maxY = d3.max(arr, function(d) {
      return d[1];
    });

    // return {
    //   xDomain: [minX * 1.2, maxX * 1.2],
    //   yDomain: [minY * 1.2, maxY * 1.2]
    // };
    this.xDomain = [minX * 1.2, maxX * 1.2];
    this.yDomain = [minY * 1.2, maxY * 1.2];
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
    this.xAxis = d3.axisBottom().scale(this.xScale);
    // y轴
    this.yAxis = d3.axisLeft().scale(this.yScale);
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
    const { chartSet, initialData } = this.state;
    // d3.selectAll(".legend-pca .icon-pca")
    //   .attr("click", "false")
    //   .attr("fill", "red");
    d3.selectAll(".legend-pca text")
      .attr("click", "false")
      .attr("fill", "#666");

    initialData.forEach((item, index) => {
      d3.select(`.icon-pca${index}`)
        .attr("click", "false")
        .attr("fill", valueArr[chartSet.color_name][index]);
    });
  };

  // 所有网格线显示隐藏
  gridAll = (bool, value) => {
    d3.select(".line-xcenter-pca line").attr("visibility", value);
    d3.select(".line-ycenter-pca line").attr("visibility", value);
    d3.select(".line-xAxis-pca line").attr("visibility", value);
    d3.select(".line-yAxis-pca line").attr("visibility", value);
  };
  // 画椭圆
  ellipseFn = () => {
    const { checkedArr } = this.state;
    this.legendChild();
    d3.select(".hull-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".ellipse-pca")
      .attr("visible", "true")
      .selectAll("polygon")
      .attr("visibility", "visible");
    d3.select(".line-pca")
      .attr("visible", "true")
      .selectAll("line")
      .attr("visibility", checkedArr[1].checked ? "visible" : "hidden");
  };

  // 画外围连线
  hullFn = () => {
    let { initialData, chartSet, axisType, checkedArr } = this.state;
    this.legendChild();
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".line-pca")
      .attr("visible", "true")
      .selectAll(".subline-pca")
      .attr("visibility", checkedArr[1].checked ? "visible" : "hidden");

    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");

    if (!d3.selectAll(".hull-pca polygon").empty()) {
      d3.select(".hull-pca")
        .attr("visible", "true")
        .selectAll("polygon")
        .attr("visibility", "visible");
      return;
    }
    let hull = d3.select(".hull-pca");
    initialData.forEach((item, index) => {
      hull
        .attr("visible", "true")
        .append("polygon")
        .attr("points", this.ellipseTrans(item.line[axisType].hull).join(" "))
        .transition()
        .duration(300)
        .ease(d3.easeLinear)
        .attr("class", `subhull-pca${index} subhull-pca`)
        .attr("fill", `${valueArr[chartSet.color_name][index]}`)
        .attr("fill-opacity", chartSet.opacity)
        .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
        .attr("stroke-opacity", 0.6)
        .attr("stroke-width", 1)
        .attr("visibility", "visible")
        .style("stroke-dasharray", "5 5 20");
    });
  };

  // 散点
  ellHullLine = () => {
    d3.selectAll(".subsymbol-pca").attr("visibility", "visible");
    this.legendChild();
    d3.select(".ellipse-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    d3.select(".hull-pca")
      .attr("visible", "false")
      .selectAll("polygon")
      .attr("visibility", "hidden");
    // d3.select(".line-pca")
    //   .attr("visible", "false")
    //   .selectAll("line")
    //   .attr("visibility", "hidden");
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

  visibilityFn = (i, bool) => {
    const { chartSet, initialData, checkedArr } = this.state;
    let ellipse =
      d3.select(".ellipse-pca").attr("visible") === "true" ? true : false;
    let hull = d3.select(".hull-pca").attr("visible") === "true" ? true : false;
    let line = d3.select(".line-pca").attr("visible") === "true" ? true : false;
    d3.selectAll(`.text-pca${i}`)
      .attr("fill", `${bool ? "#ccc" : "#666"}`)
      .attr("click", bool);
    d3.selectAll(`.icon-pca${i}`)
      .attr("fill", `${bool ? "#ccc" : valueArr[chartSet.color_name][i]}`)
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
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { width, height } = this.state;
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
      .attr("visibility", "hidden")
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
      .attr("visibility", "hidden")
      .style("stroke-dasharray", "5 5");
  };

  // X轴、Y轴外围线
  lineOuter = () => {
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
      .attr("visibility", "hidden");

    lineYAxis
      .append("line")
      .attr("x1", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y1", this.yScale(this.yDomain[0]) + padding.top)
      .attr("x2", this.xScale(this.xDomain[1]) + padding.left)
      .attr("y2", this.yScale(this.yDomain[1]) + padding.top)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", "hidden");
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
    // X轴的坐标样式
    d3.selectAll(".xAxis-pca text")
      .attr("fill", "blue")
      .attr("font-size", 12)
      .attr("font-family", "宋体");
    // .attr("transform", "rotate(30, 0, 13) ")
    // .attr("text-anchor", "start");
  };
  // Y轴坐标样式
  yAxisStyle = () => {
    d3.selectAll(".yAxis-pca text")
      .attr("fill", "blue")
      .attr("font-size", 12)
      .attr("font-family", "宋体");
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
      .text(`${xAxisSet.x_title}[${title[startIndex]}]`)
      .attr("x", (width - padding.left - padding.right) / 2 + padding.left)
      .attr("y", `${height - 10}`)
      .attr("text-anchor", "middle")
      .attr("fill", `${xAxisSet.x_title_color}`)
      .attr("font-size", `${xAxisSet.x_title_size}`)
      .attr("font-family", `${xAxisSet.x_title_font}`);
  };
  // Y轴标题
  yAxisTitle = () => {
    const { title, endIndex, yAxisSet } = this.state;
    let yAxisTitle = d3
      .select(".svg-pca")
      .append("g")
      .attr("class", "y-title-pca");
    yAxisTitle
      .append("text")
      .text(`${yAxisSet.y_title}[${title[endIndex]}]`)
      .attr("x", "10")
      .attr("y", "51%")
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .attr("transform-origin", "10px center")
      .attr("fill", `${yAxisSet.y_title_color}`)
      .attr("font-size", `${yAxisSet.y_title_size}`)
      .attr("font-family", `${yAxisSet.y_title_font}`);
  };
  // 画图
  drawPCA = () => {
    let _this = this;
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
    let container = d3.select("#pcoa-container");
    let svg = container
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-pca")
      .attr("id", "svg");

    // x、y轴范围
    // let xyObj = this.processData(initialData, type);
    // this.xDomain = xyObj.xDomain;
    // this.yDomain = xyObj.yDomain;
    // // x轴取值范围
    // this.xScale = d3
    //   .scaleLinear()
    //   .domain(this.xDomain)
    //   .range([0, width - padding.left - padding.right]);

    // // y轴取值范围
    // this.yScale = d3
    //   .scaleLinear()
    //   .domain(this.yDomain)
    //   .range([height - padding.top - padding.bottom, 0]);

    // // x轴
    // let xAxis = d3.axisBottom().scale(this.xScale);
    // // y轴
    // let yAxis = d3.axisLeft().scale(this.yScale);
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
    this.lineOuter();
    this.lineCenter();

    // 椭圆
    let ellipse = svg
      .append("g")
      .attr("class", "ellipse-pca")
      .attr("visible", "true")
      .attr("fill-opacity", 0);

    // 外围连线
    let hull = svg
      .append("g")
      .attr("class", "hull-pca")
      .attr("visible", "false");

    // 线段
    let line = svg
      .append("g")
      .attr("class", "line-pca")
      .attr("visible", "true");

    // 画圈
    let symbol = svg.append("g").attr("class", "symbol-pca");

    // 提示信息
    let tooltip = d3
      .select("body")
      .append("div")
      .attr("class", "svgtooltip")
      .style("visibility", "hidden");

    initialData.forEach((item, index) => {
      // 图例
      let legend = svg
        .append("g")
        .attr("class", `legend-pca${index} legend-pca`)
        .attr(
          "transform",
          "translate(" + (width - 120) + ", " + (50 + 20 * index) + ")"
        );
      legend
        .append("path")
        .attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(110)
        )
        .attr("click", "false")
        .attr("cursor", "pointer")
        .attr("class", `icon-pca${index} icon-pca`)
        .attr("fill", `${valueArr[chartSet.color_name][index]}`);
      legend
        .append("text")
        .text(item.group)
        .attr("font-size", 12)
        .attr("fill", "#666")
        .attr("cursor", "pointer")
        .attr("class", `text-pca${index} text-pca`)
        .attr("click", "false")
        .attr("x", 10)
        .attr("y", 5);

      // 椭圆
      ellipse
        .append("polygon")
        .attr("points", this.ellipseTrans(item.line[axisType].ellipse).join(" "))
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("class", `polygon-pca${index} polygon-pca`)
        .attr("fill", `${valueArr[chartSet.color_name][index]}`)
        .attr("fill-opacity", chartSet.opacity)
        .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
        .attr("stroke-opacity", 0.6)
        .style("stroke-dasharray", "5 5 20");

      // 连线
      line
        .selectAll(".line-pca")
        .append("g")
        .data(item.data)
        .enter()
        .append("line")
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("x1", this.xScale(item.center[0][startIndex]) + padding.left)
        .attr("y1", this.yScale(item.center[0][endIndex]) + padding.top)
        .attr("x2", d => {
          return this.xScale(Number(d[startIndex + 1])) + padding.left;
        })
        .attr("y2", d => {
          return this.yScale(Number(d[endIndex + 1])) + padding.top;
        })
        .attr("visibility", checkedArr[1].checked ? "visible" : "hidden")
        .attr("class", `subline-pca${index} subline-pca`)
        .attr("stroke", `${valueArr[chartSet.color_name][index]}`)
        .attr("stroke-opacity", 0.3);
      // 符号
      symbol
        .selectAll(".symbol-pca")
        .append("g")
        .data(item.data)
        .enter()
        .append("path")
        .attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(50)
        )
        .attr("color", `${valueArr[chartSet.color_name][index]}`)
        .attr("group", item.group)
        .attr("fill", `${valueArr[chartSet.color_name][index]}`)
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr("class", `subsymbol-pca${index} subsymbol-pca`)
        .attr("transform", (d, i) => {
          return (
            "translate(" +
            (this.xScale(Number(d[startIndex + 1])) + padding.left) +
            ", " +
            (this.yScale(Number(d[endIndex + 1])) + padding.top) +
            ")"
          );
        });
    });

    this.themeTitle();
    this.xAxisTitle();
    this.yAxisTitle();

    // symbol mouseover、mouseout
    d3.selectAll(".symbol-pca path")
      .on("mouseover", function(d, i) {
        d3.select(this).attr("d", d3.symbol().size(100));
        d3.select(".svgtooltip")
          .html(
            `<div>X轴：${d[startIndex + 1]}</div><div>Y轴：${
              d[endIndex + 1]
            }</div><div>
             group: ${d3.select(this).attr("group")}</div><div>sample: ${
              d[0]
            }</div>`
          )
          .style("left", `${d3.event.pageX + 15}px`)
          .style("top", `${d3.event.pageY - 27}px`)
          .style("background", "rgba(255, 255,  255, .8)")
          .style("visibility", "visible")
          .style("border-color", d3.select(this).attr("color"));
      })
      .on("mouseout", function(d, i) {
        d3.select(this).attr(
          "d",
          d3
            .symbol()
            .type(d3.symbolCircle)
            .size(50)
        );
        d3.select(".svgtooltip").style("visibility", "hidden");
      });

    d3.selectAll(".legend-pca")
      .on("mouseover", function(d, i) {
        d3.select(this)
          .select("text")
          .attr("fill", "#000")
          .style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function(d, i) {
        d3.select(this)
          .select("text")
          .attr("fill", "#666")
          .style("font-weight", "normal");
        _this.opacityFn();
      });

    d3.selectAll(".legend-pca text").on("click", function(d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool);
    });
    d3.selectAll(".legend-pca .icon-pca").on("click", function(d, i) {
      var bool =
        d3.selectAll(`.text-pca${i}`).attr("click") === "false" ? true : false;
      _this.visibilityFn(i, bool);
    });
  };

  // 数据格式转换
  dataTransform = data => {
    let arr = JSON.parse(JSON.stringify(data));
    data.forEach((item, index) => {
      Object.keys(data[index].line).forEach((key, i) => {
        data[index].line[key].hull.forEach((val, j) => {
          arr[index].line[addLine[key]] = {
            hull: [],
            ellipse: []
          };
        });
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

  submitClick = () => {
    let smap = [];
    let { treat, resultArr, dist, c_level } = this.state;
    if (!resultArr.length) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    handleFetchPostJson(processApi.pcoa, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      method: dist,
      c_level: c_level
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.setState({
          recordValue: res.data.rnumber
        });
        this.pcoaPlot(
          {
            project_id: this.project_id,
            record: res.data.rnumber
          },
          "exist"
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  pcoaPlot = (params, type) => {
    let { symbolObj, selectLeftArr, selectLeftValue } = this.state;
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.pcoa_plot, params).then(res => {
      if (res.data && res.data.code === 2000) {
        // let table_data = res.data.table.table_data || [];
        // let originalResponse = dataReorganization(table_data);
        // this.setState(
        //   {
        //     columns: originalResponse.columns,
        //     originalData: originalResponse.data,
        //     columns_backend: originalResponse.columns,
        //     plainOptions: originalResponse.plainOptions,
        //     reSet: true,
        //     loading: false
        //   },
        //   () => {
        //     this.setState({
        //       dataSource: originalResponse.data,
        //       reSet: false
        //     });
        //   }
        // );
        let matrixData = res.data.table.table_data || [];
        let sampleData = res.data.show_data || [];
        let originalMatrix = dataReorganization(matrixData);
        let originalSample = dataReorganization(sampleData);
        res.data.table.list.forEach((item, index) => {
          legendClass[`.subsymbol-pca${index}`] = `.icon-pca${index}`;
          symbolObj[item.group] = d3.symbolCircle;
          selectLeftArr.push({
            name: item.group,
            value: `.subsymbol-pca${index}`
          });
        });
        this.setState(
          {
            c_level: res.data.c_level,
            dist: res.data.dist,
            symbolObj,
            selectLeftArr,
            loading: false,
            reSet: true,
            title: res.data.table.var,
            width: this.container.clientWidth,
            height: this.container.clientHeight,
            selectLeftValue: res.data.table.list[0].group,
            initialData: this.dataTransform(res.data.table.list),
            columns: originalMatrix.columns,
            originalData: originalMatrix.data,
            dataSource: originalMatrix.data,
            columns_backend: originalMatrix.columns,
            plainOptions: originalMatrix.plainOptions,
            matrixTable: originalMatrix,
            sampleTable: originalSample
          },
          () => {
            if (type === "exist") {
              this.chartUpate();
            } else {
              this.drawPCA();
            }
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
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
  recordSelect = value => {
    // console.log(value);
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.pcoaPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { width, height } = this.state;
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "功能单元PCoA分析",
      type: type,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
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
      resultArr,
      checkedArr,
      selected,
      groupArr,
      selectLeftValue,
      selectRightValue,
      selectLeftArr,
      dist,
      c_level,
      tab,
      tableTitle
    } = this.state;
    const menu = (
      <Menu>
        {flatArr.map((item, index) => (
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

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="功能单元PCoA分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                <div
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                  </div>
                  <div
                    id="pcoa-container"
                    style={{
                      width: "100%",
                      height: "calc(100% - 52px)"
                    }}
                  ></div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview asvOtu-project-overview">
                  {/* <div className="no-table">
                    <img src={require("../../../image/no_data.png")} />
                    <div className="bottom-text">暂无表格数据</div>
                  </div> */}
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
                          icon="icon-form"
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
                  <CollapseComponent collapseData={pcoaAnalysis_data} />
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
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={dist}
                        selectOptionsArr={[
                          "weighted_unifrac",
                          "jaccard",
                          "unweighted_unifrac",
                          "bray_curtis"
                        ]}
                        labelName="距离算法"
                        selectChange={value => this.selectChange("dist", value)}
                        isValue={true}
                      />
                    </div>
                    <SelectAnalysisComponent
                      value={c_level}
                      selectOptionsArr={["0.95", "0.9", "0.8", "0.7"]}
                      labelName="椭圆置信度"
                      selectChange={value =>
                        this.selectChange("c_level", value)
                      }
                      isValue={true}
                    />
                  </div>
                  <div className="button-container">
                    <Button
                      className={`${
                        resultArr.length ? "button-container-custom" : ""
                      }`}
                      onClick={this.submitClick}
                    >
                      运行
                    </Button>
                  </div>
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
                          <MultiCheckboxComponent
                            {...{
                              labelName: "图表样式",
                              checkedArr: checkedArr,
                              checkedContainer: {
                                marginTop: 15
                              },
                              checkboxStyle: {
                                marginRight: 5,
                                marginBottom: 15
                              },
                              checkboxChartChange: this.checkboxChartChange
                            }}
                          />
                          <div className="form-details">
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
                              selectLeftStyle: {
                                fontWeight: "normal"
                              },
                              selectRightStyle: {
                                fontWeight: "normal"
                              }
                            }}
                          />

                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              value: chartSet.opacity,
                              labelName: "填充透明度",
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 10
                              },
                              transparencyStyle: {
                                marginTop: 30,
                                marginBottom: 15
                              }
                            }}
                          />
                          <SelectComponent
                            selectOptionsArr={groupArr}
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
                            selectOptionsArr={groupArr}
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
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default FunctionalUnit;
