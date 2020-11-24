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
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import {
  customPanelStyle,
  recordMsgSuccess,
  widthSum
} from "../../../utils/utils";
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
  SelectAnalysisComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import { functionalUnit_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { history } from "../../../App";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const xyArr = ["PCo1", "PCo2", "PCo3"];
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
const groupArr = [
  {
    name: "PCo1",
    value: "PC1"
  },
  {
    name: "PCo2",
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
const PCObj = {
  PC1: "PCo1",
  PC2: "PCo2",
  PC3: "PCo3"
};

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
let chartSet = {
  color_name: "first_color",
  xValue: "PC1",
  yValue: "PC2",
  groupClass: ".subsymbol-pca0",
  symbolClass: ".icon-pca0",
  opacity: 0.2,
  lineShape: "0",
  dotSize: "5"
};
let themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

let xAxisSet = {
  x_title: "PCo1",
  x_title_font: "Arial",
  x_title_size: "13",
  x_text_size: "13",
  x_text_font: "Arial",
  // x_text_rotate: "0",
  x_title_color: "#000000",
  x_text_color: "#000000"
};
let yAxisSet = {
  y_title: "PCo2",
  y_title_font: "Arial",
  y_title_size: "13",
  y_text_size: "13",
  y_text_font: "Arial",
  y_title_color: "#000000",
  y_text_color: "#000000"
};

const long_chapter = "7_function/7.2_fun_pcoa";
const chapter = "fun_pcoa";
let padding = { top: 60, right: 150, bottom: 60, left: 80 };
class FunctionalUnit extends Component {
  constructor(props) {
    super(props);
    this.state = {
      submitDisable: false,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "距离矩阵表",
      reSet: false,
      loading: false,
      runBool: false,
      xls_url: "",

      symbolObj: {
        // A: d3.symbolCircle,
        // B: d3.symbolCircle,
      },
      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      xAxisSet: {
        ...xAxisSet
      },
      yAxisSet: {
        ...yAxisSet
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
      selected: [true, false, false],

      selectLeftArr: [
        // {
        //   name: "A",
        //   value: ".subsymbol-pca0"
        // },
      ],
      // selectLeftSizeArr: [],
      selectLeftValue: "",
      selectRightValue: "circle",
      // selectLeftSizeValue: "",
      // selectRightSizeValue: "5",
      axisType: "PC1_PC2",
      startIndex: 0,
      endIndex: 1,
      title: [],
      initialData: [],
      tab: "matrixTable",
      matrixTable: {},
      sampleTable: {},
      lineAdd: false,
      chartType: "one",
      xyAxis: false,

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",

      method: "weighted_unifrac",
      c_level: "0.95",
      base_record: "origin",
      recordArr: [],
      treat_detail: [],
      isFold: false
    };
    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("pcoa-container");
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
    this.picRlist({
      project_id: this.project_id
    });
    this.funPlot(
      {
        ...requestParams,
        project_id: this.project_id
      },
      "origin"
    );
    this.funPcoaPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        console.log(this.props);
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
        console.log(this.props);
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
      this.funPlot({
        ...requestParams,
        project_id: this.project_id
      });
      // }
    });
    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    PubSub.unsubscribe(this.funPcoaPubSub);
  }

  // 数据文件
  picRlist = params => {
    handleFetchPostJson(processApi.pic_rlist, params)
      .then(res => {
        if (res && res.data.code === 2000) {
          const recordArr = this.state.recordArr;
          const record = [...res.data.record];
          record.forEach(item => {
            recordArr.push(item.record);
          });
          this.setState({
            recordArr: recordArr,
            originRecord: record
          });
        } else if (res.data.code !== 4004) {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取分析数据失败！");
      });
  };

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight - 20
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update && !d3.select(".svg-pca").empty()) {
        this.chartUpdate();
      }
      this.setState({
        update: false
      });
    }, 1000);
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
    if (name === "base_record") {
      this.setState({
        [name]: value,
        treat_detail: this.state.originRecord[
          this.state.recordArr.indexOf(value)
        ].treat_detail
      });
    } else {
      this.setState({
        [name]: value
      });
    }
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
            ? PCObj[chartSet.xValue]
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
            ? PCObj[chartSet.yValue]
            : yAxisSet.y_title
        } [${title[endIndex]}%]`
      )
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
      endIndex
    } = this.state;
    chartSet[name] = value;
    if (obj_name === "chartSet") {
      if (name === "color_name") {
        initialData.forEach((item, index) => {
          d3.selectAll(`.polygon-pca${index}`)
            .attr("fill", `${valueArr[value][index % valueArr[value].length]}`)
            .attr(
              "stroke",
              `${valueArr[value][index % valueArr[value].length]}`
            );

          d3.selectAll(`.subhull-pca${index}`)
            .attr("fill", `${valueArr[value][index % valueArr[value].length]}`)
            .attr(
              "stroke",
              `${valueArr[value][index % valueArr[value].length]}`
            );

          d3.selectAll(`.subline-pca${index}`).attr(
            "stroke",
            `${valueArr[value][index % valueArr[value].length]}`
          );

          d3.selectAll(`.subsymbol-pca${index}`)
            .attr("fill", `${valueArr[value][index % valueArr[value].length]}`)
            .attr(
              "color",
              `${valueArr[value][index % valueArr[value].length]}`
            );

          d3.selectAll(`.icon-pca${index}`).attr(
            "fill",
            `${valueArr[value][index % valueArr[value].length]}`
          );
        });
      } else if (name === "xValue") {
        if (value === chartSet.yValue) {
          message.warn("X轴不能和Y轴的值相同！");
          return;
        } else {
          xAxisSet.x_title =
            xyArr.indexOf(xAxisSet.x_title) !== -1
              ? PCObj[value]
              : xAxisSet.x_title;
          startIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = value + "_" + chartSet.yValue;
          this.setState(
            {
              axisType,
              startIndex,
              xAxisSet,
              chartSet
            },
            () => {
              this.chartUpdate();
            }
          );
        }
      } else if (name === "yValue") {
        if (value === chartSet.xValue) {
          message.warn("Y轴不能和X轴的值相同！");
          return;
        } else {
          yAxisSet.y_title =
            xyArr.indexOf(yAxisSet.y_title) !== -1
              ? PCObj[value]
              : yAxisSet.y_title;
          endIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
          axisType = chartSet.xValue + "_" + value;
          this.setState(
            {
              axisType,
              endIndex,
              yAxisSet,
              chartSet
            },
            () => {
              this.chartUpdate();
            }
          );
        }
      } else {
        this.setState(
          {
            chartSet
          },
          () => {
            this.chartUpdate();
          }
        );
      }
    }

    // this.setState({
    //   chartSet
    // });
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
      d3.select(".x-title-pca text").text(`${value} [${title[startIndex]}%]`);
    } else {
      yAxisSet[name] = value;
      d3.select(".y-title-pca text").text(`${value} [${title[endIndex]}%]`);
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
      d3.select(".line-xcenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
      d3.select(".line-ycenter-pca line").attr(
        "visibility",
        checked ? "visible" : "hidden"
      );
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
    chartSet.opacity = value;
    d3.selectAll(".ellipse-pca polygon").attr("fill-opacity", value);
    d3.selectAll(".hull-pca polygon").attr("fill-opacity", value);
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
    // console.log(data);
    // console.log(axisType);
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
    const { chartSet, initialData } = this.state;
    d3.selectAll(".legend-pca text")
      .attr("click", "false")
      .attr("fill", "#666");

    initialData.forEach((item, index) => {
      d3.select(`.icon-pca${index}`)
        .attr("click", "false")
        .attr(
          "fill",
          valueArr[chartSet.color_name][
            index % valueArr[chartSet.color_name].length
          ]
        );
    });
  };

  // 画椭圆
  ellipseFn = () => {
    d3.selectAll(".polygon-pca").attr("visibility", "hidden");
    const { chartType, initialData, axisType, chartSet, selected } = this.state;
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
        return valueArr[chartSet.color_name][
          i % valueArr[chartSet.color_name].length
        ];
      })
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", (d, i) => {
        return valueArr[chartSet.color_name][
          i % valueArr[chartSet.color_name].length
        ];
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
      lineAdd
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
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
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
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
      })
      .attr("stroke-opacity", 0.3);
    lExit.remove();
    lExitChild.remove();
  };

  // 画外围连线
  hullFn = () => {
    d3.selectAll(".subhull-pca").attr("visibility", "hidden");
    let { initialData, chartSet, axisType, chartType, selected } = this.state;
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
        return valueArr[chartSet.color_name][
          i % valueArr[chartSet.color_name].length
        ];
      })
      .attr("fill-opacity", chartSet.opacity)
      .attr("stroke", (d, i) => {
        return valueArr[chartSet.color_name][
          i % valueArr[chartSet.color_name].length
        ];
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
    const { initialData, width, symbolObj, chartSet } = this.state;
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
        return valueArr[chartSet.color_name][
          i % valueArr[chartSet.color_name].length
        ];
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
          d3
            .select(".legend-pca-g path")
            .node()
            .getBBox().width / 2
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
        `translate(${widthSum(sArr, Math.floor(i / sNumber))}, ${(i % sNumber) *
          (lHeight + 2)})`
    );
    let svgWidth =
      d3
        .select(".legend-pca")
        .node()
        .getBBox().width > 120
        ? (100 *
            (width -
              120 +
              d3
                .select(".legend-pca")
                .node()
                .getBBox().width)) /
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
      width,
      symbolObj,
      chartSet,
      startIndex,
      endIndex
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
          // .size(d => realR[symbolRadius[d.group]])
          .size(realR[chartSet.dotSize])
      )
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      .attr("radius", chartSet.dotSize)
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
          .size(realR[chartSet.dotSize])
      )
      .attr("color", (d, i) => {
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
      })
      .attr("group", d => d[0])
      .attr("fill", (d, i) => {
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      // .attr("radius", chartSet.dotSize)
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
          ")"
        );
      });

    sEnter
      .append("g")
      .attr("class", (d, i) => {
        return `subsymbol-g-pca${i} subsymbol-g-pca`;
      })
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
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
      })
      .attr("group", d => d[0])
      .attr("fill", (d, i) => {
        return valueArr[chartSet.color_name][
          groupIndex[d.group] % valueArr[chartSet.color_name].length
        ];
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("class", (d, i) => {
        return `subsymbol-pca${groupIndex[d.group]} subsymbol-pca ${d.group}`;
      })
      // .attr("radius", chartSet.dotSize)
      .attr("transform", (d, i) => {
        return (
          "translate(" +
          (this.xScale(Number(d.data[startIndex + 1])) + padding.left) +
          ", " +
          (this.yScale(Number(d.data[endIndex + 1])) + padding.top) +
          ")"
        );
      });
    sExit.remove();
    sExitChild.remove();
    // sUpdateChild.exit().remove();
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
      .attr(
        "fill",
        `${
          bool
            ? "#ccc"
            : valueArr[chartSet.color_name][
                i % valueArr[chartSet.color_name].length
              ]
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
    const { startIndex, endIndex, chartSet } = this.state;
    let _this = this;
    d3.selectAll(".symbol-pca path")
      .on("mouseover", function(d, i) {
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
      .on("mouseout", function(d, i) {
        d3.select(this).attr("d", d3.symbol().size(realR[chartSet.dotSize]));
        d3.select(".svgtooltip").style("visibility", "hidden");
      });

    d3.selectAll(".legend-pca .icon-pca")
      .on("mouseover", function(d, i) {
        d3.select(`.text-pca${i}`)
          .attr("fill", "#000")
          .style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function(d, i) {
        d3.select(`.text-pca${i}`)
          .attr("fill", "#666")
          .style("font-weight", "normal");
        _this.opacityFn();
      });
    d3.selectAll(".legend-pca .text-pca")
      .on("mouseover", function(d, i) {
        d3.select(this)
          .attr("fill", "#000")
          .style("font-weight", "bold");
        _this.opacityChagne(i);
      })
      .on("mouseout", function(d, i) {
        d3.select(this)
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
  // 画图
  drawPCA = () => {
    let { height, initialData } = this.state;
    if (!initialData.length) return;
    let container = d3.select("#pcoa-container");
    let svg = container
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-pca")
      .attr("id", "svg");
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
        // data[index].line[key].hull.forEach((val, j) => {
        // arr[index].line[addLine[key]] = {
        //   hull: [],
        //   ellipse: []
        // };
        // });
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
    let recordObj = {};
    let { method, c_level, base_record, runBool } = this.state;
    recordObj =
      base_record === "origin"
        ? {}
        : {
            base_record: base_record
          };

    let jmap = {
      c_level,
      method
    };
    const treat_detail = this.state.treat_detail;
    if (runBool) {
      return;
    } else if (treat_detail.arr) {
      let groups = [],
        allSample = [];
      treat_detail.arr.forEach(item => {
        if (item.status) {
          groups.push(item.group);
          item.list.forEach(data => {
            if (data.status) {
              allSample.push(data.value);
            }
          });
        }
      });

      // if (this.state.groupArr.length < 2) {
      //   message.warning("分组数必须≥2");
      //   return false;
      // }

      if (allSample.length < 3) {
        message.warn("样本数必须≥3,建议样本数≥10！");
        return false;
      }
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.fun_pcoa, {
      project_id: this.project_id,
      chapter: chapter,
      method: method,
      jmap,
      c_level: c_level,
      ...recordObj
    })
      .then(res => {
        if (res && res.data && res.data.code === 2000) {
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
            recordMsgSuccess(res.data.rnumber);
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            this.funPlot(
              {
                project_id: this.project_id,
                record: res.data.rnumber
              },
              "exist"
            );
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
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

  funPlot = (params, type) => {
    let symbolObj = {};
    let selectLeftArr = [];
    // let symbolRadius = {};
    // let selectLeftSizeArr = [];
    let { checkedArr, selected, iconSelectedArr } = this.state;
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.fun_plot, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            if (
              res.data.table.messages ===
              "该项目不属于16S细菌/古菌、18S真菌或ITS真菌项目；暂不支持进行功能预测分析"
            ) {
              this.setState({
                submitDisable: true
              });
            }
            return;
          }
          let matrixData = res.data.show_data || [];
          let sampleData = res.data.table.table_data || [];
          let originalMatrix = dataReorganization(matrixData);
          let originalSample = dataReorganization(sampleData);
          res.data.table.list.forEach((item, index) => {
            legendClass[`.subsymbol-pca${index}`] = `.icon-pca${index}`;
            symbolObj[item.group] = d3.symbolCircle;
            selectLeftArr.push({
              name: item.group,
              type: "circle",
              value: `.subsymbol-pca${index}`
            });
            groupIndex[item.group] = index;
            // symbolRadius[item.group] = "5";
            // selectLeftSizeArr.push(item.group);
          });
          // selectLeftSizeArr.push("所有");
          checkedArr.forEach((item, index) => {
            checkedArr[index].checked = index === 3 ? true : false;
            selected[index] = index ? false : true;
          });
          checkedArr[1].disabled = res.data.table.line_add ? false : true;

          iconSelectedArr[1].disabled =
            res.data.table.type === "one" ? true : false;
          iconSelectedArr[2].disabled =
            res.data.table.type !== "three" ? true : false;
          this.setState(
            {
              selected,
              symbolObj,
              selectLeftArr,
              // symbolRadius,
              // selectLeftSizeArr,
              // loading: false,
              reSet: true,
              checkedArr,
              axisType: "PC1_PC2",
              selectLeftValue: "A",
              selectRightValue: "circle",
              startIndex: 0,
              endIndex: 1,
              iconSelectedArr,
              chartSet: { ...chartSet },
              themeSet: { ...themeSet },
              xAxisSet: { ...xAxisSet },
              yAxisSet: { ...yAxisSet },
              c_level: res.data.c_level,
              xls_url: res.data.xls_url,
              method: res.data.method,
              lineAdd: res.data.table.line_add,
              chartType: res.data.table.type,
              xyAxis: res.data.table.axis,
              title: res.data.table.var,
              width: this.container.clientWidth,
              height: this.container.clientHeight - 20,
              selectLeftValue: res.data.table.list[0].group,
              // selectLeftSizeValue: res.data.table.list[0].group,
              initialData: this.dataTransform(res.data.table.list),
              columns: originalMatrix.columns,
              originalData: originalMatrix.data,
              dataSource: originalMatrix.data,
              columns_backend: originalMatrix.columns,
              plainOptions: originalMatrix.plainOptions,
              matrixTable: originalMatrix,
              sampleTable: originalSample,
              base_record:
                res.data.base_record == null ? "origin" : res.data.base_record,
              treat_detail: res.data.treat_detail ? res.data.treat_detail : []
            },
            () => {
              this.setState({
                reSet: false
              });
              if (type === "exist") {
                if (!res.data.table.list.length) {
                  message.error("分组或样品数据不满足要求！");
                  return;
                } else if (d3.select(".svg-pca").empty()) {
                  this.drawPCA();
                } else {
                  this.chartUpdate();
                }
              } else {
                if (!res.data.table.list.length) {
                  message.error("分组或样品数据不满足要求！");
                  return;
                } else {
                  this.drawPCA();
                }
              }
            }
          );
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          loading: false
        });
      })
      .catch(err => {
        message.error("获取数据失败！");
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
    this.funPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    let { height } = this.state;
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    let width = svg.clientWidth;
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "功能单元PCoA分析",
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

  resizeChange = () => {
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight - 20
      },
      () => {
        this.chartUpdate();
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
    const { recordValue, width, height } = this.state;
    const svg = document.querySelector("#svg");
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
      args_info: {
        source: xml,
        prefix: "功能单元PCoA分析",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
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
      // groupArr,
      selectLeftValue,
      selectRightValue,
      selectLeftArr,
      // selectLeftSizeValue,
      // selectRightSizeValue,
      // selectLeftSizeArr,
      method,
      c_level,
      tab,
      tableTitle,
      xyAxis,
      chartType,
      iconSelectedArr,
      base_record,
      recordArr,
      runBool,
      xls_url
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
          // detail={{ ...this.props.param_data.callbackParams }}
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
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    width: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  <div
                    id="pcoa-container"
                    style={{
                      width: "auto",
                      height: "calc(100% - 52px)",
                      position: "relative",
                      overflowX: "auto",
                      overflowY: "hidden"
                      // paddingBottom: 20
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
                  <div style={{ position: "relative", top: -150 }}>
                    <a
                      onClick={() => {
                        if (!xls_url) {
                          message.error("暂无数据！");
                          return;
                        }
                        location.href = xls_url;
                      }}
                    >
                      点击下载完整距离矩阵表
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
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={functionalUnit_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="分析数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                      tipContents='该分析数据来自于"PICRUSt2分析"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />

                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />

                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={method}
                        selectOptionsArr={[
                          "bray_curtis",
                          "jaccard",
                          "canberra",
                          "abund_jaccard"
                        ]}
                        labelName="距离算法"
                        selectChange={value =>
                          this.selectChange("method", value)
                        }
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
                </div>
                <div className="button-container">
                  {this.state.submitDisable ? (
                    <div className="form-content-button-disabled">运行</div>
                  ) : (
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
                              checkedStyle: {
                                marginLeft: 33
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
                                fontWeight: "normal",
                                width: 140
                              },
                              selectRightStyle: {
                                fontWeight: "normal",
                                width: 68
                              }
                            }}
                          />

                          {/* <MultiSelectComponent
                            {...{
                              labelName: "点的大小",
                              selectLeftValue: selectLeftSizeValue,
                              selectRightValue: selectRightSizeValue,
                              selectLeftArr: selectLeftSizeArr,
                              selectRightArr: symbolR,
                              selectContainer: {
                                marginTop: 30,
                                marginBottom: 15
                              },
                              selectLeftChange: this.selectLeftSizeChange,
                              selectRightChange: this.selectRightSizeChange,
                              selectStyle: {
                                marginLeft: 34
                              },
                              selectLeftStyle: {
                                fontWeight: "normal"
                              },
                              selectRightStyle: {
                                fontWeight: "normal"
                              }
                            }}
                          /> */}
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
                            disabled={chartType === "one" ? true : false}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "lineShape"
                              )
                            }
                          />

                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              value: chartSet.opacity,
                              labelName: "填充透明度",
                              disabled: chartType === "one" ? true : false,
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 19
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
                                : [...groupArr, { name: "PCo3", value: "PC3" }]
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
                                : [...groupArr, { name: "PCo3", value: "PC3" }]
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
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default FunctionalUnit;
