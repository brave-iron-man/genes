import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  downloadImg,
  colorPrefix,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  SliderComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  FileUploadComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  DecimalDigitsComponent,
  ThemeSetRotateComponent,
  MultiCheckedIconComponent
} from "./../common/plotCommon/PlotComponent";
import {
  valueArr,
  Transparency,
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
import fetch from "../../fetch/fetch";
import { history } from "../../App";
import { data } from "../plot/treeData";
const { Panel } = Collapse;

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

export default class IntCirEvoTree extends Component {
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
    dataSource: [],
    plotData: {},

    treeWidth: 1000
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
          // if (type === "default") {
          //   const tableObj = columnsData(data.data);
          //   obj = {
          //     plotData: data.json,
          //     columns: tableObj.columns,
          //     dataSource: tableObj.data,
          //     plot_file_path: data.data.data_path
          //   };
          // }
          // obj.submitState = 0;
          // obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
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
    handleFetchPostJson(api.cirtree_preview, {
      // handleFetchPostJson(api.sankey_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          // const dataObj = columnsData(data.data_file);
          // this.setState(
          //   {
          //     tab: 1,
          //     submitState: 2,
          //     ...data.param_data,
          //     plotData: data.plot_data,
          //     columns: dataObj.columns,
          //     dataSource: dataObj.data,
          //     plot_file_path: data.data_file.path
          //   },
          //   () => {
          //     this.draw();
          //   }
          // );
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
    let obj = {};
    if (name === "chartColors") {
      obj[name] = value;
    } else {
      obj[name] = value / 100;
    }
    this.setState(obj, () => {
      // this.draw();
      this.updateFn();
    });
  };

  selectOtherChange = (value, subType, type, form) => {
    let obj = {};
    if (type === "theme") {
      if (subType === "family") {
        obj.main_title_font = value;
      } else {
        obj.main_title_size = value;
      }
    } else {
      if (form === "title") {
        if (subType === "family") {
          obj.l_title_font = value;
        } else {
          obj.l_title_size = value;
        }
      } else {
        if (subType === "family") {
          obj.l_text_font = value;
        } else {
          obj.l_text_size = value;
        }
      }
    }
    this.setState(obj, () => {
      // this.draw();
      this.updateFn();
    });
  };

  // checkbox类
  checkboxChartChange = (value, index) => {
    let { chartStyleArr } = this.state;
    chartStyleArr[index].checked = value;
    this.setState(
      {
        chartStyleArr
      },
      () => {
        // this.draw();
        this.updateFn();
      }
    );
  };

  // 移动模式
  multiChange = (checked, index) => {
    let { iconArr } = this.state;
    iconArr[index].checked = !checked;
    this.setState(
      {
        iconArr
      },
      () => {
        // this.draw();
        this.updateFn();
      }
    );
  };

  formatter = (value, name) => {
    let valueStr = value.toString();
    if (nodeLink.test(valueStr) || !value.length) {
      return valueStr;
    } else {
      return this.state[name === "node" ? "nodeValue" : "linkValue"];
    }
  };

  // 输入类
  inputChange = (value, type) => {
    let obj = {};
    if (type === "node") {
      if (!nodeLink.test(value)) return;
      obj.nodeValue = value;
    } else if (type === "link") {
      if (!nodeLink.test(value)) return;
      obj.linkValue = value;
    } else {
      obj.main_title = value;
    }

    clearTimeout(timerInput);
    this.setState(obj, () => {
      // this.draw();
      timerInput = setTimeout(this.updateFn, 1000);
      // this.updateFn();
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#label-set-title-color",
          "labelSet",
          "l_title_color"
        );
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
    const { treeWidth } = this.state;

    // let data = JSON.parse(JSON.stringify(plotData));
    d3.select("#tree-of-life svg").remove();
    let outerRadius = treeWidth / 2;
    this.innerRadius = outerRadius - 170;
    let legendArr = ["Curriculum", "Community", "Facilities"];
    let color = d3
      .scaleOrdinal()
      .domain(legendArr)
      .range(d3.schemeAccent);

    let cluster = d3
      .cluster()
      .size([360, this.innerRadius])
      .separation((a, b) => 1);

    function setColor(d) {
      var name = d.data.name;
      d.color = "red";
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
      .hierarchy(data, d => d.branchset)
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
        -outerRadius - 50,
        -outerRadius - 50,
        treeWidth,
        treeWidth
      ])
      .attr("font-family", "sans-serif")
      .attr("font-size", 10);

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
          .type(d3.symbolCross)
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
      .attr("fill", "rgba(160, 212, 190, 1)");
    // .attr("r", 2.1);

    this.linkExtension = svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke", "#000")
      .attr("stroke-opacity", 0.25)
      .selectAll("path")
      .data(root.links().filter(d => !d.target.children))
      .join("path")
      // .attr("stroke-width", 5)
      .each(function(d) {
        d.target.linkExtensionNode = this;
      })
      .attr("d", this.linkExtensionConstant);

    this.link = svg
      .append("g")
      .attr("fill", "none")
      .attr("stroke", "#000")
      .selectAll("path")
      .data(root.links())
      .join("path")
      // .attr("stroke-width", 5)
      .each(function(d) {
        d.target.linkNode = this;
      })
      .attr("d", this.linkConstant)
      .attr("stroke", d => d.target.color);

    svg
      .append("g")
      .attr("class", "tree-text")
      .selectAll("text")
      .data(root.leaves())
      .join("text")
      .attr("font-size", 12)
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
      .on("mouseover", this.mouseovered(true))
      .on("mouseout", this.mouseovered(false));

    var textWidth = 0;
    d3.selectAll(".tree-text text")._groups[0].forEach((item, index) => {
      textWidth =
        textWidth >
        d3
          .select(item)
          .node()
          .getBBox().width
          ? textWidth
          : d3
              .select(item)
              .node()
              .getBBox().width;
    });

    this.update(false);
    svg
      .attr("width", treeWidth + textWidth)
      .attr("height", treeWidth + textWidth);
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
      "交互桑基图",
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
      submitTxt,
      cloudFile,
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
    handleFetchPostJson(api.cirtree, {
      // handleFetchPostJson(api.sankey, {
      plot_name: "CirclePhyTree",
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
              // if (!data.plot_data.list || !data.plot_data.list.length) {
              //   message.error("暂无数据！");
              //   return;
              // }
              this.draw();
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

  // 更新
  updateFn = () => {
    const { project_id, plotData } = this.state;
    if (!project_id) return;
    handleFetchPut(api.cirtree, {
      // handleFetchPut(api.sankey, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("evoTree", JSON.stringify(this.state));
          if (plotData.nodes.length) {
            this.draw();
          }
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
      dataSource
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
              tableHide={true}
              columns={columns}
              textarea=""
              // textareaHide={true}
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
                  key="globalSet"
                  header={
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColors}
                    selectChange={value =>
                      this.selectChange(value, "chartColors", "globalSet")
                    }
                    labelNameStyle={{
                      marginRight: 30
                    }}
                  />

                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartStyleArr}
                    checkboxChartChange={this.checkboxChartChange}
                    labelNameStyle={{
                      marginRight: 6,
                      marginLeft: 30
                    }}
                    checkboxStyle={{
                      marginBottom: 20
                    }}
                    checkedContainer={{
                      marginTop: 25
                    }}
                  />

                  <SliderComponent
                    lastIconType="symbol"
                    firstIconType="symbol"
                    lastIcon="icon-opaque"
                    firstIcon="icon-transparent"
                    sliderValue={opacity * 100}
                    sliderChange={value =>
                      this.selectChange(value, "opacity", "globalSet")
                    }
                    labelNameStyle={{
                      marginRight: 43
                    }}
                  />

                  <MultiCheckedIconComponent
                    iconArr={iconArr}
                    labelName="移动模式"
                    multiChange={this.multiChange}
                    multiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20
                    }}
                  />

                  <SliderComponent
                    labelName="线条疏密"
                    lastIcon="icon-dense"
                    lastIconType="sample"
                    firstIconType="sample"
                    firstIcon="icon-sparse"
                    sliderValue={density * 100}
                    sliderChange={value =>
                      this.selectChange(value, "density", "globalSet")
                    }
                  />

                  <DecimalDigitsComponent
                    max={3}
                    min={0}
                    step={1}
                    labelName="小数位数"
                    nodeValue={Number(nodeValue)}
                    linkValue={Number(linkValue)}
                    formatter={this.formatter}
                    inputChange={this.inputChange}
                    decimalContainerStyle={{
                      marginTop: 25
                    }}
                  /> */}
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ThemeSetComponent
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="theme-set-title-color"
                    inputChange={e =>
                      this.inputChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) =>
                      this.selectOtherChange(value, type, "theme")
                    }
                  /> */}
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_title_color}
                    sizeValue={l_title_size}
                    familyValue={l_title_font}
                    colorClass="label-set-title-color"
                    selectChange={(value, type) =>
                      this.selectOtherChange(value, type, "label", "title")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="数值样式"
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    colorClass="label-set-text-color"
                    selectChange={(value, type) =>
                      this.selectOtherChange(value, type, "label", "text")
                    }
                    themeBox={{
                      marginTop: 25
                    }}
                  /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
