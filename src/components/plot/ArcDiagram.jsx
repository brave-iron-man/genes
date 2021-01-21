import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  SliderComponent,
  TooltipComponent,
  discreteColorsArr,
  LineStyleComponent,
  CloudTitleComponent,
  FileUploadComponent,
  CustomColorComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerInput = null;
let timerResize = null;
let timerTransition = null;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

const sortArr = [
  {
    value: "name",
    name: "按名称"
  },
  {
    value: "degree",
    name: "按连接数"
  }
];

const lineWidthArr = [
  {
    name: "自定义",
    value: "custom"
  },
  {
    name: "默认",
    value: "default"
  }
];

const selectObj = {
  name: (a, b) => d3.ascending(a.id, b.id),
  group: (a, b) => a.group - b.group || d3.ascending(a.id, b.id),
  degree: (a, b) =>
    d3.sum(b.sourceLinks, l => l.value) +
      d3.sum(b.targetLinks, l => l.value) -
      d3.sum(a.sourceLinks, l => l.value) -
      d3.sum(a.targetLinks, l => l.value) || d3.ascending(a.id, b.id)
};

const margin = { top: 20, right: 20, bottom: 20, left: 20 };

export default class ArcDiagram extends Component {
  state = {
    tab: 0,
    width: 0,
    height: 0,
    error: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    columns: [],
    plotData: {
      links: [],
      nodes: []
    },
    dataSource: [],

    nodeSize: 3,
    sort: "name",
    lineShape: "0",
    lineWidthValue: 1,

    multicolor: "AAAS",
    chartColors: "#73baf5",
    lineWidthBool: "custom",
    chartTypeArr: [
      {
        checked: true,
        title: "水平方向",
        icon: "icon-g_arc_evel",
        iconActive: "icon-arc_evel"
      },
      {
        checked: false,
        title: "垂直方向",
        icon: "icon-g_vertical",
        iconActive: "icon-arc_vertical"
      }
    ],
    chartColorArr: [
      {
        title: "多色",
        checked: true,
        icon: "icon-g_arc_Multicolor",
        iconActive: "icon-arc_Multicolor"
      },
      {
        title: "单色",
        checked: false,
        icon: "icon-g_arc_monochrome",
        iconActive: "icon-arc_monochrome"
      }
    ],

    l_title_size: "12",
    l_title_font: "Arial"
  };

