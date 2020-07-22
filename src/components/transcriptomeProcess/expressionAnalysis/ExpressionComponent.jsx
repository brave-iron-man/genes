import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { common_data } from "../../../utils/collapseData";
import { sequenceLength_data } from "../../../utils/collapseData";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioWordwrap,
  ColpickComponent,
  IconFoldComponent,
  MultiCheckboxComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import { handleFetchPostJson, handleFetchPost } from "../../../request/request";
import api from "../../../fetch/transcriptome";
const { TabPane } = Tabs;
const { Panel } = Collapse;

const chartSet = {
  chartBg: "#0091FF",
  dotBg: "#53a919",
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false
    },
    {
      txt: "显示数值",
      checked: false
    }
  ],
  gridBool: false,
  numberBool: false,
  bar_padding: 0.05
};
const themeSet = {
  main_title: "",
  main_title_color: "#000000",
  main_title_size: "12",
  main_title_font: "Arial"
};
const xAxisSet = {
  x_title: "",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#000000",
  x_text_color: "#000000"
};
const yAxisSet = {
  y_title: "",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#000000",
  y_text_color: "#000000"
};
const chartStyle = {
  0: "gridBool",
  1: "numberBool"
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
  },
  {
    value: "打印图表",
    type: "print"
  }
];
const axisDis = 5;
const topWidthDis = 30;
const topHeightDis = 30;
const dis = 5;
const bottomWidthDis = 10;
const bottomHeightDis = 10;
const padding = {
  top: 10,
  bottom: 20,
  left: 20,
  right: 20
};
const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
const long_chapter = "4_expression/4.1_expression";
const chapter = "expression";

class ExpressionComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      chartSet: {
        ...JSON.parse(JSON.stringify(chartSet))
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

      columns_backend: [],
      plainOptions: [],
      originalData: [],
      dataSource: [],
      columns: [],
      reSet: false,
      loading: false,
      searchValue: "",
      downloadOptions: [],

      refresh: false,
      isFold: false,
      filter_matrix: "",
      barCircle: [],
      barSample: [],

