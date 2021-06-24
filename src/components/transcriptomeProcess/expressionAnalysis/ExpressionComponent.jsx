import $ from "jquery";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import { history } from "./../../../App";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { expression_data } from "../../../utils/collapseData";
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
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
const { TabPane } = Tabs;
const { Panel } = Collapse;

const chartSet = {
  chartBg: "#53a9ff",
  dotBg: "#FF8600",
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
  main_title_color: "#333333",
  main_title_size: "12",
  main_title_font: "Arial"
};
const xAxisSet = {
  x_title: "number in each set",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#333333",
  x_text_color: "#000000"
};
const yAxisSet = {
  y_title: "number of each intersection",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#333333",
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
  }
];
const axisDis = 5;
const topWidthDis = 20;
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

      isFold: false,
      filter_matrix: "",
      barCircle: [],
      barSample: [],
      renameVisible: false,
      renameArr: [],

      resultArr: [],
      recordValue: "origin",
      newPlan: true,
      treat: "",
      runBool: false
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    let { state } = this.props.location;
    this.container = document.getElementById("transcriptome-expression");
    if (state && state.state !== "failed") {
      this.expreRecord({
        record: state.record || state.name,
        project_id: this.project_id
      });
      this.setState({
        activeKey: "2",
        recordValue: state.record || state.name
      });
      history.push(location.pathname);
    } else {
      this.expreRecord({
        project_id: this.project_id
      });
    }
    $(window).bind("resize", this.resizeFn);
    this.expressPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.expreRecord({
        ...requestParams,
        project_id: this.project_id
      });
    });
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
    PubSub.unsubscribe(this.expressPubSub);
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
        if (!d3.select(".svg-express").empty()) {
          this.updateDraw();
        }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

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
          let renameArr = [];
          let barCircle = [];

          let table_data = data.res.expre_file.show_data || [];
          let originalResponse = dataReorganization(table_data);
          let downloadOptions = [
            {
              down_url: data.res.expre_file.down_link,
              down_format: "xls",
              down_txt: "下载全部数据（.xls）"
            }
          ];
          data.res.json_data.barCircle.forEach((item, index) => {
            data.res.json_data.barCircle[index].circle.reverse();
            barCircle.push({
              value: item.value,
              circle: []
            });
            data.res.json_data.barCircle[index].circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val
              };
            });
          });
          data.res.json_data.barSample.forEach((item, index) => {
            renameArr.push(item.name);
          });
          this.setState(
            {
              ...obj,
              barCircle,
              renameArr,
              barSample: data.res.json_data.barSample.reverse(),
              downloadOptions,
              filter_matrix: data.res.filter_file.down_link,
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              dataSource: originalResponse.data,
              loading: false,
              reSet: true,
              width: this.container.clientWidth,
              height: this.container.clientHeight - 20
            },
            () => {
              this.setState({
                reSet: false
              });
              if (!d3.select(".svg-express").empty()) {
                this.updateDraw();
              } else {
                this.originDraw();
              }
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
      .then(({ data }) => {
        if (data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "transcriptome"
          });
          if (data.is_async) {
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
                  记录号为：{data.rnumber}
                </span>
              </span>
            );
          } else {
            this.setState({
              recordValue: data.rnumber
            });
            this.expreRecord({
              project_id: this.project_id,
              record: data.rnumber
            });
            message.success(`分析成功！记录号为：${data.rnumber}`);
          }
        } else {
          message.error(data.message);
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

    // 上部柱状图X轴
    let xAxisCall = svg.append("g").attr("class", "bar-xaxis");
    // 上部柱状图Y轴
    let yAxisCall = svg.append("g").attr("class", "bar-yaxis");

    // 上部柱状图
    let barRectBox = svg.append("g").attr("class", "bar-rect-box");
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

    // 底部左侧条形图X轴
    let vxAxisCall = svg.append("g").attr("class", "v-xaxis");

    this.updateDraw();
  };

  // 更新绘图
  updateDraw = () => {
    let {
      width,
      height,
      barCircle,
      barSample,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet
    } = this.state;
    this.themeFn();
    this.yAxisFn();
    this.xAxisFn();

    this.topHeight = parseInt(
      ((height -
        axisDis -
        axisDis -
        topHeightDis -
        padding.top -
        padding.bottom -
        this.themeHeight -
        this.xTitleHeight) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );

    this.bottomHeight =
      height -
      axisDis -
      axisDis -
      padding.top -
      padding.bottom -
      this.themeHeight -
      this.xTitleHeight -
      this.topHeight;

    this.sampleFn();

    this.rightWidth = parseInt(
      ((width - padding.left - padding.right - this.sampleWidth - topWidthDis) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );
    this.leftWidth =
      width - padding.left - padding.right - this.sampleWidth - this.rightWidth;

    let lMinX = d3.min(barSample, d => d.value);
    let lMaxX = d3.max(barSample, d => d.value);
    let lMedian = d3.median([0, lMaxX], d => d);
    this.vxScale = d3
      .scaleLinear()
      .domain([lMaxX, 0])
      .range([0, this.leftWidth - topWidthDis - bottomWidthDis]);

    let vxAxis = d3
      .axisBottom(this.vxScale)
      .ticks(3)
      .tickValues([0, lMedian, lMaxX]);

    d3.select(".v-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + bottomWidthDis}, ${height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          bottomHeightDis -
          axisDis})`
      )
      .call(vxAxis);

    this.r =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 > 5
        ? 5
        : (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2;

    this.dif =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 - this.r;

    let topMinY = d3.min(barCircle, d => d.value);
    let topMaxY = d3.max(barCircle, d => d.value);
    let yDomain = [0, topMaxY + topMaxY * 0.1];

    this.xScale = d3
      .scaleLinear()
      .domain([0, barCircle.length * 2])
      .range([0, this.rightWidth]);

    this.yScale = d3
      .scaleLinear()
      .domain(yDomain)
      .range([this.topHeight, 0]);

    let xAxisBar = d3.axisBottom(this.xScale).tickSizeOuter(-this.topHeight);

    let yAxisBar = d3.axisLeft(this.yScale).tickSizeOuter(-this.rightWidth);

    d3.select(".bar-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth + this.sampleWidth}, ${this
          .topHeight +
          padding.top +
          axisDis +
          this.themeHeight})`
      )
      .call(xAxisBar);
    d3.select(".bar-xaxis")
      .selectAll("g text")
      .attr("opacity", 0);
    d3.select(".bar-xaxis")
      .selectAll("g line")
      .attr("opacity", 0);

    d3.select(".bar-yaxis")
      .attr(
        "transform",
        `translate(${padding.left +
          this.leftWidth +
          this.sampleWidth}, ${padding.top + this.themeHeight + axisDis})`
      )
      .call(yAxisBar);

    // let lMinX = d3.min(barSample, d => d.value);
    // let lMaxX = d3.max(barSample, d => d.value);
    // this.vxScale = d3
    //   .scaleLinear()
    //   .domain([lMaxX, lMinX])
    //   .range([0, this.leftWidth - topWidthDis - bottomWidthDis]);

    // let vxAxis = d3.axisBottom(this.vxScale).ticks(3);

    // d3.select(".v-xaxis")
    //   .attr(
    //     "transform",
    //     `translate(${padding.left + bottomWidthDis}, ${height +
    //       dis -
    //       padding.bottom -
    //       this.xTitleHeight -
    //       bottomHeightDis -
    //       axisDis})`
    //   )
    //   .call(vxAxis);

    this.topBar();
    this.gridXY();
    this.leftBarFn();
    this.bottomBar();
    this.bottomCircle();
    this.lineFn();
    this.bottomHighlightCircle();
    this.mouseFn();

    d3.select(".theme")
      .attr(
        "transform",
        `translate(${padding.left +
          this.sampleWidth +
          this.leftWidth +
          this.rightWidth / 2}, ${this.themeHeight + padding.top})`
      )
      .attr("opacity", 1);

    d3.select(".y-title")
      .attr(
        "transform",
        `translate(${width -
          d3
            .select(".bar-yaxis")
            .node()
            .getBBox().width -
          this.yTitleHeight -
          padding.right}, ${padding.top +
          this.themeHeight +
          axisDis +
          this.topHeight / 2}) rotate(-90)`
      )
      .attr("opacity", 1);

    d3.select(".x-title")
      .attr(
        "transform",
        `translate(${padding.left +
          bottomWidthDis / 2 +
          (this.leftWidth - topWidthDis) / 2}, ${height - padding.bottom})`
      )
      .attr("opacity", 1);

    d3.select(".sample-box")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth - 5}, ${height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
      )
      .attr("opacity", 1);

    d3.selectAll(".v-xaxis text")
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font)
      .attr("fill", xAxisSet.x_text_color);

    d3.selectAll(".bar-yaxis text")
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font)
      .attr("fill", yAxisSet.y_text_color);
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { chartSet } = this.state;
    d3.selectAll(".bar-xaxis-grid").remove();
    d3.selectAll(".bar-yaxis-grid").remove();
    // 网格线X轴
    d3.selectAll(".bar-xaxis .tick")
      .append("line")
      .attr("class", "bar-xaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -this.topHeight)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", chartSet.checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");

    // 网格线Y轴
    d3.selectAll(".bar-yaxis .tick")
      .append("line")
      .attr("class", "bar-yaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", this.rightWidth)
      .attr("y2", 0)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", chartSet.checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");
  };

  // 主标题
  themeFn = () => {
    const { themeSet } = this.state;
    d3.select(".theme")
      .text(themeSet.main_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    this.themeHeight = d3
      .select(".theme")
      .node()
      .getBBox().height;
  };

  // Y轴标题
  yAxisFn = () => {
    const { yAxisSet } = this.state;
    d3.select(".y-title")
      .text(yAxisSet.y_title)
      .attr("opaction", 0)
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);

    this.yTitleHeight = d3
      .select(".y-title")
      .node()
      .getBBox().height;
  };

  // X轴标题
  xAxisFn = () => {
    const { xAxisSet } = this.state;
    d3.select(".x-title")
      .text(xAxisSet.x_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    this.xTitleHeight =
      d3
        .select(".x-title")
        .node()
        .getBBox().height + 10;
  };
  // 样品名称
  sampleFn = () => {
    const { barSample, yAxisSet } = this.state;
    let sampleUpdate = d3
      .select(".sample-box")
      .selectAll("text")
      .data(barSample)
      .text(d => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color)
      .attr("dominant-baseline", "central");

    let sampleEnter = sampleUpdate.enter();
    let sampleExit = sampleUpdate.exit();
    sampleEnter
      .append("text")
      .attr("class", "text")
      .text(d => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color)
      .attr("dominant-baseline", "central");
    sampleExit.remove();

    this.sampleWidth = d3
      .select(".sample-box")
      .node()
      .getBBox().width;
  };

  // 上部柱状图
  topBar = () => {
    const { barCircle, chartSet } = this.state;
    let barRectUpdate = d3
      .select(".bar-rect-box")
      .selectAll(".bar-rect-g")
      .data(barCircle)
      .attr("transform", (d, i) => {
        return `translate(${this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)}, 0)`;
      });

    let barRectEnter = barRectUpdate.enter();
    let barRectExit = barRectUpdate.exit();
    barRectUpdate
      .select(".bar-rect")
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", d => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });

    barRectUpdate
      .select(".bar-text")
      .text(d => d.value)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("visibility", chartSet.numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    let barRectEnterEnd = barRectEnter
      .append("g")
      .attr("class", "bar-rect-g")
      .attr("transform", (d, i) => {
        return `translate(${this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)}, 0)`;
      });
    barRectEnterEnd
      .append("rect")
      .attr("class", (d, i) => {
        return `bar-rect bar-rect${i}`;
      })
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", d => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartSet.chartBg)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text(d => d.value)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", d => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("fill", "#666")
      .attr("font-size", 12)
      .attr("visibility", chartSet.numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    barRectExit.remove();
  };

  // 底部左侧条形图
  leftBarFn = () => {
    const { height, barSample, chartSet } = this.state;
    d3.select(".v-g").attr(
      "transform",
      `translate(${padding.left + bottomWidthDis}, ${height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
    );

    let vUpdate = d3
      .select(".v-g")
      .selectAll(".v-rect")
      .data(barSample)
      .attr("width", d => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", d => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", d => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    let vEnter = vUpdate.enter();
    let vExit = vUpdate.exit();

    vEnter
      .append("rect")
      .attr("class", (d, i) => `v-rect v-rect${i}`)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("width", d => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", d => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartSet.chartBg)
      .attr("x", d => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    vExit.remove();
  };

  // 底部间隔
  bottomBar = () => {
    const { height, barSample } = this.state;
    d3.select(".bottom-rect").attr(
      "transform",
      `translate(0, ${height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
    );
    let bottomRectUpdate = d3
      .select(".bottom-rect")
      .selectAll("rect")
      .data(barSample)
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "rgba(204, 204, 204, 0.3)" : "#fff";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    let bottomRectEnter = bottomRectUpdate.enter();
    let bottomRectExit = bottomRectUpdate.exit();
    bottomRectEnter
      .append("rect")
      .attr("class", "rect")
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "#fff" : "rgba(204, 204, 204, 0.3)";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    bottomRectExit.remove();
  };

  // 底部圆点
  bottomCircle = () => {
    const { height, barSample, barCircle } = this.state;
    d3.select(".circle-box").attr(
      "transform",
      `translate(0, ${height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
    );

    let circleBoxUpdate = d3
      .select(".circle-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 0);
      })
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr("class", "circle")
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //    +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleExit.remove();

    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data(d => d.circle.filter((item, index) => Number(item.subValue) === 0))
      .enter()
      .append("circle")
      .attr("class", "circle")
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleBoxExit.remove();
  };

  // 底部连线
  lineFn = () => {
    const { height, barSample, barCircle, chartSet } = this.state;
    let lineUpdate = d3
      .select(".line-box")
      .attr(
        "transform",
        `translate(0, ${height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
      )
      .selectAll(".line-column")
      .data(barCircle);

    let lineChild = lineUpdate
      .selectAll("line")
      .data(d => {
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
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
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif
            };
          }
        }
        return arrAxis;
      })
      .attr("class", d => `line line-top${d.a1.index}`)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("stroke", chartSet.dotBg)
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
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length)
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
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", d => `line line-top${d.a1.index}`)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("stroke", chartSet.dotBg)
      .attr("x1", d => d.a1.x)
      .attr("y1", d => d.a1.y)
      .attr("x2", d => d.a2.x)
      .attr("y2", d => d.a2.y);

    lineExit.remove();
  };

  // 底部圆点(高亮)
  bottomHighlightCircle = () => {
    const { height, barSample, barCircle, chartSet } = this.state;
    d3.select(".circle-highlight-box").attr(
      "transform",
      `translate(0, ${height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2})`
    );

    let circleBoxUpdate = d3
      .select(".circle-highlight-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 1);
      })
      .attr(
        "class",
        d => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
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
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleExit.remove();
    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data(d => d.circle.filter((item, index) => Number(item.subValue) === 1))
      .enter()
      .append("circle")
      .attr(
        "class",
        (d, i) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", chartSet.dotBg)
      .attr("r", this.r)
      .attr("cx", d => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleBoxExit.remove();
  };

  // 鼠标事件
  mouseFn = () => {
    // 柱状图hover
    d3.selectAll(".bar-rect-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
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
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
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
        d3.select(`.v-rect${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 1);
      });

    // 高亮圆点hover
    d3.selectAll(".circle-highlight-box circle")
      .on("mouseover", function(d, i) {
        d3.select(this).attr("fill-opacity", 0.7);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect-g .bar-rect${d.index}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect-g .bar-text${d.index}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", function(d, i) {
        d3.select(this).attr("fill-opacity", 1);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect-g .bar-rect${d.index}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect-g .bar-text${d.index}`).attr("fill-opacity", 1);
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
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet, barCircle } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (barCircle.length) {
          if (obj_name === "chartSet") {
            chartSet[name] = `#${hex}`;
            if (name === "chartBg") {
              d3.selectAll(".bar-rect-g rect").attr("fill", `#${hex}`);
              d3.selectAll(".v-g rect").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".circle-column circle").attr("fill", `#${hex}`);
              d3.selectAll(".line-column line").attr("stroke", `#${hex}`);
            }
          } else if (obj_name === "themeSet") {
            themeSet[name] = `#${hex}`;
            d3.select(".theme").attr("fill", `#${hex}`);
          } else if (obj_name === "xAxisSet") {
            xAxisSet[name] = `#${hex}`;
            if (name === "x_title_color") {
              d3.select(".x-title").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".v-xaxis text").attr("fill", `#${hex}`);
            }
          } else {
            yAxisSet[name] = `#${hex}`;
            if (name === "y_title_color") {
              d3.select(".y-title").attr("fill", `#${hex}`);
            } else {
              d3.selectAll(".bar-yaxis text").attr("fill", `#${hex}`);
            }
          }
          this.setState({
            chartSet,
            themeSet,
            xAxisSet,
            yAxisSet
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
    const { chartSet, barCircle } = this.state;
    if (!barCircle.length) return;
    chartSet[chartStyle[index]] = value;
    chartSet.checkedArr[index].checked = value;
    this.setState({
      chartSet
    });
    if (index) {
      d3.selectAll(".bar-rect-g text").attr(
        "visibility",
        chartSet.numberBool ? "visible" : "hidden"
      );
    } else {
      d3.selectAll(".bar-xaxis-grid").attr(
        "visibility",
        chartSet.gridBool ? "visible" : "hidden"
      );
      d3.selectAll(".bar-yaxis-grid").attr(
        "visibility",
        chartSet.gridBool ? "visible" : "hidden"
      );
    }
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
    const { themeSet, xAxisSet, yAxisSet, barCircle } = this.state;
    if (!barCircle.length) return;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
    this.setState(
      {
        themeSet,
        xAxisSet,
        yAxisSet
      },
      () => {
        this.updateDraw();
      }
    );
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, barCircle } = this.state;
    if (!barCircle.length) return;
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
    this.setState(
      {
        themeSet,
        xAxisSet,
        yAxisSet
      },
      () => {
        this.updateDraw();
      }
    );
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
    const { width, height, barCircle } = this.state;
    if (!this.state.dataSource.length) {
      message.error("暂无数据！");
      return;
    }
    let svg = document.querySelector("#svg-express");
    let xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "表达量分析",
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
        if (!d3.select(".svg-express").empty()) {
          this.updateDraw();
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
    const { width, height, recordValue } = this.state;
    let svg = document.querySelector("#svg-express");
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
        prefix: "expression",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 显示隐藏重命名弹框
  showRename = obj => {
    let { barSample } = this.state;
    if (obj.renameArr && obj.renameArr.length) {
      barSample.forEach((item, index) => {
        barSample[index].name = obj.renameArr[obj.renameArr.length - 1 - index];
      });
    }
    this.setState(
      {
        ...obj,
        barSample
      },
      () => {
        if (!d3.select(".svg-express").empty()) {
          this.updateDraw();
        }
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
      isFold,
      renameVisible,
      renameArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="表达量分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs
              defaultActiveKey="firstTab"
              onChange={this.callback}
              className="lp-content-center"
            >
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
                        rename: true,
                        long_chapter,
                        chapter,
                        newPlan,
                        recordValue,
                        exportArr,
                        refresh: true,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        renameArr,
                        renameVisible,
                        showHideRename: this.showRename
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
                    title="表达量统计表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    // fileName="表达量统计表"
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
                      点击下载样本间共有和特有表达基因表格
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
                  <CollapseComponent
                    collapseData={expression_data}
                    isTrans={true}
                  />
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
                        delHide: true,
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
                          {/* <div style={{ marginTop: 5 }}>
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
                          </div> */}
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
                          // isRotate={true}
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
                          // selectChartChange={value =>
                          //   this.selectChartChange(
                          //     value,
                          //     "xAxisSet",
                          //     "x_text_rotate"
                          //   )
                          // }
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