  componentDidMount() {
    this.container = document.getElementById("pc-img-box-diagram");
    this.setState({
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("arcDiagram")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("arcDiagram"))
        },
        () => {
          this.drawFn();
        }
      );
    } else {
      this.sampleFn("default");
    }
    $(window).bind("resize", this.resizeFn);
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerInput);
    clearTimeout(timerResize);
    clearTimeout(timerTransition);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("arcDiagram");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=ArcDiagram")
      // handleFetchGet(api.arc_sample )
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              plotData: data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.drawFn();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      // handleFetchPostJson(api.arc_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plotData: data.plot_data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.drawFn();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  resizeFn = () => {
    const { plotData } = this.state;
    if (!plotData.nodes.length) return;
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        this.drawFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    let sortValue;
    let obj = {};
    if (name === "family" || name === "size") {
      obj[name === "family" ? "l_title_font" : "l_title_size"] = value;
    } else {
      obj[name] = value;
    }
    if (name === "sort") {
      sortValue = this.state.sort;
    }
    this.setState(obj, () => {
      this.updateFn(sortValue);
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { iconArr, chartTypeArr, chartColorArr } = this.state;
    if (type === "chartType") {
      chartTypeArr.forEach((item, i) => {
        chartTypeArr[i].checked = false;
      });
      chartTypeArr[index].checked = true;
    } else if (type === "chartColor") {
      chartColorArr.forEach((item, i) => {
        chartColorArr[i].checked = false;
      });
      chartColorArr[index].checked = true;
    } else {
      chartStyleArr[index].checked = value;
    }

    this.setState(
      {
        iconArr,
        chartTypeArr,
        chartColorArr
      },
      () => {
        // this.drawFn();
        this.updateFn();
      }
    );
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    this.setState(
      {
        [name]: value / 10
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chart-set-color", "chartSet", "chartColors");
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            // this.drawFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 垂直path
  arc = d => {
    const y1 = d.source.y;
    const y2 = d.target.y;
    const r = Math.abs(y2 - y1) / 2;
    return `M${this.textObj.width + margin.left},${y1}A${r},${r} 0,0,${
      y1 < y2 ? 1 : 0
    } ${this.textObj.width + margin.left},${y2}`;
  };

  // 水平path
  arc_x = d => {
    const x1 = d.source.x;
    const x2 = d.target.x;
    const r = Math.abs(x2 - x1) / 2;
    return `M${x1},${margin.bottom} A${r},${r} 0,0,${x1 < x2 ? 1 : 0} ${x2},${
      margin.bottom
    }`;
  };

  // 绘图
  drawFn = () => {
    const {
      sort,
      plotData,
      nodeSize,
      lineShape,
      multicolor,
      chartColors,
      chartTypeArr,
      chartColorArr,
      lineWidthBool,
      lineWidthValue,

      l_title_size,
      l_title_font
    } = this.state;

    this.step = 14;
    let nodes = [];
    let links = [];
    let width = this.state.width;
    let height = this.state.height;
    let data = JSON.parse(JSON.stringify(plotData));

    // let textCircleSpace = 0;
    d3.select("#pc-img-box-diagram svg").remove();

    nodes = data.nodes.map(({ id, group }) => ({
      id,
      sourceLinks: [],
      targetLinks: []
      // group
    }));

    const nodeById = new Map(nodes.map(d => [d.id, d]));

    links = data.links.map(({ source, target, value }) => ({
      source: nodeById.get(source),
      target: nodeById.get(target),
      value
    }));

    for (const link of links) {
      const { source, target, value } = link;
      source.sourceLinks.push(link);
      target.targetLinks.push(link);
    }

    this.graph = {
      nodes,
      links
    };

    this.color = d3.scaleOrdinal(
      this.graph.nodes.sort(selectObj[sort]).map(d => d.id),
      // this.graph.nodes.sort(selectObj[sort]).map(d => d.group),
      discreteColorsCollection[multicolor]
      // d3.schemeCategory10
    );

    // this.graph.nodes.forEach((item, index) => {
    //   textCircleSpace =
    //     textCircleSpace >= item.group * 2 ? textCircleSpace : item.group * 2;
    // });

    this.svg = d3.select("#pc-img-box-diagram").append("svg");
    this.label = this.svg
      .append("g")
      .attr("class", "diagram-text")
      .attr("font-family", l_title_font)
      .attr("font-size", l_title_size + "px")
      .attr("text-anchor", "end")
      .selectAll("g")
      .data(this.graph.nodes)
      .join("g")
      .call(g =>
        g
          .append("text")
          // .attr("x", d => -(2 * d.group))
          .attr("x", -(nodeSize * 2 - (nodeSize * 2) / 4))
          // .attr("x", -(textCircleSpace - textCircleSpace / 4))
          .attr("dy", "0.35em")
          .attr("fill", "#000")
          // .attr("fill", d => d3.lab(this.color(d.group)).darker(2))
          .text(d => d.id)
          .attr("transform", `rotate(${chartTypeArr[0].checked ? -90 : 0})`)
      )
      .call(
        g =>
          g
            .append("circle")
            .attr("r", nodeSize)
            // .attr("r", d => d.group)
            .attr("fill", d =>
              chartColorArr[0].checked ? this.color(d.id) : chartColors
            )
        // .attr("fill", d => this.color(d.group))
      );

    this.textObj = d3
      .select(".diagram-text")
      .node()
      .getBBox();

    d3.selectAll(".diagram-text g")._groups[0].forEach((item, index) => {
      if (chartTypeArr[1].checked) {
        this.step =
          this.step >=
          d3
            .select(item)
            .node()
            .getBBox().height
            ? this.step
            : d3
                .select(item)
                .node()
                .getBBox().height + 2;
      } else {
        this.step =
          this.step >=
          d3
            .select(item)
            .node()
            .getBBox().width
            ? this.step
            : d3
                .select(item)
                .node()
                .getBBox().width + 2;
      }
    });

    if (chartTypeArr[1].checked) {
      height = (data.nodes.length - 1) * this.step + margin.top + margin.bottom;
      this.y = d3.scalePoint(
        this.graph.nodes.sort(selectObj[sort]).map(d => d.id),
        [margin.top, height - margin.bottom]
      );

      d3.selectAll(".diagram-text g").attr(
        "transform",
        d =>
          `translate(${this.textObj.width + margin.left},${(d.y = this.y(
            d.id
          ))})`
      );
    } else {
      width = this.step * this.graph.nodes.length + margin.left + margin.right;
      this.x = d3.scalePoint(
        this.graph.nodes.sort(selectObj[sort]).map(d => d.id),
        [margin.left, width - margin.left - margin.right]
      );

      d3.selectAll(".diagram-text g").attr(
        "transform",
        d => `translate(${(d.x = this.x(d.id))}, ${margin.top})`
      );
    }

    this.path = this.svg
      .insert("g", "*")
      .attr("class", "diagram-path")
      .attr("fill", "none")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", lineShape)
      .selectAll("path")
      .data(this.graph.links)
      .join("path")
      .attr("stroke-width", d =>
        lineWidthBool === "custom" ? lineWidthValue : d.value
      )
      // .attr("stroke-width", d => d.value)
      .attr("stroke", d =>
        chartColorArr[0].checked ? this.color(d.source.id) : chartColors
      )
      // .attr("stroke", d =>
      //   d.source.group === d.target.group ? this.color(d.source.group) : "#aaa"
      // )
      .attr("d", chartTypeArr[1].checked ? this.arc : this.arc_x);

    this.pathObj = d3
      .select(".diagram-path")
      .node()
      .getBBox();

    if (chartTypeArr[0].checked) {
      d3.selectAll(".diagram-text g").attr(
        "transform",
        d =>
          `translate(${(d.x = this.x(d.id))}, ${margin.top +
            this.pathObj.height +
            margin.bottom})`
      );

      d3.select(".diagram-path").attr(
        "transform",
        d => `translate(0, ${margin.top + this.pathObj.height})`
      );
    }

    this.overlay = this.svg
      .append("g")
      .attr("class", "diagram-rect")
      .attr("fill", "none")
      .attr("pointer-events", "all")
      .attr(
        "transform",
        `translate(0, ${chartTypeArr[1].checked ? 0 : margin.top})`
        // `translate(${margin.left}, ${chartTypeArr[1].checked ? 0 : margin.top})`
      )
      .selectAll("rect")
      .data(this.graph.nodes)
      .join("rect")
      .on("mouseover", d => {
        this.svg.classed("hover", true);
        this.label.classed("primary", n => n === d);
        this.label.classed(
          "secondary",
          n =>
            n.sourceLinks.some(l => l.target === d) ||
            n.targetLinks.some(l => l.source === d)
        );
        this.path
          .classed("primary", l => l.source === d || l.target === d)
          .filter(".primary")
          .raise();
      })
      .on("mouseout", d => {
        this.svg.classed("hover", false);
        this.label.classed("primary", false);
        this.label.classed("secondary", false);
        this.path.classed("primary", false).order();
      });

    // console.log(this.textObj.height);
    // console.log(this.pathObj.height);
    if (chartTypeArr[1].checked) {
      this.overlay
        .attr("width", this.textObj.width + this.pathObj.width)
        .attr("height", this.step)
        .attr("y", d => this.y(d.id) - this.step / 2);

      this.svg
        .style("position", "absolute")
        .attr("height", height)
        .attr(
          "width",
          margin.left + margin.right + this.textObj.width + this.pathObj.width
        );

      if (
        this.state.width >
          margin.left +
            margin.right +
            this.textObj.width +
            this.pathObj.width &&
        this.state.height > height
      ) {
        this.svg
          .style("left", "50%")
          .style("top", "50%")
          .style("transform", "translate(-50%, -50%)");
      } else {
        if (
          this.state.width >
          margin.left + margin.right + this.textObj.width + this.pathObj.width
        ) {
          this.svg.style("left", "50%").style("transform", "translateX(-50%)");
        }
        if (this.state.height > height) {
          this.svg.style("top", "50%").style("transform", "translateY(-50%)");
        }
      }
    } else {
      this.overlay
        .attr(
          "height",
          this.textObj.height + this.pathObj.height + margin.left + margin.right
        )
        .attr("width", this.step)
        .attr("x", d => this.x(d.id) - this.step / 2);

      this.svg
        .style("position", "absolute")
        .attr("width", width)
        .attr(
          "height",
          margin.top + margin.bottom + this.textObj.height + this.pathObj.height
        );

      if (
        this.state.width > width &&
        this.state.height >
          margin.top + margin.bottom + this.textObj.height + this.pathObj.height
      ) {
        this.svg
          .style("left", "50%")
          .style("top", "50%")
          .style("transform", "translate(-50%, -50%)");
      } else {
        if (this.state.width > width) {
          this.svg.style("left", "50%").style("transform", "translateX(-50%)");
        }
        if (
          this.state.height >
          margin.top + margin.bottom + this.textObj.height + this.pathObj.height
        ) {
          this.svg.style("top", "50%").style("transform", "translateY(-50%)");
        }
      }
    }
  };

  updateY = value => {
    this.y.domain(this.graph.nodes.sort(selectObj[value]).map(d => d.id));
    const t = this.svg.transition().duration(750);
    this.label
      .transition(t)
      .delay((d, i) => i * 20)
      .attrTween("transform", d => {
        const i = d3.interpolateNumber(d.y, this.y(d.id));
        return t =>
          `translate(${this.textObj.width + margin.left},${(d.y = i(t))})`;
      });

    this.path
      .transition(t)
      .duration(750 + this.graph.nodes.length * 20)
      .attrTween("d", d => () => this.arc(d));

    this.overlay
      .transition(t)
      .delay((d, i) => i * 20)
      .attr("y", d => this.y(d.id) - this.step / 2);

    clearTimeout(timerTransition);
    timerTransition = setTimeout(() => {
      this.drawFn();
    }, this.graph.nodes.length * 25);
  };

  updateX = value => {
    this.x.domain(this.graph.nodes.sort(selectObj[value]).map(d => d.id));

    const t = this.svg.transition().duration(750);

    this.label
      .transition(t)
      .delay((d, i) => i * 20)
      .attrTween("transform", d => {
        const i = d3.interpolateNumber(this.x(d.id), d.x);
        return t =>
          `translate(${(d.x = i(t))}, ${margin.top +
            this.pathObj.height +
            margin.bottom})`;
      });

    this.path
      .transition(t)
      .duration(750 + this.graph.nodes.length * 20)
      .attrTween("d", d => () => this.arc_x(d));

    this.overlay
      .transition(t)
      .delay((d, i) => i * 20)
      .attr("x", d => this.x(d.id) - this.step / 2);

    clearTimeout(timerTransition);
    timerTransition = setTimeout(() => {
      this.drawFn();
    }, this.graph.nodes.length * 25);
  };

  // 下载
  downloadButton = type => {
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "交互弧线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      width,
      height,
      columns,
      plotData,
      cloudFile,
      submitTxt,
      dataSource,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      // handleFetchPostJson(api.arc, {
      plot_name: "ArcDiagram",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              plotData: data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.drawFn();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("arcDiagram", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = value => {
    const { sort, project_id, chartTypeArr, plotData } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (value) {
            if (chartTypeArr[0].checked) {
              this.updateX(value);
              this.updateX(sort);
            } else {
              this.updateY(sort);
            }
          } else {
            if (!plotData.nodes.length) return;
            this.drawFn();
          }
          history.replace(location.pathname);
          sessionStorage.setItem("arcDiagram", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      columns,
      dataSource,

      sort,
      nodeSize,
      lineShape,
      multicolor,
      chartColors,
      chartTypeArr,
      chartColorArr,
      lineWidthBool,
      lineWidthValue,

      l_title_size,
      l_title_font
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="交互弧线图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "fixed",
                  top: 175,
                  right: 515,
                  zIndex: 1
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
            />
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <MultiCheckedIconComponent
                    labelName="图表颜色"
                    iconArr={chartColorArr}
                    multiChange={(value, index) =>
                      this.multiChange(value, index, "chartColor")
                    }
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20
                    }}
                  />

                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={multicolor}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "multicolor", "chartSet")
                    }
                    labelNameStyle={{
                      display: "none"
                    }}
                    chartColorsBox={{
                      paddingLeft: 116,
                      display: chartColorArr[0].checked ? "flex" : "none"
                    }}
                  />
                  <CustomColorComponent
                    colorBg={chartColors}
                    colorClass="chart-set-color"
                    labelNameStyle={{
                      display: "none"
                    }}
                    customColorStyle={{
                      paddingLeft: 116,
                      display: chartColorArr[0].checked ? "none" : "flex"
                    }}
                  />

                  <MultiCheckedIconComponent
                    labelName="图表类型"
                    iconArr={chartTypeArr}
                    multiChange={(value, index) =>
                      this.multiChange(value, index, "chartType")
                    }
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20
                    }}
                  />

                  <RadioWordwrap
                    value={sort}
                    radioArr={sortArr}
                    labelName="排序方式"
                    radioChange={value => this.selectChange(value, "sort")}
                    labelNameStyle={{
                      marginLeft: 30,
                      marginRight: 30
                    }}
                  />
                  <SliderComponent
                    labelName="节点大小"
                    lastIcon="icon-big1"
                    sliderValue={nodeSize * 10}
                    firstIcon="icon-small1"
                    sliderChange={value =>
                      this.sliderChange(value, "nodeSize", "chartSet")
                    }
                    sliderBox={{
                      marginTop: 15
                    }}
                  />
                  <RadioWordwrap
                    labelName="线条粗细"
                    value={lineWidthBool}
                    radioArr={lineWidthArr}
                    radioChange={value =>
                      this.selectChange(value, "lineWidthBool")
                    }
                    labelNameStyle={{
                      marginLeft: 30,
                      marginRight: 30
                    }}
                    radioStyle={{
                      marginTop: 15
                    }}
                  />
                  <SliderComponent
                    lastIcon="icon-Crude"
                    firstIcon="icon-fine"
                    sliderValue={lineWidthValue * 10}
                    disabled={lineWidthBool === "custom" ? false : true}
                    sliderChange={value =>
                      this.sliderChange(value, "lineWidthValue", "chartSet")
                    }
                    labelNameStyle={{
                      display: "none"
                    }}
                    sliderBox={{
                      marginTop: 5,
                      paddingLeft: 116
                    }}
                  />
                  <LineStyleComponent
                    value={lineShape}
                    selectChange={value =>
                      this.selectChange(value, "lineShape")
                    }
                    labelNameStyle={{
                      marginRight: 30
                    }}
                    selectStyle={{
                      width: 220
                    }}
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    colorHide={true}
                    rotateHide={true}
                    sizeValue={l_title_size}
                    familyValue={l_title_font}
                    selectChange={this.selectChange}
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
