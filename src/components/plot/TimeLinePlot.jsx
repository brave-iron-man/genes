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
  gradienLineColors,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  heatMapColors,
  SliderComponent,
  heatMapColorsArr,
  TooltipComponent,
  ThemeSetComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  CustomColorComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent
} from "../common/plotCommon/PlotComponent";
import {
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
import fetch from "../../fetch/fetch";
import { history } from "../../App";

const { Panel } = Collapse;

let timer = null;
let resizeTimer = null;
const margin = { top: 20, right: 30, bottom: 30, left: 40 };
export const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  }
];
const colorArrIcon = [
  {
    icon: "icon-turbo",
    name: "方案一",
    value: "interpolateTurbo"
  },
  {
    icon: "icon-Greys",
    name: "方案二",
    value: "interpolateGreys"
  },
  {
    icon: "icon-Warm",
    name: "方案三",
    value: "interpolateWarm"
  },
  {
    icon: "icon-Cool",
    name: "方案四",
    value: "interpolateCool"
  },
  {
    icon: "icon-RdPu1",
    name: "方案五",
    value: "interpolateRdPu"
  },
  {
    icon: "icon-YlGnBu",
    name: "方案六",
    value: "interpolateYlGnBu"
  },
  {
    icon: "icon-YlOrRd",
    name: "方案七",
    value: "interpolateYlOrRd"
  },
  {
    icon: "icon-Rainbow",
    name: "方案八",
    value: "interpolateRainbow"
  },
  {
    icon: "icon-Sinebow",
    name: "方案九",
    value: "interpolateSinebow"
  }
];
export default class TimeLinePlot extends Component {
  state = {
    tab: 0,
    error: "",
    width: 0,
    height: 0,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    columns: [],
    plot_data: [],
    dataSource: [],

    chartColor: "interpolateTurbo",

    x_title: "",
    x_text_font: "Arial",
    x_text_size: "12",
    x_text_color: "#000000",
    x_title_font: "Arial",
    x_title_size: "12",
    x_title_color: "#000000",
    x_text_rotate: "30",

    y_title: "",
    y_text_font: "Arial",
    y_text_size: "12",
    y_text_color: "#000000",
    y_title_font: "Arial",
    y_title_size: "12",
    y_title_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pc-img-box-diagram");
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        this.draw();
      }
    );
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("gradientLine")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("gradientLine"))
        },
        () => {
          this.draw();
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
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("gradientLine");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TimeLinePlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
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
    handleFetchPostJson(api.common_result, {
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
              ...data.plot_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path
            },
            () => {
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

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (this.state.update) {
        this.draw();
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
    let obj = {};
    let { chartType } = this.state;
    if (name === "chartType") {
      chartType.forEach((item, index) => {
        chartType[index].checked = false;
      });
      chartType[value].checked = true;
      obj.chartType = chartType;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      this.updateFn();
      // this.draw();
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxisSet-text-color",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#yAxisSet-text-color",
          "yAxisSet",
          "y_text_color"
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

  dataFn = (arr, first, second) => {
    let total = arr.reduce(function(prev, curr) {
      return prev + curr;
    });
    let one = Math.floor((arr[0] / total) * 100);
    let two = 100 - one;
    return {
      one,
      two,
      [first]: arr[0],
      [second]: arr[1]
    };
  };

  draw = () => {
    const {
      width,
      height,
      plot_data,

      chartColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    if (!plot_data.length) return;
    $("#pc-img-box-diagram svg").remove();
    var data = [];

    plot_data.forEach((item, index) => {
      data.push({
        date: new Date(item.date),
        value: item.value
      });
    });
    function ke(e) {
      (this.id = e), (this.href = new URL(`#${e}`, location) + "");
    }
    var $e = 0;
    ke.prototype.toString = function() {
      return "url(" + this.href + ")";
    };
    const DOM = {
      uid: function(e) {
        return new ke("O-" + (null == e ? "" : e + "-") + ++$e);
      }
    };

    const x = d3
      .scaleUtc()
      .domain(d3.extent(data, d => d.date))
      .range([margin.left, width - margin.right]);

    const y = d3
      .scaleLinear()
      .domain(d3.extent(data, d => d.value))
      .nice()
      .range([height - margin.bottom, margin.top]);

    const color = d3.scaleSequential(y.domain(), gradienLineColors[chartColor]);

    const xAxis = g =>
      g
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(
          d3
            .axisBottom(x)
            .ticks(width / 80)
            .tickSizeOuter(0)
        )
        .call(g => g.select(".domain").remove());

    const yAxis = g =>
      g
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y))
        .call(g => g.select(".domain").remove())
        .call(g =>
          g
            .select(".tick:last-of-type text")
            .append("tspan")
            .text(data.y)
        );

    const line = d3
      .line()
      .curve(d3.curveStep)
      .defined(d => !isNaN(d.value))
      .x(d => x(d.date))
      .y(d => y(d.value));

    const svg = d3
      .select("#pc-img-box-diagram")
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    const gradient = DOM.uid();

    svg
      .append("g")
      .attr("class", "xAxis")
      .call(xAxis)
      .selectAll("text")
      .attr("font-size", x_text_size)
      .attr("font-family", x_text_font)
      .attr("fill", x_text_color)
      .attr("transform", `rotate(${x_text_rotate})`);

    if (x_text_rotate == 90) {
      d3.select(".xAxis")
        .attr("text-anchor", "inherit")
        .selectAll("text")
        .attr("y", null)
        .attr("dy", null)
        .attr("dominant-baseline", "central")
        .attr("dx", "1em");
    } else if (x_text_rotate < 90 && x_text_rotate > 0) {
      d3.select(".xAxis")
        .attr("text-anchor", "inherit")
        .selectAll("text")
        .attr("dx", "0.5em");
    } else {
      d3.select(".xAxis").attr("text-anchor", "middle");
    }

    var xAxisObj = d3
      .select(".xAxis")
      .node()
      .getBBox();

    svg
      .append("g")
      .attr("class", "yAxis")
      .call(yAxis)
      .selectAll("text")
      .attr("font-size", y_text_size)
      .attr("font-family", y_text_font)
      .attr("fill", y_text_color);

    var yAxisObj = d3
      .select(".yAxis")
      .node()
      .getBBox();

    svg
      .append("linearGradient")
      .attr("class", "linear-gradient")
      .attr("id", gradient.id)
      .attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0)
      .attr("y1", height - margin.bottom)
      .attr("x2", 0)
      .attr("y2", margin.top)
      .selectAll("stop")
      .data(d3.ticks(0, 1, 10))
      .join("stop")
      .attr("offset", d => d)
      .attr("stop-color", color.interpolator());

    svg
      .append("path")
      .attr("class", "path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", gradient)
      .attr("stroke-width", 1.5)
      .attr("stroke-linejoin", "round")
      .attr("stroke-linecap", "round")
      .attr("d", line);

    svg
      .append("g")
      .attr("class", "xAxis-title")
      .append("text")
      .text(x_title)
      .attr("font-size", x_title_size)
      .attr("font-family", x_title_font)
      .attr("fill", x_title_color)
      .attr("text-anchor", "middle");

    svg
      .append("g")
      .attr("class", "yAxis-title")
      .append("text")
      .text(y_title)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("text-anchor", "middle");

    var xAxisTitleObj = d3
      .select(".xAxis-title")
      .node()
      .getBBox();

    var yAxisTitleObj = d3
      .select(".yAxis-title")
      .node()
      .getBBox();

    var xT = 0;
    var yT = 0;
    if (yAxisObj.width > 40) {
      xT = y_title
        ? yAxisTitleObj.height + 10 + yAxisObj.width - 40
        : yAxisObj.width - 40;
      yT = y_title
        ? yAxisObj.width + 10 + yAxisTitleObj.height
        : yAxisTitleObj.height;
    } else {
      y_title ? yAxisTitleObj.height + 5 : 0;
      xT = y_title ? yAxisTitleObj.height + 10 : 0;
      yT = y_title ? yAxisTitleObj.height + 10 + 40 : 40;
    }

    d3.select(".xAxis").attr(
      "transform",
      `translate(${xT}, ${height - margin.bottom})`
    );
    d3.select(".yAxis").attr("transform", `translate(${yT}, 0)`);
    d3.select(".linear-gradient").attr("transform", `translate(${xT + 15}, 0)`);
    d3.select(".path").attr("transform", `translate(${xT + 15}, 0)`);

    d3.select(".xAxis-title").attr(
      "transform",
      `translate(${(xAxisObj.width +
        yAxisObj.width +
        yAxisTitleObj.height +
        10) /
        2}, ${xAxisObj.height + yAxisObj.height + 15})`
    );

    d3.select(".yAxis-title")
      .select("text")
      .attr(
        "transform",
        `rotate(-90) translate(${-yAxisObj.height / 2}, ${
          yAxisTitleObj.height
        })`
      );

    var pathObj = d3
      .select(".path")
      .node()
      .getBBox();

    svg
      .attr(
        "width",
        (pathObj.width > xAxisObj.width ? pathObj.width : xAxisObj.width) +
          yAxisObj.width +
          yAxisTitleObj.height +
          10 +
          15 +
          (y_title ? yAxisTitleObj.height + 5 : 0)
      )
      .attr(
        "height",
        xAxisObj.height + yAxisObj.height + xAxisTitleObj.height + 15
      );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) {
      message.warning("暂无数据！");
      return;
    }
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "TimeLinePlot",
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
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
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
      plot_name: "TimeLinePlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              ...data.plot_data,
              project_id: data.project_id
            },
            () => {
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
              sessionStorage.setItem(
                "gradientLine",
                JSON.stringify(this.state)
              );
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
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem("gradientLine", JSON.stringify(this.state));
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

      chartColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="时间序列图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "absolute",
                  top: 20,
                  right: 9,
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
                  height: "calc(100% - 60px)",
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
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={colorArrIcon}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    selectStyle={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    chartColorsBox={{
                      marginTop: 25,
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    colorBg={x_text_color}
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    rotateValue={x_text_rotate}
                    rotateArr={[0, 30, 45, 60, 90]}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_text_size"
                          : type === "family"
                          ? "x_text_font"
                          : "x_text_rotate";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_text_color}
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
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
