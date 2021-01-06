import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  parseNewickBox,
  parseNewick,
  symbolIcon,
  storageFn,
  storageDel,
  downloadImg,
  colorPrefix,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";

import {
  NodeSizeInput,
  SliderComponent,
  TooltipComponent,
  ThemeSetComponent,
  ChartWidthComponent,
  CloudTitleComponent,
  FileUploadComponent,
  ChartColorsComponent,
  CustomColorComponent,
  DownloadMenuComponent,
  DecimalDigitsComponent,
  ThemeSetRotateComponent,
  MultiCheckedIconComponent
} from "./../common/plotCommon/PlotComponent";
import {
  valueArr,
  Transparency,
  RadioWordwrap,
  InputAddonComponent,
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
import { history } from "../../App";
const { Panel } = Collapse;
let timer = null;
let timerInput = null;
const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件"
  },
  {
    type: "svg",
    txt: "下载 SVG 文件"
  }
];

const radioArr = [
  {
    name: "显示",
    value: true
  },
  {
    name: "隐藏",
    value: false
  }
];

const reNumber = /^[0-9]+$/;
const re = /^([0-9]{0,1}|10)$/;
export default class IntCirEvoTree extends Component {
  state = {
    tab: 0,
    error: "",
    textarea: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    plotData: "",

    treeWidth: 800,
    branchWidth: 1,
    topShapeArr: [
      {
        title: "圆形",
        checked: true,
        symbol: "circle",
        icon: "icon-g_circle",
        iconActive: "icon-circle"
      },
      {
        title: "正方形",
        checked: false,
        symbol: "square",
        icon: "icon-g_rect",
        iconActive: "icon-rect"
      },
      {
        title: "三角形",
        checked: false,
        symbol: "triangle",
        icon: "icon-g_equilateral",
        iconActive: "icon-equilateral"
      },
      {
        title: "十字形",
        checked: false,
        symbol: "cross",
        icon: "icon-g_cross",
        iconActive: "icon-cross"
      },
      {
        title: "星形",
        checked: false,
        symbol: "star",
        icon: "icon-g_star",
        iconActive: "icon-star"
      },
      {
        title: "菱形",
        checked: false,
        symbol: "diamond",
        icon: "icon-g_diamond",
        iconActive: "icon-diamond"
      },
      {
        title: "Y形",
        checked: false,
        symbol: "wye",
        icon: "icon-g_Y",
        iconActive: "icon-Y"
      }
    ],
    branchLength: true,
    topColor: "#FF5C77",
    branchColor: "#53A9FF",

    l_text_size: "10",
    l_text_font: "Arial",
    l_text_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("evoTree")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("evoTree"))
        },
        () => {
          this.draw();
        }
      );
    } else {
      this.sampleFn("default");
    }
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
          this.cloudFileFn(this.props.args.path, "data");
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerInput);
    sessionStorage.removeItem("evoTree");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.cirtree_sample)
      // handleFetchGet(api.sankey_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          let parseObj = parseNewickBox(data.plot_data[0]);
          if (type === "default") {
            obj = {
              plot_file_path: data.path,
              textarea: data.show_data[0],
              plotData: parseObj.data
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.path;
          this.setState(obj, () => {
            if (type === "default") {
              if (!data.plot_data || !data.plot_data.length || parseObj.error) {
                message.warning("暂无数据！");
                return;
              }
              this.draw();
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
    handleFetchPostJson(api.box_file, {
      path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          stateObj = {
            uploadState: true,
            isFontweight: true,
            plot_file_path: path,
            error: "文件上传成功！",
            textarea: data.show_data[0]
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
    handleFetchPostJson(api.cirtree_preview, {
      // handleFetchPostJson(api.sankey_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let parseObj = parseNewickBox(data.plot_data[0]);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.param_data,
              plotData: parseObj.data,
              plot_file_path: data.data_file.path,
              textarea: data.data_file.show_data[0]
            },
            () => {
              if (!data.plot_data || !data.plot_data.length || parseObj.error) {
                message.warning("暂无数据！");
                return;
              }
              this.draw();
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

  // resizeFn = () => {
  //   const { plotData } = this.state;
  //   if (!plotData.nodes.length) return;
  //   this.setState({
  //     update: true,
  //     width: this.container.clientWidth,
  //     height: this.container.clientHeight
  //   });
  //   clearTimeout(timerResize);
  //   timerResize = setTimeout(() => {
  //     clearTimeout(timerResize);
  //     if (this.state.update) {
  //       this.draw();
  //     }
  //     this.setState({
  //       update: false
  //     });
  //   }, 1000);
  // };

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
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            textarea: data.show_data[0],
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
    let obj = {};
    if (type === "input") {
      if (value.length && !re.test(value)) return;
      obj[name] = value;
    } else if (type === "label") {
      obj = {
        [name === "size" ? "l_text_size" : "l_text_font"]: value
      };
    } else {
      obj[name] = value;
    }
    this.setState(obj, () => {
      // this.draw();
      this.updateFn();
    });
  };

  // 移动模式
  multiChange = (checked, index) => {
    let { topShapeArr } = this.state;
    topShapeArr.forEach((item, i) => {
      topShapeArr[i].checked = false;
    });
    topShapeArr[index].checked = !checked;
    this.setState(
      {
        topShapeArr
      },
      () => {
        // this.draw();
        this.updateFn();
      }
    );
  };

  formatter = value => {
    let { treeWidth } = this.state;
    let val = value.toString();
    if (reNumber.test(val) || !val) {
      return val;
    } else {
      return treeWidth;
    }
  };

  inputChange = value => {
    if (!reNumber.test(value)) return;
    this.setState(
      {
        treeWidth: value
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(this.updateFn, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chart-set-branch-color",
          "chartSet",
          "branchColor"
        );
        this.bindColpickMethods("#chart-set-top-color", "chartSet", "topColor");
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#label-set-text-color",
          "labelSet",
          "l_text_color"
        );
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
            // this.draw();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图
  draw = () => {
    const {
      plotData,

      topColor,
      treeWidth,
      topShapeArr,
      branchColor,
      branchWidth,
      branchLength,

      l_text_size,
      l_text_font,
      l_text_color
    } = this.state;

    let index = topShapeArr.findIndex((item, i) => item.checked === true);
    d3.select("#tree-of-life svg").remove();
    let outerRadius = treeWidth / 2;
    this.innerRadius = outerRadius - 200;
    // this.innerRadius = outerRadius - 170;
    // let legendArr = ["Curriculum", "Community", "Facilities"];
    // let color = d3
    //   .scaleOrdinal()
    //   .domain(legendArr)
    //   .range(d3.schemeAccent);

    let cluster = d3
      .cluster()
      .size([360, this.innerRadius])
      .separation((a, b) => 1);

    function setColor(d) {
      // var name = d.data.name;
      d.color = topColor;
      // d.color =
      //   color.domain().indexOf(name) >= 0
      //     ? color(name)
      //     : d.parent
      //     ? d.parent.color
      //     : null;
      if (d.children) d.children.forEach(setColor);
    }

    function setRadius(d, y0, k) {
      d.radius = (y0 += d.data.length) * k;
      if (d.children) d.children.forEach(d => setRadius(d, y0, k));
    }

    function maxLength(d) {
      return d.data.length + (d.children ? d3.max(d.children, maxLength) : 0);
    }

    const root = d3
      .hierarchy(plotData, d => d.branchset)
      .sum(d => (d.branchset ? 0 : 1))
      .sort(
        (a, b) =>
          a.value - b.value || d3.ascending(a.data.length, b.data.length)
      );

    cluster(root);
    setRadius(root, (root.data.length = 0), this.innerRadius / maxLength(root));
    setColor(root);

    const svg = d3
      // .create("svg")
      .select("#tree-of-life")
      .append("svg")
      .attr("viewBox", [
        -outerRadius - 15,
        -outerRadius - 15,
        treeWidth,
        treeWidth
      ])
      .attr("font-family", "sans-serif");

    // .attr("font-size", 10);

    // let legend = svg => {
    //   const g = svg
    //     .selectAll("g")
    //     .data(color.domain())
    //     .join("g")
    //     .attr(
    //       "transform",
    //       (d, i) => `translate(${-outerRadius},${-outerRadius + i * 20})`
    //     );

    //   g.append("rect")
    //     .attr("width", 18)
    //     .attr("height", 18)
    //     .attr("fill", color);

    //   g.append("text")
    //     .attr("x", 24)
    //     .attr("y", 9)
    //     .attr("dy", "0.35em")
    //     .text(d => d);
    // };

    // svg.append("g").call(legend);

    svg
      .append("g")
      .selectAll(".symbol")
      // .selectAll("circle")
      .data(root.leaves())
      // .join("circle")
      .join("path")
      .attr(
        "d",
        d3
          .symbol()
          .type(symbolIcon[topShapeArr[index].symbol])
          .size(20)
      )
      .attr(
        "transform",
        d => `
        rotate(${(d.x * 180) / Math.PI - 90})
        translate(${d.y},0)
      `
      )
      .attr(
        "transform",
        d =>
          `rotate(${d.x - 90}) translate(${this.innerRadius + 1},0)${
            d.x < 180 ? "" : " rotate(180)"
          }`
      )
      .attr("fill", topColor);
    // .attr("fill", "rgba(160, 212, 190, 1)");
    // .attr("r", 2.1);

    this.linkExtension = svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke", "#000")
      .attr("stroke-opacity", 0.25)
      .selectAll("path")
      .data(root.links().filter(d => !d.target.children))
      .join("path")
      .attr("stroke-width", branchWidth)
      .each(function(d) {
        d.target.linkExtensionNode = this;
      })
      .attr("d", this.linkExtensionConstant);

    this.link = svg
      .append("g")
      .attr("fill", "none")
      // .attr("stroke", "#000")
      .selectAll("path")
      .data(root.links())
      .join("path")
      .attr("stroke-width", branchWidth)
      .each(function(d) {
        d.target.linkNode = this;
      })
      .attr("d", this.linkConstant)
      // .attr("stroke", d => d.target.color);
      .attr("stroke", branchColor);

    svg
      .append("g")
      .attr("class", "tree-text")
      .selectAll("text")
      .data(root.leaves())
      .join("text")
      // .attr("font-size", 12)
      .attr("dy", ".31em")
      .attr(
        "transform",
        d =>
          `rotate(${d.x - 90}) translate(${this.innerRadius + 12},0)${
            d.x < 180 ? "" : " rotate(180)"
          }`
      )
      .attr("text-anchor", d => (d.x < 180 ? "start" : "end"))
      .text(d => d.data.name)
      .attr("font-family", l_text_font)
      .attr("font-size", l_text_size)
      .attr("fill", l_text_color)
      .on("mouseover", this.mouseovered(true))
      .on("mouseout", this.mouseovered(false));

    var textWidth = 0;
    d3.selectAll(".tree-text text")._groups[0].forEach((item, index) => {
      var eleObj = d3
        .select(item)
        .node()
        .getBBox();
      textWidth =
        eleObj.width > eleObj.height
          ? eleObj.width > textWidth
            ? eleObj.width
            : textWidth
          : eleObj.height > textWidth
          ? eleObj.height
          : textWidth;
    });
    let svgW = treeWidth + textWidth;
    svg
      .attr("width", svgW)
      .attr("height", svgW)
      .style("position", "absolute");
    this.update(branchLength);

    let parentsEl = document.querySelector("#tree-of-life");
    if (parentsEl.clientWidth > svgW && parentsEl.clientWidth > svgW) {
      svg
        .style("left", "50%")
        .style("top", "50%")
        .style("transform", "translate(-50%, -50%)");
    } else if (parentsEl.clientWidth > svgW) {
      svg.style("left", "50%").style("transform", "translate(-50%, 0)");
    } else if (parentsEl.clientWidth > svgW) {
      svg.style("top", "50%").style("transform", "translate(0, -50%)");
    }
  };
  update = checked => {
    const t = d3.transition().duration(750);
    this.linkExtension
      .transition(t)
      .attr(
        "d",
        checked ? this.linkExtensionVariable : this.linkExtensionConstant
      );
    this.link
      .transition(t)
      .attr("d", checked ? this.linkVariable : this.linkConstant);
  };

  linkExtensionConstant = d => {
    return this.linkStep(d.target.x, d.target.y, d.target.x, this.innerRadius);
  };

  linkExtensionVariable = d => {
    return this.linkStep(
      d.target.x,
      d.target.radius,
      d.target.x,
      this.innerRadius
    );
  };

  linkConstant = d => {
    return this.linkStep(d.source.x, d.source.y, d.target.x, d.target.y);
  };

  linkVariable = d => {
    return this.linkStep(
      d.source.x,
      d.source.radius,
      d.target.x,
      d.target.radius
    );
  };

  linkStep = (startAngle, startRadius, endAngle, endRadius) => {
    const c0 = Math.cos((startAngle = ((startAngle - 90) / 180) * Math.PI));
    const s0 = Math.sin(startAngle);
    const c1 = Math.cos((endAngle = ((endAngle - 90) / 180) * Math.PI));
    const s1 = Math.sin(endAngle);
    return (
      "M" +
      startRadius * c0 +
      "," +
      startRadius * s0 +
      (endAngle === startAngle
        ? ""
        : "A" +
          startRadius +
          "," +
          startRadius +
          " 0 0 " +
          (endAngle > startAngle ? 1 : 0) +
          " " +
          startRadius * c1 +
          "," +
          startRadius * s1) +
      "L" +
      endRadius * c1 +
      "," +
      endRadius * s1
    );
  };
  mouseovered = active => {
    return function(d) {
      d3.select(this).classed("label--active", active);
      d3.select(d.linkExtensionNode)
        .classed("link-extension--active", active)
        .raise();
      do
        d3.select(d.linkNode)
          .classed("link--active", active)
          .raise();
      while ((d = d.parent));
    };
  };

  // 下载
  downloadButton = type => {
    let svg = document.querySelector("#tree-of-life svg");
    downloadImg(
      svg,
      "交互环形进化树",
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
      textarea,
      plotData,
      submitTxt,
      cloudFile,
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

    handleFetchPostJson(api.cirtree, {
      // handleFetchPostJson(api.sankey, {
      plot_name: "CirclePhyTree",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          let parseObj = parseNewickBox(data.plot_data[0]);
          this.setState(
            {
              tab: 1,
              plotData: parseObj.data,
              project_id: data.project_id
            },
            () => {
              if (!data.plot_data || !data.plot_data.length || parseObj.error) {
                message.warning("文件数据有问题！");
              } else {
                this.draw();
              }
            }
          );
          this.callbackFn({
            project_id: data.project_id,
            state: parseObj.error ? "failed" : "successed"
          });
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
              sessionStorage.setItem("evoTree", JSON.stringify(this.state));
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

  // 改变状态
  callbackFn = params => {
    handleFetchPostJson(api.callback, params)
      .then(() => {})
      .catch(err => {});
  };

  // 更新
  updateFn = () => {
    const { project_id, plotData } = this.state;
    if (!project_id || !Object.keys(plotData).length) return;
    handleFetchPut(api.cirtree, {
      // handleFetchPut(api.sankey, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem("evoTree", JSON.stringify(this.state));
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
      textarea,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      topColor,
      treeWidth,
      branchWidth,
      topShapeArr,
      branchLength,
      branchColor,

      l_text_size,
      l_text_font,
      l_text_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="交互环形进化树"
              resultTitle="查看结果"
              helpTitle="查看帮助"
              helpBool={true}
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  top: 10,
                  right: 15
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="tree-of-life"
                className="tree-of-life"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 40px)",
                  overflow: "auto"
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
              file_type="txt"
              tableHide={true}
              textarea={textarea}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
              acceptTypeArr={[".tre", ".nwk"]}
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
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <CustomColorComponent
                    colorBg={branchColor}
                    labelName="分支颜色"
                    colorClass="chart-set-branch-color"
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    customColorStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />
                  <NodeSizeInput
                    endMax={10}
                    sliderMax={10}
                    iconType="symbol"
                    labelName="分支宽度"
                    iconLeft="icon-thick_branches"
                    iconRight="icon-branch_fine"
                    sliderValue={Number(branchWidth)}
                    sliderChange={value =>
                      this.selectChange(value, "branchWidth", "slider")
                    }
                    inputValue={branchWidth.toString()}
                    inputChange={e =>
                      this.selectChange(e.target.value, "branchWidth", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                  />

                  <RadioWordwrap
                    labelName="分支长度"
                    value={branchLength}
                    radioArr={radioArr}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    radioStyle={{
                      marginTop: 25,
                      marginLeft: 25,
                      marginBottom: 15
                    }}
                    radioChange={value =>
                      this.selectChange(value, "branchLength")
                    }
                  />

                  <CustomColorComponent
                    colorBg={topColor}
                    labelName="顶点颜色"
                    colorClass="chart-set-top-color"
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    customColorStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    customTemplatStyle={{
                      width: 230
                    }}
                  />

                  <MultiCheckedIconComponent
                    labelName="顶点形状"
                    iconArr={topShapeArr}
                    multiChange={this.multiChange}
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20,
                      paddingLeft: 25,
                      alignItems: "inherit"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      whiteSpace: "nowrap"
                    }}
                    multiCheckedIconWrap={{
                      width: 230
                    }}
                    iconContainerStyle={{
                      marginBottom: 10
                    }}
                  />

                  <ChartWidthComponent
                    min={0}
                    step={1}
                    placeholder="最小值为450"
                    formatter={this.formatter}
                    inputValue={Number(treeWidth)}
                    inputChange={this.inputChange}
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
                    rotateHide={true}
                    // labelName="数值样式"
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    colorClass="label-set-text-color"
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "label", "text")
                    }
                    themeBox={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "none"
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
