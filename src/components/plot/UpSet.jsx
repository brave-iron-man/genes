import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Tabs } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { cloudPlotMsgSuccess, getSvgElBox } from "../../utils/utils";

import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";

import { font_list } from "../../utils/commonData";
import "./../../style/diffVenn.less";

import cloudApi from "../../fetch/newCloudPlot";

import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  FontSizeComponent,
} from "../common/plotCommon/PlotComponent";
import {
  InputAddonComponent,
  MultiCheckboxComponent,
} from "../common/analysisCommon/FormComponent";

import { vennDiscreteColorSet } from "../../utils/colorsSet";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";
import "../../utils/canvas2svg";
const { Panel } = Collapse;

const chartSet = {
  chartBg: "#53a9ff",
  dotBg: "#FF8600",
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false,
    },
    {
      txt: "显示数值",
      checked: false,
    },
  ],
  gridBool: false,
  numberBool: false,
};
const chartStyle = {
  0: "gridBool",
  1: "numberBool",
};
const themeSet = {
  main_title: "",
  main_title_color: "#333333",
  main_title_size: "12",
  main_title_font: "Arial",
};
const xAxisSet = {
  x_title: "number in each set",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#333333",
  x_text_color: "#000000",
};
const yAxisSet = {
  y_title: "number of each intersection",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#333333",
  y_text_color: "#000000",
};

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
  right: 20,
};
export default class upset extends Component {
  state = {
    tab: 0,
    columns: [],
    dataSource: [],
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",
    updateTxt: "更新绘图",
    tableVisible: false,
    activeKey: [],
    ...xAxisSet,
    ...yAxisSet,
    ...chartSet,
    ...themeSet,
    ...xAxisSet,
    ...yAxisSet,

    // ...JSON.parse(JSON.stringify(states)),
  };
  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("UpSet")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("UpSet")),
        },
        () => {
          this.upsetDraw();
          this.collapseChange(this.state.activeKey);
        }
      );
    } else {
      this.sampleFn("default");
    }
    $(window).bind("resize", this.resizeFn);

    // this.upsetDraw();
    // // window.addEventListener("resize", this.upsetDraw);
    // $(window).bind("resize", this.resizeFn);
  }

  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    // window.removeEventListener("resize", this.upsetDraw);

    clearTimeout(this.timer);
    sessionStorage.removeItem("UpSet");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.UpSet)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input);
            let barCircle = [];
            data.plot_data.barCircle.forEach((item, index) => {
              barCircle.push({
                value: item.value,
                circle: [],
              });
              item.circle.forEach((val, i) => {
                barCircle[index].circle[i] = {
                  childrenIndex: i,
                  index,
                  subValue: val,
                };
              });
            });

            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input.data_path,
              barCircle,
              barSample: data.plot_data.barSample,
              sample_color: vennDiscreteColorSet.AAAS[0],
              sampleBg_color: vennDiscreteColorSet.AAAS[0],
              colors: [...vennDiscreteColorSet.AAAS],
            };
          }
          obj.submitState = 0;
          this.setState(obj, () => {
            if (data.code === 2000 && type === "default") {
              this.updateFn();
              this.upsetDraw();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path, tabChartKey } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    let params = this.saveArg();

    this.setState({
      submitState: 2,
    });
    console.log(params);
    handleFetchPostJson(cloudApi.UpSet, {
      input: plot_file_path,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          // cloudPlotMsgSuccess(data.project_id);
          let obj = {};
          let barCircle = [];
          data.plot_data.barCircle.forEach((item, index) => {
            barCircle.push({
              value: item.value,
              circle: [],
            });
            item.circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val,
              };
            });
          });

          obj = {
            barCircle,
            updateState: 2,
            barSample: data.plot_data.barSample,
            submitState: 1,
            tab: 1,
            project_id: data.project_id,
          };
          this.setState(obj, () => {
            if (data.code === 2000) {
              this.updateFn();
              this.upsetDraw();
            }
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("UpSet", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          submitState: 0,
          loading: false,
        });
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.UpSet}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const tableObj = columnsData(data.input);
          let barCircle = [];
          data.plot_data.barCircle.forEach((item, index) => {
            barCircle.push({
              value: item.value,
              circle: [],
            });
            item.circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val,
              };
            });
          });
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data,
              },
              ...data.param_data,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input.path,
              barCircle,
              barSample: data.plot_data.barSample,
            },
            () => {
              sessionStorage.setItem("DiffVenn", JSON.stringify(this.state));
              this.upsetDraw();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(cloudApi.UpSet, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg(),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("UpSet", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  // 下载
  downloadButton = (value) => {
    const svg = document.querySelector("#transcriptome-expression svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "UpSet",
      type: value,
      size: [svg.clientWidth, svg.clientHeight],
    }).then((res) => {
      window.location.href = res.data.file_url;
    });
  };

  upsetDraw = () => {
    const {
      main_title,
      main_title_size,
      main_title_font,
      main_title_color,
      x_title,
      x_title_size,
      x_title_font,
      x_title_color,
      x_text_size,
      x_text_font,
      x_text_color,
      y_title,
      y_title_size,
      y_title_font,
      y_title_color,
      y_text_size,
      y_text_font,
      y_text_color,
      barCircle,
      barSample,
      chartBg,
      numberBool,
      dotBg,
      checkedArr,
    } = this.state;

    let box = document.querySelector("#transcriptome-expression");
    let width = box.clientWidth;
    let height = box.clientHeight;

    !d3.select("#svg-express").empty() && d3.select("#svg-express").remove();

    let svg = d3
      .select("#transcriptome-expression")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-express")
      .attr("id", "svg-express");

    // 主标题
    svg.append("g").append("text").attr("class", "theme");

    // Y轴标题
    svg.append("g").append("text").attr("class", "y-title");

    // X轴标题
    svg.append("g").append("text").attr("class", "x-title");

    // 上部柱状图X轴
    svg.append("g").attr("class", "bar-xaxis");
    // 上部柱状图Y轴
    svg.append("g").attr("class", "bar-yaxis");

    // 上部柱状图
    svg.append("g").attr("class", "bar-rect-box");
    // 底部左侧条形图
    svg.append("g").attr("class", "v-g");
    // 底部间隔条形图
    svg.append("g").attr("class", "bottom-rect");
    // 灰色圆圈
    svg.append("g").attr("class", "circle-box");
    // 连线
    svg.append("g").attr("class", "line-box");
    // 高亮圆圈
    svg.append("g").attr("class", "circle-highlight-box");
    // 样品名
    svg.append("g").attr("class", "sample-box");

    // 样品值
    svg.append("g").attr("class", "sample-number");

    // 底部左侧条形图X轴
    svg.append("g").attr("class", "v-xaxis");

    this.themeHeight = d3.select(".theme").node().getBBox().height + 10;
    this.xTitleHeight = d3.select(".x-title").node().getBBox().height + 25;
    this.yTitleHeight = d3.select(".y-title").node().getBBox().height + 20;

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

    // 动态获取宽高
    let sampleWidthArr = [];
    let sampleNumWidthArr = [];
    barSample.forEach((item) => {
      let elObj = getSvgElBox(y_title_size, item.name, y_title_font);
      let sampleNum = getSvgElBox(12, item.value);
      sampleWidthArr.push(elObj.width);
      sampleNumWidthArr.push(sampleNum.width);
    });
    // this.sampleWidth = d3.select(".sample-box").node().getBBox().width;
    this.sampleWidth = Math.max(...sampleWidthArr);
    this.sampleNumWidth = Math.max(...sampleNumWidthArr);

    this.rightWidth = parseInt(
      ((width -
        padding.left -
        padding.right -
        this.sampleWidth -
        topWidthDis -
        this.sampleNumWidth) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );
    this.leftWidth =
      width -
      padding.left -
      padding.right -
      this.sampleWidth -
      this.rightWidth -
      this.sampleNumWidth;

    // topBar
    let topMaxY = d3.max(barCircle, (d) => d.value);
    let yDomain = [0, topMaxY + topMaxY * 0.1];

    this.xScale = d3
      .scaleLinear()
      .domain([0, barCircle.length * 2])
      .range([0, this.rightWidth]);

    this.yScale = d3.scaleLinear().domain(yDomain).range([this.topHeight, 0]);

    let xAxisBar = d3.axisBottom(this.xScale).tickSizeOuter(-this.topHeight);

    let yAxisBar = d3.axisLeft(this.yScale).tickSizeOuter(-this.rightWidth);

    d3.select(".bar-xaxis")
      .attr(
        "transform",
        `translate(${
          padding.left + this.leftWidth + this.sampleWidth + this.sampleNumWidth
        }, ${this.topHeight + padding.top + axisDis + this.themeHeight})`
      )
      .call(xAxisBar);
    d3.select(".bar-xaxis").selectAll("g text").attr("opacity", 0);
    d3.select(".bar-xaxis").selectAll("g line").attr("opacity", 0);

    d3.select(".bar-yaxis")
      .attr(
        "transform",
        `translate(${
          padding.left + this.leftWidth + this.sampleWidth + this.sampleNumWidth
        }, ${padding.top + this.themeHeight + axisDis})`
      )
      .call(yAxisBar);

    // const { chartBg, numberBool, dotBg } = this.state;

    let barRectUpdate = d3
      .select(".bar-rect-box")
      .selectAll(".bar-rect-g")
      .data(barCircle)
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          this.sampleNumWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });

    let barRectEnter = barRectUpdate.enter();
    let barRectExit = barRectUpdate.exit();

    barRectUpdate
      .select(".bar-rect")
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });

    barRectUpdate
      .select(".bar-text")
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("visibility", numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    let barRectEnterEnd = barRectEnter
      .append("g")
      .attr("class", "bar-rect-g")
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          this.sampleNumWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });
    barRectEnterEnd
      .append("rect")
      .attr("class", (d, i) => {
        return `bar-rect bar-rect${i}`;
      })
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("fill", "#666")
      .attr("font-size", 12)
      .attr("visibility", numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    barRectExit.remove();

    // bottomBar
    // let lMaxX = d3.max(barSample, (d) => d.value);
    // let lMedian = d3.median([0, lMaxX], (d) => d);

    // this.vxScale = d3
    //   .scaleLinear()
    //   .domain([lMaxX, 0])
    //   .range([0, this.leftWidth - topWidthDis - bottomWidthDis]);

    // let vxAxis = d3
    //   .axisBottom(this.vxScale)
    //   .ticks(3)
    //   .tickValues([0, lMedian, lMaxX]);

    // d3.select(".v-xaxis")
    //   .attr(
    //     "transform",
    //     `translate(${padding.left + bottomWidthDis}, ${
    //       height +
    //       dis -
    //       padding.bottom -
    //       this.xTitleHeight -
    //       bottomHeightDis -
    //       axisDis
    //     })`
    //   )
    //   .call(vxAxis);

    // d3.select(".v-g").attr(
    //   "transform",
    //   `translate(${padding.left + bottomWidthDis}, ${
    //     height +
    //     dis -
    //     padding.bottom -
    //     this.xTitleHeight -
    //     axisDis -
    //     bottomHeightDis -
    //     (this.bottomHeight - bottomHeightDis) / barSample.length / 2
    //   })`
    // );

    // let vUpdate = d3
    //   .select(".v-g")
    //   .selectAll(".v-rect")
    //   .data(barSample)
    //   .attr("width", (d) => {
    //     return (
    //       this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
    //     );
    //   })
    //   .attr("height", (d) => {
    //     return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
    //   })
    //   .attr("fill", chartBg)
    //   .attr("x", (d) => {
    //     return this.vxScale(d.value);
    //   })
    //   .attr("y", (d, i) => {
    //     return (
    //       -(2 * i + 1) *
    //         ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
    //       (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
    //     );
    //   });
    // let vEnter = vUpdate.enter();
    // let vExit = vUpdate.exit();

    // vEnter
    //   .append("rect")
    //   .attr("class", (d, i) => `v-rect v-rect${i}`)
    //   .transition()
    //   .duration(300)
    //   .ease(d3.easeLinear)
    //   .attr("width", (d) => {
    //     return (
    //       this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
    //     );
    //   })
    //   .attr("height", (d) => {
    //     return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
    //   })
    //   .attr("fill", chartBg)
    //   .attr("x", (d) => {
    //     return this.vxScale(d.value);
    //   })
    //   .attr("y", (d, i) => {
    //     return (
    //       -(2 * i + 1) *
    //         ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
    //       (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
    //     );
    //   });
    // vExit.remove();

    // 111111111111
    let lMaxX = d3.max(barSample, (d) => d.value);
    let lMedian = d3.median([0, lMaxX], (d) => d);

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
        `translate(${padding.left + bottomWidthDis + this.sampleNumWidth}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          bottomHeightDis -
          axisDis
        })`
      )
      .call(vxAxis);

    d3.select(".v-g").attr(
      "transform",
      `translate(${padding.left + bottomWidthDis + this.sampleNumWidth}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let vUpdate = d3
      .select(".v-g")
      .selectAll(".v-rect")
      .data(barSample)
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartBg)
      .attr("x", (d) => {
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
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartBg)
      .attr("x", (d) => {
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

    // 底部间隔
    d3.select(".bottom-rect").attr(
      "transform",
      `translate(${this.sampleNumWidth}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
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

    d3.selectAll(".bar-yaxis text")
      .attr("font-size", y_text_size)
      .attr("font-family", y_text_font)
      .attr("fill", y_text_color);

    // scatter
    // 圆点
    this.r =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 > 5
        ? 5
        : (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2;

    this.dif =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 - this.r;
    d3.select(".circle-box").attr(
      "transform",
      `translate(${this.sampleNumWidth}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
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
      .attr("cx", (d) => {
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
      .attr("cx", (d) => {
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
        );
      });

    circleExit.remove();

    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) =>
        d.circle.filter((item, index) => Number(item.subValue) === 0)
      )
      .enter()
      .append("circle")
      .attr("class", "circle")
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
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
        );
      });

    circleBoxExit.remove();
    circleBoxExit.remove();
    // 连线
    let lineUpdate = d3
      .select(".line-box")
      .attr(
        "transform",
        `translate(${this.sampleNumWidth}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .selectAll(".line-column")
      .data(barCircle);

    let lineChild = lineUpdate
      .selectAll("line")
      .data((d) => {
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
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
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
                this.dif,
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
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineChildExit.remove();
    let lineEnter = lineUpdate.enter();
    let lineExit = lineUpdate.exit();
    lineEnter
      .append("g")
      .attr("class", "line-column")
      .selectAll("line")
      .data((d) => {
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
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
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
                this.dif,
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
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineExit.remove();

    //底部圆点（高亮）
    d3.select(".circle-highlight-box").attr(
      "transform",
      `translate(${this.sampleNumWidth}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let circleBoxUpdate1 = d3
      .select(".circle-highlight-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle1 = circleBoxUpdate1
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 1);
      })
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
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
        );
      });
    let circleEnter1 = circle1.enter();
    let circleExit1 = circle1.exit();
    circleEnter1
      .append("circle")
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleExit1.remove();

    let circleBoxEnter1 = circleBoxUpdate1.enter();
    let circleBoxExit1 = circleBoxUpdate1.exit();
    circleBoxEnter1
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) => d.circle.filter((item) => Number(item.subValue) === 1))
      .enter()
      .append("circle")
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleBoxExit1.remove();

    // 鼠标hover部分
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

    // 左侧柱状图文字hover
    // d3.selectAll(".sample-number text")
    //   .on("mouseover", (d, i) => {
    //     d3.select(`..sample-number${i}`).attr("fill-opacity", 0.7);
    //     d3.select(`..sample-number${i}`).attr("fill-opacity", 0.7);
    //     d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
    //     d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
    //   })
    //   .on("mouseout", (d, i) => {
    //     d3.select(`..sample-number${i}`).attr("fill-opacity", 1);
    //     d3.select(`..sample-number${i}`).attr("fill-opacity", 1);
    //     d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
    //     d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
    //   });

    // 高亮圆点hover
    d3.selectAll(".circle-highlight-box circle")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("fill-opacity", 0.7);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect-g .bar-rect${d.index}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect-g .bar-text${d.index}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("fill-opacity", 1);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect-g .bar-rect${d.index}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect-g .bar-text${d.index}`).attr("fill-opacity", 1);
      });

    // 主标题
    d3.select(".theme")
      .attr(
        "transform",
        `translate(${
          padding.left +
          this.sampleWidth +
          this.sampleNumWidth +
          this.leftWidth +
          this.rightWidth / 2
        }, ${this.themeHeight + padding.top})`
      )
      .attr("opacity", 1);

    d3.select(".y-title")
      .attr(
        "transform",
        `translate(${
          width -
          d3.select(".bar-yaxis").node().getBBox().width -
          this.yTitleHeight -
          padding.right
        }, ${
          padding.top + this.themeHeight + axisDis + this.topHeight / 2
        }) rotate(-90)`
      )
      .attr("opacity", 1);

    d3.select(".x-title")
      .attr(
        "transform",
        `translate(${
          this.sampleNumWidth +
          padding.left +
          bottomWidthDis / 2 +
          (this.leftWidth - topWidthDis) / 2
        }, ${height - padding.bottom})`
      )
      .attr("opacity", 1);

    d3.select(".sample-box")
      .attr(
        "transform",
        `translate(${
          padding.left + this.leftWidth + this.sampleNumWidth - 10
        }, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .attr("opacity", 1);

    d3.selectAll(".v-xaxis text")
      .attr("font-size", x_text_size)
      .attr("font-family", x_text_font)
      .attr("fill", x_text_color);

    // d3.selectAll(".bar-yaxis text")
    //   .attr("font-size", y_text_size)
    //   .attr("font-family", y_text_font)
    //   .attr("fill", y_text_color);

    //主标题
    d3.select(".theme")
      .text(main_title)
      .attr("opacity", 1)
      .attr("text-anchor", "middle")
      .attr("font-size", main_title_size)
      .attr("font-family", main_title_font)
      .attr("fill", main_title_color);

    //x轴标题
    d3.select(".x-title")
      .text(x_title)
      .attr("opacity", 1)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", x_title_size)
      .attr("font-family", x_title_font)
      .attr("fill", x_title_color);
    // y轴标题
    d3.select(".y-title")
      .text(y_title)
      .attr("opactiy", 0)
      .attr("dominant-baseline", "middle")
      .attr("text-anchor", "middle")
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color);

    // 网格线XY轴
    // let { checkedArr } = this.state;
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
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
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
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");

    // 样品名称
    let sampleUpdate = d3
      .select(".sample-box")
      .selectAll("text")
      .data(barSample)
      .text((d) => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("dominant-baseline", "central");

    let sampleEnter = sampleUpdate.enter();
    let sampleExit = sampleUpdate.exit();
    sampleEnter
      .append("text")
      .attr("class", "text")
      .text((d) => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("dominant-baseline", "central");
    sampleExit.remove();

    // 样品数值
    let sampleNumUpdate = d3
      .select(".sample-number")
      .attr(
        "transform",
        `translate(${padding.left}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .selectAll("text")
      .data(barSample)
      .text((d) => d.value)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("dominant-baseline", "central");

    let sampleNumEnter = sampleNumUpdate.enter();
    let sampleNumExit = sampleNumUpdate.exit();
    sampleNumEnter
      .append("text")
      .attr("class", "text")
      .text((d) => d.value)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("visibility", numberBool ? "visible" : "hidden")
      .attr("dominant-baseline", "central");
    sampleNumExit.remove();
  };

  resizeFn = () => {
    this.setState({
      update: true,
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        if (!d3.select(".svg-express").empty()) {
          this.upsetDraw();
        }
      }
      this.setState({
        update: false,
      });
    }, 1000);
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    let obj = {};
    const { barCircle, checkedArr, barSample } = this.state;
    obj[chartStyle[index]] = value;
    checkedArr[index].checked = value;
    this.setState(
      {
        ...obj,
        checkedArr,
      },
      () => {
        if (!barCircle.length || !barSample.length) return;
        if (index) {
          d3.selectAll(".sample-number text").attr(
            "visibility",
            this.state.numberBool ? "visible" : "hidden"
          );
          d3.selectAll(".bar-rect-g text").attr(
            "visibility",
            this.state.numberBool ? "visible" : "hidden"
          );
        } else {
          d3.selectAll(".bar-xaxis-grid").attr(
            "visibility",
            this.state.gridBool ? "visible" : "hidden"
          );
          d3.selectAll(".bar-yaxis-grid").attr(
            "visibility",
            this.state.gridBool ? "visible" : "hidden"
          );
        }
        this.updateFn();
      }
    );
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }

        this.setState(
          {
            [name]: "#" + hex,
          },
          () => {
            this.updateFn();
            this.upsetDraw();
          }
        );
        $(el).colpickHide();
      },
    });
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#upSet-chart-color", "chartSet", "chartBg");
        this.bindColpickMethods("#upSet-dot-color", "chartSet", "dotBg");
      });
    }
    if (key.includes("subtitleSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-main-title-color",
          "subtitleSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-x-title-color",
          "XSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-xset-color", "XSet", "x_text_color");
      });
    }
    if (key.includes("YSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-y-title-color",
          "YSet",
          "y_title_color"
        );
      });
    }
    if (key.includes("YSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-yset-color", "YSet", "y_text_color");
      });
    }
  };

  inputChange = (value, name) => {
    let { flower_data, venn_data, barCircle, tabChartKey } = this.state;
    let obj = {};
    this.setState({
      [name]: value,
      ...obj,
      update: true,
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        if (!d3.select(".svg-express").empty()) {
          this.updateFn();
          this.upsetDraw();
        }
      }
      this.setState({
        update: false,
      });
    }, 1000);
  };

  selectChange = (value, name, type) => {
    console.log(value, name, type);
    let { flower_data, venn_data, barCircle, tabChartKey, selectArr, colors } =
      this.state;
    let obj = {};
    if (
      name === "show_center_label" ||
      name === "show_number_label" ||
      name === "show_node_label"
    ) {
      obj[name] = value;
      // obj[name] = showTextReverse[value];
    } else if (name === "color_name2") {
      obj[name] = value;
      obj.colors = [...vennDiscreteColorSet[value]];
    } else if (name === "sample") {
      let index = selectArr.indexOf(value);
      obj = {
        [name]: value,
        sample_color: colors[index],
      };
    } else if (name === "sampleBg") {
      let index = selectArr.indexOf(value);
      obj = {
        [name]: value,
        sampleBg_color: colors[index],
      };
    } else {
      obj[name] = value;
    }

    this.setState(
      {
        ...obj,
      },
      () => {
        this.updateFn();
        this.upsetDraw();
      }
    );
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // stateChange = () => {
  //   this.setState({
  //     // ...JSON.parse(JSON.stringify(states)),
  //     updateState: 0,
  //     activeKey: [],
  //   });
  //   this.sampleFn("default");
  // };
  // projectCallBack = (value, type) => {
  //   history.replace(location.pathname);
  //   if (type == "change") {
  //     this.setState({
  //       project_id: value,
  //     });
  //     if (value == "") {
  //       this.stateChange();
  //     } else {
  //       this.resultPreview(value);
  //     }
  //   } else {
  //     if (value) {
  //       this.setState({
  //         project_id: "",
  //       });
  //       this.stateChange();
  //     }
  //   }
  // };
  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };
  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plot_file_path1,
      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      downloadUrl,
      project_id,
      updateTxt,
      tableVisible,
      groupColumns,
      groupDataSource,
      uploadState1,
      activeKey,
      groupsLen,
      plot_data,
      barCircle,
      barSample,

      ...other
    } = this.state;
    return other;
  };

  render() {
    const {
      tab,
      loading,
      project_id,
      updateState,
      plot_file_path,
      plot_file_path1,
      submitState,
      groupDataSource,
      dataSource,
      columns,
      groupColumns,
      activeKey,

      chartBg,
      dotBg,
      checkedArr,

      main_title_color,
      main_title_font,
      main_title_size,
      main_title,

      x_title,
      x_title_font,
      x_title_size,
      x_text_size,
      x_text_font,
      x_title_color,
      x_text_color,

      y_title,
      y_title_font,
      y_title_size,
      y_text_size,
      y_text_font,
      y_title_color,
      y_text_color,
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={false}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack,
              }}
            /> */}
            <div
              id="transcriptome-expression"
              style={{
                position: "relative",
                height: "calc(100% - 88px)",
                marginTop: 10,
              }}
            ></div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <CustomColorComponent
                    colorBg={chartBg}
                    labelName="图表颜色"
                    colorClass="upSet-chart-color"
                    customColorStyle={{
                      marginTop: 5,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 16,
                      background: "#fff",
                    }}
                  />
                  <CustomColorComponent
                    colorBg={dotBg}
                    labelName="点的颜色"
                    colorClass="upSet-dot-color"
                    customColorStyle={{
                      marginTop: 5,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 16,
                      background: "#fff",
                    }}
                  />
                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={checkedArr}
                    checkboxChartChange={this.checkboxChartChange}
                    checkedContainer={{ marginTop: 8, marginLeft: 5 }}
                    checkedStyle={{ marginLeft: 34 }}
                    checkboxStyle={{ marginBottom: 8, marginRight: 5 }}
                    labelNameStyle={{ marginRight: 10 }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">文本样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 15,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />{" "}
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "subtitleSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 20,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 20,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={main_title_color}
                    labelName="颜色"
                    colorClass="chartSet-main-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 15,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="XSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={x_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "XSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_title_color}
                    labelName="颜色"
                    colorClass="chartSet-x-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
                      this.selectChange(value, font, "XSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_text_color}
                    labelName="颜色"
                    colorClass="chartSet-xset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="YSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={y_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "y_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "YSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_title_color}
                    labelName="颜色"
                    colorClass="chartSet-y-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "YSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_text_color}
                    labelName="颜色"
                    colorClass="chartSet-yset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