      resultArr: [],
      recordValue: "origin",
      newPlan: true,
      treat: "",
      runBool: false
    };
    // this.project_id = "TR202007171344US70";
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("transcriptome-expression");
    this.expreRecord({
      project_id: this.project_id
    });
  }
  componentWillUnmount() {
    removeColPickMethod();
  }

  // 表达量分析记录数据获取
  expreRecord = (params, type) => {
    this.setState({
      loading: true
    });
    let obj = type
      ? {
          chartSet: {
            ...JSON.parse(JSON.stringify(chartSet))
          },
          themeSet: {
            ...themeSet
          },
          xAxisSet: {
            ...xAxisSet
          },
          yAxisSet: {
            ...yAxisSet
          }
        }
      : {};
    handleFetchPostJson(api.expre_record, params)
      .then(({ data }) => {
        if (data.code === 2000) {
          let table_data = data.res.expre_file.show_data || [];
          let originalResponse = dataReorganization(table_data);
          let downloadOptions = [
            {
              down_url: data.res.expre_file.down_link,
              down_format: "xls"
            }
          ];
          let barCircle = [];
          data.res.json_data.barCircle.forEach((item, index) => {
            barCircle.push({
              value: item.value,
              circle: []
            });
            item.circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val
              };
            });
          });
          this.setState(
            {
              ...obj,
              barCircle,
              barSample: data.res.json_data.barSample,
              downloadOptions,
              filter_matrix: data.res.filter_file.down_link,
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
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        this.setState({
          loading: false
        });
      });
  };
  // 表达量分析
  expressionFn = () => {
    let smap = [];
    let { resultArr, runBool, treat } = this.state;
    if (!resultArr.length || runBool) return;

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
    this.setState({
      runBool: true
    });
    handleFetchPostJson(api.expression, {
      project_id: this.project_id,
      treat,
      smap,
      jmap,
      project_id: this.project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            refresh: res.data.is_async,
            recordValue: res.data.rnumber
          });
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
        this.expreRecord({
          project_id: this.project_id,
          record: res.data.rnumber
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 初始化绘图
  originDraw = () => {
    let svg = d3
      .select("#transcriptome-expression")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-express")
      .attr("id", "svg-express");

    // 主标题
    let themeTitle = svg
      .append("g")
      .append("text")
      .attr("class", "theme");

    // Y轴标题
    let yTitle = svg
      .append("g")
      .append("text")
      .attr("class", "y-title");

    // X轴标题
    let xTitle = svg
      .append("g")
      .append("text")
      .attr("class", "x-title");

    // 上部柱状图
    let barRectBox = svg.append("g").attr("class", "bar-rect");
    // 底部左侧条形图
    let vRectBox = svg.append("g").attr("class", "v-g");
    // 底部间隔条形图
    let bottomRect = svg.append("g").attr("class", "bottom-rect");
    // 灰色圆圈
    let circleBox = svg.append("g").attr("class", "circle-box");
    // 连线
    let line = svg.append("g").attr("class", "line-box");
    // 高亮圆圈
    let circleLightBox = svg.append("g").attr("class", "circle-highlight-box");
    // 样品名
    let sample = svg
      .append("g")
      .attr("class", "sample-box")
      .attr("opacity", 0);
    // 上部柱状图X轴
    let xAxisCall = svg.append("g").attr("class", "bar-xaxis");
    // 上部柱状图Y轴
    let yAxisCall = svg.append("g").attr("class", "bar-yaxis");
    // 底部左侧条形图X轴
    let vxAxisCall = svg.append("g").attr("class", "v-xaxis");
  };

  // 更新绘图
  updateDraw = () => {
    
  };

  // 主标题
  themeFn = () => {
    d3.select(".theme")
      .text(111)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("font-size", 12);

    this.themeHeight = d3
      .select(".theme")
      .node()
      .getBBox().height;
  };

  // Y轴标题
  yAxisFn = () => {
    d3.select(".y-title")
      .text(222)
      .attr("opaction", 0)
      .attr("dominant-baseline", "middle")
      .attr("font-size", 12);

    this.yTitleHeight = d3
      .select(".y-title")
      .node()
      .getBBox().height;
  };

  // X轴标题
  xAxisFn = () => {
    xTitle
      .text(333)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", 12);

    this.xTitleHeight = d3
      .select(".x-title")
      .node()
      .getBBox().height;
  };
  // 样品名称
  sampleFn = () => {
    let sampleUpdate = d3
      .select(".sample-box")
      .selectAll("text")
      .data(dataLeft)
      .text(d => d.name)
      .attr("y", function(d, i) {
        return (
          -(2 * i + 1) *
          ((bottomHeight - bottomHeightDis) / dataLeft.length / 2)
        );
      })
      .attr("dy", (bottomHeight - bottomHeightDis) / dataLeft.length / 2)
      .style("font-size", 12)
      .attr("fill", "blue")
      .style("dominant-baseline", "central");

    let sampleEnter = sampleUpdate.enter();
    let sampleExit = sampleUpdate.exit();
    sampleEnter
      .append("text")
      .attr("class", "text")
      .text(d => d.name)
      .attr("y", function(d, i) {
        return (
          -(2 * i + 1) *
          ((bottomHeight - bottomHeightDis) / dataLeft.length / 2)
        );
      })
      .attr("dy", (bottomHeight - bottomHeightDis) / dataLeft.length / 2)
      .style("font-size", 12)
      .attr("fill", "blue")
      .style("dominant-baseline", "central");
    sampleExit.remove();
  };

  // 上部柱状图
  topBar = () => {
    let barRectUpdate = d3
      .select(".bar-rect")
      .selectAll(".bar-rect-g")
      .data(dataTopTran)
      .attr("transform", (d, i) => {
        return `translate(${xScale(2 * i + 1) +
          leftWidth +
          sampleWidth +
          padding.left -
          rightWidth / (dataTopTran.length * 2 * 2)}, 0)`;
      });

    let barRectEnter = barRectUpdate.enter();
    let barRectExit = barRectUpdate.exit();
    barRectUpdate
      .selectAll(".bar-rect")
      .attr("width", rightWidth / (dataTopTran.length * 2))
      .attr("height", d => {
        return topHeight - yScale(d.value);
      })
      .attr("fill", "blue")
      .attr("y", d => {
        return padding.top + themeHeight + axisDis + yScale(d.value);
      });

    barRectUpdate
      .selectAll(".bar-text")
      .text(d => d.value)
      .attr("x", rightWidth / (dataTopTran.length * 2) / 2)
      .attr("y", d => {
        return padding.top + themeHeight + axisDis + yScale(d.value);
      })
      .attr("font-size", 12)
      .attr("fill", "blue")
      .style("text-anchor", "middle")
      .style("dominant-baseline", "ideographic");

    let barRectEnterEnd = barRectEnter
      .append("g")
      .attr("class", "bar-rect-g")
      .attr("transform", (d, i) => {
        return `translate(${xScale(2 * i + 1) +
          leftWidth +
          sampleWidth +
          padding.left -
          rightWidth / (dataTopTran.length * 2 * 2)}, 0)`;
      });
    barRectEnterEnd
      .append("rect")
      .attr("class", (d, i) => {
        return `bar-rect bar-rect${i}`;
      })
      .attr("width", rightWidth / (dataTopTran.length * 2))
      .attr("height", d => {
        return topHeight - yScale(d.value);
      })
      .attr("fill", "blue")
      .attr("y", d => {
        return padding.top + themeHeight + axisDis + yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text(d => d.value)
      .attr("x", rightWidth / (dataTopTran.length * 2) / 2)
      .attr("y", d => {
        return padding.top + themeHeight + axisDis + yScale(d.value);
      })
      .attr("fill", "blue")
      .attr("font-size", 12)
      .style("text-anchor", "middle")
      .style("dominant-baseline", "ideographic");

    barRectExit.remove();
  };

  // 底部左侧条形图
  leftBarFn = () => {
    d3.select(".v-g").attr(
      "transform",
      `translate(${padding.left + bottomWidthDis}, ${height +
        dis -
        padding.bottom -
        xTitleHeight -
        axisDis -
        bottomHeightDis -
        (bottomHeight - bottomHeightDis) / dataLeft.length / 2})`
    );

    let vUpdate = d3
      .select(".v-g")
      .selectAll(".v-rect")
      .data(dataLeft)
      .attr("width", d => {
        return leftWidth - topWidthDis - bottomWidthDis - vxScale(d.value);
      })
      .attr("height", d => {
        return (bottomHeight - bottomHeightDis) / dataLeft.length / 2;
      })
      .attr("fill", "blue")
      .attr("x", d => {
        return vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((bottomHeight - bottomHeightDis) / dataLeft.length / 2) +
          (i + 1) * ((bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2)
        );
      });
    let vEnter = vUpdate.enter();
    let vExit = vUpdate.exit();

    vEnter
      .append("rect")
      .attr("class", (d, i) => `v-rect v-rect${i}`)
      .attr("width", d => {
        return leftWidth - topWidthDis - bottomWidthDis - vxScale(d.value);
      })
      .attr("height", d => {
        return (bottomHeight - bottomHeightDis) / dataLeft.length / 2;
      })
      .attr("fill", "blue")
      .attr("x", d => {
        return vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((bottomHeight - bottomHeightDis) / dataLeft.length / 2) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2
        );
      });
    vExit.remove();
  };

  // 底部间隔
  bottomBar = () => {
    d3.select(".bottom-rect").attr(
      "transform",
      `translate(0, ${height -
        padding.bottom -
        xTitleHeight -
        axisDis -
        bottomHeightDis -
        (bottomHeight - bottomHeightDis) / dataLeft.length / 2})`
    );
    let bottomRectUpdate = d3
      .select(".bottom-rect")
      .selectAll("rect")
      .data(dataLeft)
      .attr("x", padding.left + leftWidth + sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((bottomHeight - bottomHeightDis) / dataLeft.length) -
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 +
          dis
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "rgba(204, 204, 204, 0.5)" : "#fff";
      })
      .attr("width", rightWidth)
      .attr("height", (bottomHeight - bottomHeightDis) / dataLeft.length);

    let bottomRectEnter = bottomRectUpdate.enter();
    let bottomRectExit = bottomRectUpdate.exit();
    bottomRectEnter
      .append("rect")
      .attr("class", "rect")
      .attr("x", padding.left + leftWidth + sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((bottomHeight - bottomHeightDis) / dataLeft.length) -
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 +
          dis
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "#fff" : "rgba(204, 204, 204, 0.5)";
      })
      .attr("width", rightWidth)
      .attr("height", (bottomHeight - bottomHeightDis) / dataLeft.length);

    bottomRectExit.remove();
  };

  // 底部圆点
  bottomCircle = () => {
    d3.select(".circle-box").attr(
      "transform",
      `translate(0, ${height -
        padding.bottom -
        xTitleHeight -
        axisDis -
        bottomHeightDis -
        (bottomHeight - bottomHeightDis) / dataLeft.length / 2})`
    );

    let circleBoxUpdate = d3
      .select(".circle-box")
      .selectAll(".circle-column")
      .data(dataTopTran);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.arr.filter((item, index) => item.subValue === 0);
      })
      .attr("fill", "#ccc")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "#ccc")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });

    circleExit.remove();

    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data(d => d.circle.filter((item, index) => item.subValue === 0))
      .enter()
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "#ccc")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });

    circleBoxExit.remove();
  };

  // 底部连线
  lineFn = () => {
    let lineUpdate = d3
      .select(".line-box")
      .attr(
        "transform",
        `translate(0, ${height -
          padding.bottom -
          xTitleHeight -
          axisDis -
          bottomHeightDis -
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2})`
      )
      .selectAll(".line-column")
      .data(dataTopTran);

    let lineChild = lineUpdate
      .selectAll("line")
      .data(d => {
        let arr = d.arr.filter((item, i) => item.subValue === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  xScale(2 * arr[0].index + 1) +
                  padding.left +
                  leftWidth +
                  sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length)
              },
              a2: {
                x:
                  xScale(2 * arr[0].index + 1) +
                  padding.left +
                  leftWidth +
                  sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length)
              }
            }
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {}
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                xScale(2 * arr[i].index + 1) +
                padding.left +
                leftWidth +
                sampleWidth,
              y:
                -arr[i].childrenIndex *
                ((bottomHeight - bottomHeightDis) / dataLeft.length)
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                leftWidth +
                sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length) +
                (bottomHeight - bottomHeightDis) / dataLeft.length / 2 -
                2 * dif
            };
          }
        }
        return arrAxis;
      })
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", "blue")
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", "blue")
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    lineChildExit.remove();
    let lineEnter = lineUpdate.enter();
    let lineExit = lineUpdate.exit();
    lineEnter
      .append("g")
      .attr("class", "line-column")
      .selectAll("line")
      .data(d => {
        let arr = d.circle.filter((item, i) => item.subValue === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  xScale(2 * arr[0].index + 1) +
                  padding.left +
                  leftWidth +
                  sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length)
              },
              a2: {
                x:
                  xScale(2 * arr[0].index + 1) +
                  padding.left +
                  leftWidth +
                  sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length)
              }
            }
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {}
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                xScale(2 * arr[i].index + 1) +
                padding.left +
                leftWidth +
                sampleWidth,
              y:
                -arr[i].childrenIndex *
                ((bottomHeight - bottomHeightDis) / dataLeft.length)
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                leftWidth +
                sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((bottomHeight - bottomHeightDis) / dataLeft.length) +
                (bottomHeight - bottomHeightDis) / dataLeft.length / 2 -
                2 * dif
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", "blue")
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    lineExit.remove();
  };

  // 底部圆点(高亮)
  bottomHighlightCircle = () => {
    d3.select(".circle-highlight-box").attr(
      "transform",
      `translate(0, ${height -
        padding.bottom -
        xTitleHeight -
        axisDis -
        bottomHeightDis -
        (bottomHeight - bottomHeightDis) / dataLeft.length / 2})`
    );

    let circleBoxUpdate = d3
      .select(".circle-highlight-box")
      .selectAll(".circle-column")
      .data(dataTopTran);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.arr.filter((item, index) => item.subValue === 1);
      })
      .attr(
        "class",
        d => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", "blue")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr(
        "class",
        d => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", "blue")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });

    circleExit.remove();
    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data(d => d.circle.filter((item, index) => item.subValue === 1))
      .enter()
      .append("circle")
      .attr(
        "class",
        (d, i) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", "blue")
      .attr("r", r)
      .attr("cx", d => {
        return xScale(2 * d.index + 1) + padding.left + leftWidth + sampleWidth;
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
            ((bottomHeight - bottomHeightDis) / dataLeft.length) +
          (bottomHeight - bottomHeightDis) / dataLeft.length / 2 / 2 -
          dif
        );
      });

    circleBoxExit.remove();
  };

  // 鼠标事件
  mouseFn = () => {
    // 柱状图hover
    d3.selectAll(".bar-rect-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.5);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.5);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.5);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.5);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 柱状图文字hover
    d3.selectAll(".bar-rect-g text")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.5);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.5);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.5);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.5);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 左侧柱状图hover
    d3.selectAll(".v-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 0.5);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 0.5);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 1);
      });

    // 高亮圆点hover
    d3.selectAll(".circle-highlight-box circle")
      .on("mouseover", function(d, i) {
        d3.select(this).attr("fill-opacity", 0.5);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 0.5);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 0.5);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 0.5);
      })
      .on("mouseout", function(d, i) {
        d3.select(this).attr("fill-opacity", 1);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 1);
      });
  };
  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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
  bindColpickMethods = (type, obj_name, name) => {
    let _this = this;
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet, plotData } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }
        $(el).colpickHide();
        this.setState({
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet
        });
        // if (!plotData.length) return;
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-type",
          "chartSet",
          "chartBg"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-dot",
          "chartSet",
          "dotBg"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-themeSet",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxisSet-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxisSet-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxisSet-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxisSet-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { chartSet, plotData } = this.state;
    // if (!plotData.length) return;
    chartSet[chartStyle[index]] = value;
    chartSet.checkedArr[index].checked = value;
    this.setState({
      chartSet
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, xAxisSet, plotData } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
    // if (!plotData.length) return;
    this.setState({
      chartSet,
      xAxisSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, plotData } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
    // if (!plotData.length) return;
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, plotData } = this.state;
    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
    } else if (obj_name === "xAxisSet") {
      style === "title"
        ? type === "font"
          ? (xAxisSet["x_title_font"] = value)
          : (xAxisSet["x_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet["x_text_font"] = value)
          : (xAxisSet["x_text_size"] = value)
        : "";
    } else {
      style === "title"
        ? type === "font"
          ? (yAxisSet["y_title_font"] = value)
          : (yAxisSet["y_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet["y_text_font"] = value)
          : (yAxisSet["y_text_size"] = value)
        : "";
    }
    // if (!plotData.length) return;
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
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
    this.expreRecord(params, "record");
  };

  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 绘图导出或打印文件
  exportFile = type => {
    // if (!this.state.dataSource.length) {
    //   message.error("暂无数据！");
    //   return;
    // }
    // if (type === "print") {
    //   this.chartInstance.print();
    // } else {
    //   const svg = document.querySelector(".highcharts-root");
    //   if (!svg) return;
    //   svg.removeAttribute("style");
    //   svg.removeAttribute("viewBox");
    //   const width = svg.clientWidth;
    //   const height = svg.clientHeight;
    //   downloadImg(
    //     svg,
    //     "分类单元数统计",
    //     type,
    //     width,
    //     height,
    //     handleFetchPostJson,
    //     message
    //   );
    // }
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 1.0,
            height: clientHeight * 0.8
          },
          () => {
            // this.highchartsFn();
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
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      activeKey,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plainOptions,
      columns,
      dataSource,
      downloadOptions,
      reSet,
      loading,
      recordValue,
      newPlan,
      filter_matrix,
      runBool,
      refresh,
      isFold
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="表达量分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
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
                <div
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter,
                        chapter,
                        newPlan,
                        recordValue,
                        exportArr,
                        refresh,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile
                        // rename: true,
                        // renameArr,
                        // renameVisible,
                        // showHideRename: this.showRename
                      }}
                    />
                  </div>
                  <div
                    id="transcriptome-expression"
                    style={{
                      width: "auto",
                      height: "calc(100% - 52px)",
                      paddingBottom: 20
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
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="表达量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName="表达量统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                  <div style={{ position: "relative", top: -128 }}>
                    <a
                      onClick={() => {
                        if (!filter_matrix) {
                          message.error("文件不存在！");
                        } else {
                          location.href = filter_matrix;
                        }
                      }}
                    >
                      下载文件
                    </a>
                  </div>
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan,
                        chapter,
                        long_chapter,
                        recordValue,
                        app_type: "trans",
                        createPlan: this.createPlan,
                        project_id: this.project_id,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {/* <div
                    className="form-content-button"
                    // onClick={this.submitClick}
                  >
                    运行
                  </div> */}
                  <Button
                    className="button-container-custom"
                    onClick={this.expressionFn}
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
                          <ColpickComponent
                            label_name="图表颜色"
                            bg_color={chartSet.chartBg}
                            color_button="color-button-chartSet-type"
                          />
                          <ColpickComponent
                            label_name="点的颜色"
                            bg_color={chartSet.dotBg}
                            color_button="color-button-chartSet-dot"
                          />
                          <MultiCheckboxComponent
                            labelName="图表样式"
                            checkedArr={chartSet.checkedArr}
                            checkboxChartChange={this.checkboxChartChange}
                            checkedContainer={{ marginTop: 8 }}
                            checkedStyle={{ marginLeft: 34 }}
                            checkboxStyle={{ marginBottom: 8, marginRight: 5 }}
                          />
                          <div style={{ marginTop: 5 }}>
                            <SelectComponent
                              selectOptionsArr={barPaddingArr}
                              value={chartSet.bar_padding}
                              labelName="条形间距"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bar_padding"
                                )
                              }
                            />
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
                          isValue={true}
                          inputValue={themeSet.main_title}
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button-themeSet"}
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
                          color_button={"color-button-xAxisSet-title"}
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
                          color_button={"color-button-xAxisSet-text"}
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
                          isValue={true}
                          inputValue={yAxisSet.y_title}
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxisSet-title"}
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
                          color_button={"color-button-yAxisSet-text"}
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
export default ExpressionComponent;
