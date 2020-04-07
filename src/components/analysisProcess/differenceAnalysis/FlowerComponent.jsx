import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message, Button, Checkbox } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import {
  SelectAnalysisComponent,
  SelectComponent,
  Transparency,
  ColpickComponent,
  MultiSelectComponent,
  LabelSwitchComponent
} from "../../common/analysisCommon/FormComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { veenComponent_data } from "../../../utils/collapseData";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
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
const fontFamilyArr = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const fontSizeArr = [
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];

const chartSet = {
  flowerWidth: "5",
  opacity: 1,
  flowerColor: "#000000"
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

const labelSet = {
  selectLeftValue: "Arial",
  selectRightValue: "13",
  checked: true
};
const long_chapter = "5_comparison/5.1_venn";
const chapter = "venn";

class FlowerComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableTitle: "样本(组)ASV/OTU统计表",
      plainOptions: [],
      columns: [],
      dataSource: [],
      reSet: false,

      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      labelSet: {
        ...labelSet
      },

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: []
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("flower-container");
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        this.drawFlower();
      }
    );
    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
  }

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.flowerUpdate();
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

  selectChartChange = (value, obj_name, name) => {
    // let { chartSet, initialData, axisType, startIndex, endIndex } = this.state;
    // if (obj_name === "chartSet") {
    //   if (name === "color_name") {
    //     initialData.forEach((item, index) => {
    //       d3.selectAll(`.polygon-pca${index}`)
    //         .attr("fill", `${valueArr[value][index]}`)
    //         .attr("stroke", `${valueArr[value][index]}`);
    //       d3.selectAll(`.subhull-pca${index}`)
    //         .attr("fill", `${valueArr[value][index]}`)
    //         .attr("stroke", `${valueArr[value][index]}`);
    //       d3.selectAll(`.subline-pca${index}`).attr(
    //         "stroke",
    //         `${valueArr[value][index]}`
    //       );
    //       d3.selectAll(`.subsymbol-pca${index}`)
    //         .attr("fill", `${valueArr[value][index]}`)
    //         .attr("color", `${valueArr[value][index]}`);
    //       d3.select(`.icon-pca${index}`).attr(
    //         "fill",
    //         `${valueArr[value][index]}`
    //       );
    //     });
    //   } else if (name === "xValue") {
    //     if (value === chartSet.yValue) {
    //       message.warn("X轴不能和Y轴的值相同！");
    //       return;
    //     } else {
    //       startIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
    //       axisType = value + "_" + chartSet.yValue;
    //       this.setState(
    //         {
    //           axisType,
    //           startIndex
    //         },
    //         () => {
    //           this.chartUpdate();
    //         }
    //       );
    //     }
    //   } else if (name === "yValue") {
    //     if (value === chartSet.xValue) {
    //       message.warn("Y轴不能和X轴的值相同！");
    //       return;
    //     } else {
    //       endIndex = value === "PC1" ? 0 : value === "PC2" ? 1 : 2;
    //       axisType = chartSet.xValue + "_" + value;
    //       this.setState(
    //         {
    //           axisType,
    //           endIndex
    //         },
    //         () => {
    //           this.chartUpdate();
    //         }
    //       );
    //     }
    //   } else {
    //     this.setState({}, () => {
    //       this.chartUpdate();
    //     });
    //   }
    // }
    // chartSet[name] = value;
    // this.setState({
    //   chartSet
    // });
  };

  transparencyChange = value => {};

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
    // if (obj_name === "themeSet") {
    //   themeSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".t-title-pca text").text(value);
    //   } else {
    //     d3.select(".t-title-scatter text").text(value);
    //   }
    // } else if (obj_name === "xAxisSet") {
    //   xAxisSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".x-title-pca text").text(`${value}[${title[startIndex]}]`);
    //   } else {
    //     d3.select(".x-title-scatter text").text(
    //       `${value}[${title[startIndex]}]`
    //     );
    //   }
    // } else {
    //   yAxisSet[name] = value;
    //   if (chartSet.selectValue === "PCA") {
    //     d3.select(".y-title-pca text").text(`${value}[${title[endIndex]}]`);
    //   } else {
    //     d3.select(".y-title-scatter text").text(`${value}[${title[endIndex]}]`);
    //   }
    // }
    // this.setState({
    //   themeSet,
    //   xAxisSet,
    //   yAxisSet
    // });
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

  selectLeftChange = e => {};

  selectRightChange = e => {};

  lableChange = () => {};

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

  drawFlower = () => {
    let { width, height } = this.state;
    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%");
    this.colors = [
      "rgb(241, 43, 11)",
      "rgb(237, 42, 20)",
      "rgb(217, 34, 67)",
      "rgb(198, 27, 114)",
      "rgb(178, 20, 161)",
      "rgb(166, 15, 189)",
      "rgb(0, 128, 0)",
      "rgb(38, 147, 0)",
      "rgb(102, 179, 0)",
      "rgb(153, 204, 0)",
      "rgb(204, 230, 0)",
      "rgb(242, 249, 0)",
      "rgb(255, 192, 203)",
      "rgb(230, 173, 208)",
      "rgb(191, 144, 216)",
      "rgb(128, 96, 229)",
      "rgb(64, 48, 242)",
      "rgb(13, 10, 252)",
      "rgb(0, 255, 220)",
      "rgb(0, 217, 225)"
    ];
    this.groupArr = [
      "NB",
      "NEWBALAN",
      "GROUP",
      "SOURCE",
      "BOOK",
      "SOUNDDDD",
      "LEARN",
      "s100",
      "S500",
      "S50",
      "AAAA",
      "BBBB",
      "AAABBB",
      "CCC",
      "DDDDDDDD",
      "WORLDHel",
      "HELLO",
      "NAME",
      "COMPUTE",
      "DEST"
    ];
    this.sampleArr = [
      70,
      10,
      50,
      100,
      800,
      300,
      505,
      20,
      5,
      9,
      15,
      30,
      60,
      20,
      1,
      2,
      3,
      8,
      40,
      90
    ];
    this.data = d3.range(20);
    svg
      .append("g")
      .attr("class", "t-title-flower")
      .append("text")
      .attr("text-anchor", "middle");

    let g = svg
      .append("g")
      .attr("class", "g-flower")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`);

    this.flowerUpdate();

    g.append("g")
      .attr("class", "circle")
      .append("circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", parseInt(width / 38.4))
      .attr("fill", this.colors[0])
      .attr("fill-opacity", 0.5)
      .attr("stroke", this.colors[0])
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text("111")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", 12)
      .attr("fill", "#fff")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);

    this.mouseFn();
  };

  flowerUpdate = () => {
    let _this = this;
    let { width, height } = this.state;
    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".t-title-flower text")
      .text("dd")
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", 20)
      .attr("fill", "red")
      .attr("font-family", "宋体");

    d3.select(".circle circle").attr("r", parseInt(width / 38.4));
    let update = d3
      .select(".g-flower")
      .selectAll(".g-subflower")
      .data(this.data)
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / this.data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    let enter = update.enter();
    let exit = update.exit();

    update
      .selectAll(".g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", 15)
      .attr("fill", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.colors[index];
      })
      .attr("fill-opacity", 0.3)
      .attr("stroke", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.colors[index];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.sampleArr[index];
      })
      .attr("font-size", 12)
      .attr("text-anchor", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("dy", 2);

    update
      .selectAll(".g-textgroup-subflower")
      .text(function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.groupArr[index];
      })
      .attr("font-size", 12)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("text-anchor", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    let entered = enter
      .append("g")
      .attr("class", "g-subflower")
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / this.data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    entered
      .append("ellipse")
      .attr("class", "g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", 15)
      .attr("fill", (d, i) => {
        return this.colors[i];
      })
      .attr("fill-opacity", 0.3)
      .attr("stroke", (d, i) => {
        return this.colors[i];
      })
      .attr("stroke-opacity", 0.4);

    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return this.sampleArr[i];
      })
      .attr("font-size", 12)
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("dy", 2);
    entered
      .append("text")
      .attr("class", "g-textgroup-subflower")
      .text((d, i) => {
        return this.groupArr[i];
      })
      .attr("font-size", 12)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    exit.remove();
    d3.select(".circle circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", parseInt(width / 38.4))
      .attr("fill", this.colors[0])
      .attr("fill-opacity", 0.5)
      .attr("stroke", this.colors[0])
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text("111")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", 12)
      .attr("fill", "#fff")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);
    this.mouseFn();
  };

  mouseFn = () => {
    d3.selectAll(".g-ellipse-subflower, .g-textsample-subflower")
      .on("mouseover", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
        d3.select(this.parentNode).attr("opacity", 1);
      })
      .on("mouseout", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
    d3.select(".circle")
      .on("mouseover", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
      })
      .on("mouseout", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
  };
  submitClick = () => {};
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
      prefix: "距离矩阵与PCoA分析",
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
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      reSet,
      activeKey,
      newPlan,
      recordValue,
      resultArr,
      chartSet,
      themeSet,
      labelSet
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU花瓣图"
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
                    id="flower-container"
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
                <div className="project-overview left-process-overview">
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
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={veenComponent_data} />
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
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={[
                              "5",
                              "10",
                              "15",
                              "20",
                              "30",
                              "40",
                              "50",
                              "60",
                              "70"
                            ]}
                            value={chartSet.flowerWidth}
                            labelName="线条形状"
                            defaulBool={true}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "flowerWidth"
                              )
                            }
                          />
                          <ColpickComponent
                            label_name="颜色"
                            bg_color={chartSet.flowerColor}
                            color_button="color-button-chartSet-flower"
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
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSet.checked,
                            checkboxChange: this.lableChange,
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftValue: labelSet.selectLeftValue,
                            selectRightValue: labelSet.selectRightValue,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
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
                            },
                            selectStyle: {
                              marginLeft: 52
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            bg_color={chartSet.flowerColor}
                            color_button="color-button-chartSet-flower"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSet.checked,
                            checkboxChange: this.lableChange,
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftValue: labelSet.selectLeftValue,
                            selectRightValue: labelSet.selectRightValue,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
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
                            },
                            selectStyle: {
                              marginLeft: 52
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            bg_color={chartSet.flowerColor}
                            color_button="color-button-chartSet-flower"
                          />
                        </div>
                        <LabelSwitchComponent
                          {...{
                            labelName: "显示类别设置",
                            checked: labelSet.checked,
                            checkboxChange: this.lableChange,
                            labelNameStyle: {
                              fontSiZe: 14,
                              fontFamily: "PingFang-SC-Bold, PingFang-SC",
                              fontWeight: "bold",
                              color: "rgba(0, 0, 0, 0.6)",
                              marginRight: 5
                            }
                          }}
                        />
                        <MultiSelectComponent
                          {...{
                            labelName: "字体",
                            selectLeftValue: labelSet.selectLeftValue,
                            selectRightValue: labelSet.selectRightValue,
                            selectLeftArr: fontFamilyArr,
                            selectRightArr: fontSizeArr,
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
                            },
                            selectStyle: {
                              marginLeft: 52
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            label_name="颜色"
                            bg_color={chartSet.flowerColor}
                            color_button="color-button-chartSet-flower"
                          />
                        </div>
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
export default FlowerComponent;
