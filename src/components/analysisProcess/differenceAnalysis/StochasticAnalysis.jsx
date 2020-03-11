import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  SelectAnalysisComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  SelectIconComponent,
  CheckboxComponent,
  ColpickComponent
} from "../../common/analysisCommon/FormComponent";

import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";

import store from "../../../redux/config/Store";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import $ from "jquery";
import { stochasticAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

// import { dataSource, importanceData } from "./dataSource";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const dataJson = require("./stochasticData.json");
let dataArr = dataJson.matrix,
  yLabel = [],
  xLabel = [],
  newArr = [],
  dataSource = [],
  importanceData = dataJson.histogramData;

for (let i = 0; i < dataArr.length; i++) {
  yLabel.push(dataArr[i][0]);
  for (let j = 0; j < dataArr[i].length; j++) {
    if (i == 0) {
      xLabel.push(dataArr[0][j]);
    }
    let obj = { day: "", hour: "", value: "", id: "" };
    obj.day = dataArr[i][0];
    obj.hour = dataArr[0][j];
    if (i !== 0 && j !== 0) {
      obj.value = dataArr[i][j];
    }
    newArr.push(obj);
  }
}

for (let i = 0; i < newArr.length; i++) {
  if (newArr[i].value !== "") {
    newArr[i]["id"] = i;
    dataSource.push(newArr[i]);
  }
}

yLabel.splice(0, 1);
xLabel.splice(0, 1);

const coloArr = [
  {
    name: "方案一",
    value: "first_color",
    icon: "icon-colour"
  },
  {
    name: "方案二",
    value: "second_color",
    icon: "icon-colour"
  },
  {
    name: "方案三",
    value: "third_color",
    icon: "icon-colour"
  }
];

const valueArr = {
  first_color: ["#E76552", "#59DAA7", "#F6BD15"],
  second_color: ["#E76552", "#59DAA7", "#F6BD15"],
  third_color: ["#E76552", "#59DAA7", "#F6BD15"]
};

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

const long_chapter = "5_comparison/5.7_randomforest";
const chapter = "randomforest";

class StochasticAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      level: "genus",
      downloadOptions: [],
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
        }
      ],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",
      reSet: "",
      loading: false,
      TopN: 20,
      group: "F",
      scale: "row",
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
        bar_color: "#c4c4cc"
      },
      themeSet: {
        main_title: "",
        main_title_font: "sans",
        main_title_size: "14",
        main_title_color: "#000000"
      },

      /*
        
      
      */

      recordValue: "",
      newPlan: true,
      runRecordValue: true,

      activeKey: "2",

      /*
     
     
     */

      width: 0,
      height: 0,
      margin: {
        top: 50,
        left: 120,
        bottom: 50,
        right: 0
      },
      rect_W: 0,
      gridSize_H: 0,
      gridSize_W: 0,
      xLines: xLabel,
      yLines: yLabel,
      analysisVisible: false
    };
  }

  componentDidMount() {
    // const param_data = store.getState().paramData.param_data;
    // const project_id = param_data ? param_data.project_id : "";
    // const treat_list = param_data ? param_data.treat_list : [];
    // this.setState({
    //   treat_list: treat_list,
    //   treat: treat_list[0] ? treat_list[0] : ""
    // });

    // let param = {
    //   project_id: project_id,
    //   class_level: this.state.classificationLevel,
    //   treat: treat_list[0] ? treat_list[0] : ""
    // };

    // this.dataFromRequest(param);

    /*
    
    
    
    */

    window.addEventListener("resize", this.resizeChange);
    const resize_node = document.getElementById("left-process-content");
    const { clientWidth } = resize_node;
    const { margin, yLines, xLines } = this.state;
    this.setState(
      {
        width: Number.parseInt(
          clientWidth * 0.02 * xLines.length + margin.left + margin.right + 300
        ),
        height: Number.parseInt(
          clientWidth * 0.02 * yLines.length + margin.top + margin.bottom
        ),
        gridSize_W: Number.parseInt(clientWidth * 0.02),
        gridSize_H: Number.parseInt(clientWidth * 0.02),
        rect_W: Number.parseInt(clientWidth * 0.15)
      },
      () => {
        this.createHeatMap();
      }
    );
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    const { clientWidth, clientHeight } = resize_node;
    const { margin, yLines, xLines } = this.state;
    if (clientWidth !== null && clientHeight !== null) {
      this.setState(
        {
          width: Number.parseInt(
            clientWidth * 0.02 * xLines.length +
              margin.left +
              margin.right +
              300
          ),
          height: Number.parseInt(
            clientWidth * 0.02 * yLines.length + margin.top + margin.bottom
          ),
          gridSize_W: Number.parseInt(clientWidth * 0.02),
          gridSize_H: Number.parseInt(clientWidth * 0.02),
          rect_W: Number.parseInt(clientWidth * 0.15)
        },
        () => {
          this.createHeatMap();
        }
      );
    }
  };

  // dataFromRequest = param => {
  //   this.setState({
  //     loading: true
  //   });
  //   handleFetchPostJson(processApi.stochasticAnalysisApi, param).then(res => {
  //     if (res.data && res.data.code === 2000) {
  //       let table_data = res.data.table.table_data || [];
  //       let originalResponse = dataReorganization(table_data);
  //       this.setState(
  //         {
  //           columns: originalResponse.columns,
  //           originalData: originalResponse.data,
  //           columns_backend: originalResponse.columns,
  //           plainOptions: originalResponse.plainOptions,
  //           downloadOptions: res.data.table.down_table,
  //           reSet: true,
  //           loading: false
  //         },
  //         () => {
  //           this.setState({
  //             dataSource: originalResponse.data,
  //             reSet: false
  //           });
  //         }
  //       );
  //     } else {
  //       message.error(res.data.message);
  //       this.setState({
  //         loading: false
  //       });
  //     }
  //   });
  // };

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

  // submitClick = () => {
  //   let param = {
  //     project_id: this.state.project_id,
  //     class_level: this.state.classificationLevel,
  //     treat: this.state.treat
  //   };
  //   this.dataFromRequest(param);
  // };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    const chartSet = this.state.chartSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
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
    window.removeEventListener("resize", this.resizeChange);
  }

  updateChart = () => {
    this.createHeatMap();
  };

  /*
  
  
  
  
  
  
  */

  createHeatMap = () => {
    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSize_W,
      gridSize_H,
      chartSet,
      themeSet
    } = this.state;

    const colors = valueArr[chartSet.color_name];

    d3.selectAll(".charts")
      .select("svg")
      .remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width)
      .attr("height", height);

    svg
      .append("g")
      .attr("class", "yLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".yLabels")
      .data(yLines)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(-10,${i * gridSize_H + gridSize_H / 2 + 5})`;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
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
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(${i * gridSize_W + gridSize_W / 2},${yLines.length *
          gridSize_H +
          10})rotate(-90)`;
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
    const rect_W = this.state.rect_W;
    const rect_first = {
      x: 10,
      y: -3
    };
    const rect_second = {
      x: 10 + rect_W,
      y: -3
    };

    const rect_third = {
      x: 10 + rect_W,
      y: yLines.length * gridSize_H + 3
    };

    const rect_fourth = {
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
      .style("stroke-width", "2px");

    bar_container
      .append("g")
      .attr(
        "transform",
        `translate(${rect_W / 2 + 10},${yLines.length * gridSize_H + 50})`
      )
      .append("text")
      .attr("text-anchor", "middle")
      .attr("font-size", "18px")
      .text("Importance");

    //计算刻度标尺 最大值为0.1 最小值为0  0到0.1 的长度为300 ，所以当长度一般的时候此时的值为0.05
    const linerScale = d3
      .scaleLinear()
      .domain([0, 0.1])
      .range([0, rect_W]);

    // 所以坐标轴上的点
    const spot_arr = [0, 0.05, 0.1];

    bar_container
      .append("g")
      .selectAll(".spot_arr")
      .data(spot_arr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("transform", d => {
        return `translate(${linerScale(d) + 10},${yLines.length * gridSize_H +
          20})`;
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
      // .style("stroke", "black")
      .style("fill", this.state.chartSet.bar_color)
      // .style("stroke-width", "1.5px")
      .style("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            xLines.length * gridSize_W + margin.left + 15 + e.w + "px"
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
      .on("mouseout", function() {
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
      d3.min(dataSource, d => {
        return d.value;
      }),
      (d3.min(dataSource, d => {
        return d.value;
      }) +
        d3.max(dataSource, d => {
          return d.value;
        })) /
        2,
      d3.max(dataSource, d => {
        return d.value;
      })
    ];

    const data_tip_backup = [];
    data_tip.map(item => {
      data_tip_backup.push(Math.floor(item));
    });

    const colorScale = d3
      .scaleLinear()
      .domain(data_tip_backup)
      .range(colors);

    dataSource.sort((a, b) => {
      return a.value - b.value;
    });

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".rect")
      .data(dataSource)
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
      .on("mouseover", function(e) {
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
            (xLines.indexOf(e.hour) + 1) * gridSize_W + margin.left + "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSize_H + margin.top + "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(e.hour);
        d3.select(".value-tips").text(e.value);
      })
      .on("mouseout", function() {
        d3.select(".tips-content").style("display", "none");
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "1");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "1");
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
      .style("stop-color", colors[0]);

    linearGradient
      .append("stop")
      .attr("offset", "50%")
      .style("stop-color", colors[1]);

    linearGradient
      .append("stop")
      .attr("offset", "100%")
      .style("stop-color", colors[2]);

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
          return 10;
        } else if (i === 1) {
          return 55;
        } else {
          return 100;
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-size", "12px")
      .attr("font-family", "Arial");
  };

  /*





*/
  submitClick = () => {
    let obj = {
      propertion: "TRUE",
      process: "None",
      treat: "Treat6",
      arr: [
        {
          group: "G1",
          status: true,
          list: [
            {
              value: "A01",
              status: true
            },
            {
              value: "A02",
              status: true
            },
            {
              value: "A03",
              status: true
            }
          ]
        },
        {
          group: "G2",
          status: true,
          list: [
            { value: "B01", status: true },
            { value: "B02", status: true },
            { value: "B03", status: true }
          ]
        }
      ]
    };
    handleFetchPostJson(processApi.asequences, {
      project_id: this.state.project_id,
      treat: "Treat6",
      chapter: chapter,
      smap: ["A01", "A02", "A03", "B01", "B02", "B03"],
      jmap: obj,
      propertion: "TRUE",
      process: "None"
    }).then(res => {
      if (res && res.data.code === 2000) {
        message.success("运行成功！");
        this.runRecord();
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.sequence, params).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            downloadOptions: res.data.table.down_table,
            dataSource: originalResponse.data,
            plotData: res.data.table.plot_data.plot,
            loading: false
          },
          () => {
            // this.highchartsFn();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = (type, params) => {
    console.log(params);
  };
  // 分析记录
  recordSelect = (type, value) => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type !== "create") {
      this.setState({
        recordValue: value
      });
    }
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    console.log(type);
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 运行后分析记录回调
  runRecord = () => {
    this.setState(state => ({
      runRecordValue: state.runRecordValue ? false : true
    }));
  };

  /*
  
  
  
  
  
  */

  render() {
    const {
      classificationLevelOptions,
      level,
      columns,
      plainOptions,
      dataSource,
      downloadOptions,
      reSet,
      loading,
      TopN,
      scaleOptions,
      scale,
      group,
      chartSet,
      themeSet,
      /*
      
      
      */
      newPlan,
      recordValue,
      runRecordValue
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="随机森林分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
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
                <div>
                  <AnalysisRecordComponent
                    {...{
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      runRecordValue: runRecordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr
                    }}
                  />
                </div>
                <div
                  className="project-overview"
                  style={{
                    height: "600px",
                    overflow: "auto",
                    marginTop: "10px"
                  }}
                >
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
                        <span>参数</span>
                        <span className="value-tips"></span>
                      </div>
                    </div>
                    <div className="tips-content1">
                      <div>
                        <span>物种</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>参数</span>
                        <span className="value-tips1"></span>
                      </div>
                    </div>
                  </div>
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
                    title="随机森林分析特征重要性表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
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
            <Tabs defaultActiveKey="1" onChange={this.callback}>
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
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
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

                    <SelectAnalysisComponent
                      value={scale}
                      selectOptionsArr={scaleOptions}
                      labelName="标准化处理"
                      selectChange={value => this.selectChange(value, "scale")}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="数据库"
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
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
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
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconComponent
                            selectOptionsArr={coloArr}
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
                <div className="update-chart-container">
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default StochasticAnalysis;
