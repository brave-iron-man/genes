import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { message, Checkbox } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  coloArr,
  valueArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSliderInputPlot,
  getTokenFn,
  downloadArr,
  ChartSelectPlot
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

class RoundStackBarPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      yunbei_count: 3,
      downloadUrl: "",
      project_id: "",
      tab: 0,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      chartData: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        add_grid: false,
        chart_size: 30,
        opacity: 1
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        x_text_rotate: 0
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      category_color: [],
      modalVisible: false,
      chartOpen: false,
      old_obj: {}
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("RoundStackBarPlot")) {
      this.setState(
        {
          ...getItem("RoundStackBarPlot")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchGet(`${cloudApi.RoundStackBarPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
          }
        }
        let data = dataReorganization(data_file.show_data);
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            chartOpen: true,
            chartData: chartData,
            isFontweight: true
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { category_color, chartParam, old_obj, chartData } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let new_chart = [];
          chartData.forEach(item => {
            new_chart.push(item.type);
          });
          let origin_data = [...new Set(new_chart)];
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            origin_data,
            color_arr,
            false
          );
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            color_arr,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createChart(true);
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("RoundStackBarPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet(cloudApi.RoundStackBarPlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        this.setState(
          {
            plot_file_path: data.data_path,
            downloadUrl: data.data_path,
            isFontweight: isFontweight,
            columns: dataSource.columns,
            data: dataSource.data,
            error: "",
            submitState: 0,
            chartData: res.data.json.plot_data || []
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!getTokenFn() && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) return;
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    if (name === "color_name") {
      this.resizeChange("color_name");
    } else {
      this.createChart();
    }
    this.updateFn();
  };

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.createChart();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  createChart = isAnimate => {
    document.getElementById("mountNode").innerHTML = "";
    const {
      height,
      chartParam,
      xaxisParam,
      yaxisParam,
      chartData,
      legendParam,
      category_color
    } = this.state;

    let colorArr = [];
    category_color.forEach(item => {
      colorArr.push(item.color);
    });
    let origin = [];
    chartData.forEach(item => {
      item.name = item.name + "";
      if (origin.indexOf(item.type) == -1) {
        origin.push(item.type);
      }
    });

    var _G = G2,
      Chart = _G.Chart,
      Shape = _G.Shape,
      Util = _G.Util;

    function getFillAttrs(cfg) {
      let attrs = Util.mix({
        fill: cfg.color,
        fillOpacity: cfg.opacity
      });
      return attrs;
    }

    function getRectPath(points) {
      var path = [];
      for (var i = 0; i < points.length; i++) {
        var point = points[i];
        if (point) {
          var action = i === 0 ? "M" : "L";
          path.push([action, point.x, point.y]);
        }
      }
      var first = points[0];
      path.push(["L", first.x, first.y]);
      path.push(["z"]);
      return path;
    }

    Shape.registerShape("interval", "top", {
      draw: function draw(cfg, container) {
        let attrs = getFillAttrs(cfg);
        let path = getRectPath(cfg.points);
        path = this.parsePath(path);
        let radius = (path[2][1] - path[1][1]) / 2;
        let temp = [];
        temp.push(["M", path[0][1], path[0][2]]);
        temp.push(["L", path[1][1], path[1][2] + radius]);
        temp.push([
          "A",
          radius,
          radius,
          90,
          0,
          1,
          path[1][1] + radius,
          path[1][2]
        ]);
        temp.push(["L", path[2][1] - radius, path[2][2]]);
        temp.push([
          "A",
          radius,
          radius,
          90,
          0,
          1,
          path[2][1],
          path[2][2] + radius
        ]);
        temp.push(["L", path[3][1], path[3][2]]);
        temp.push(["Z"]);
        return container.addShape("path", {
          attrs: Util.mix(attrs, {
            path: temp
          })
        });
      }
    });

    Shape.registerShape("interval", "bottom", {
      draw: function draw(cfg, container) {
        let attrs = getFillAttrs(cfg);
        let path = getRectPath(cfg.points);
        path = this.parsePath(path);
        let radius = (path[2][1] - path[1][1]) / 2;
        let temp = [];
        temp.push(["M", path[0][1] + radius, path[0][2]]);
        temp.push([
          "A",
          radius,
          radius,
          90,
          0,
          1,
          path[0][1],
          path[0][2] - radius
        ]);
        temp.push(["L", path[1][1], path[1][2]]);
        temp.push(["L", path[2][1], path[2][2]]);
        temp.push(["L", path[3][1], path[3][2] - radius]);
        temp.push([
          "A",
          radius,
          radius,
          90,
          0,
          1,
          path[3][1] - radius,
          path[3][2]
        ]);
        temp.push(["Z"]);
        return container.addShape("path", {
          attrs: Util.mix(attrs, {
            path: temp
          })
        });
      }
    });

    var chart = new Chart({
      container: "mountNode",
      forceFit: true,
      height: height,
      renderer: "svg",
      animate: isAnimate ? true : false,
      padding: [50, 120, 70, 70]
    });
    chart.source(chartData);
    chart.scale({
      name: {
        sync: true,
        alias: xaxisParam.x_title
      },
      Count: {
        sync: true,
        alias: yaxisParam.y_title
      }
    });

    chart.axis("name", {
      title:
        xaxisParam.x_title.trim() == ""
          ? null
          : {
              textStyle: {
                fontSize: xaxisParam.x_title_size,
                textAlign: "center",
                fill: xaxisParam.x_title_color,
                fontFamily: xaxisParam.x_title_font
              }
            },
      label: {
        rotate: xaxisParam.x_text_rotate,
        textStyle: {
          fontWeight: "normal",
          fontSize: xaxisParam.x_text_size,
          fill: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font
        }
      },
      grid: chartParam.add_grid
        ? {
            lineStyle: {
              lineDash: [0, 0],
              stroke: "#909090"
            }
          }
        : null,
      line: {
        stroke: "#909090"
      },
      tickLine: {
        alignWithLabel: false,
        stroke: "#909090"
      }
    });

    chart.axis("Count", {
      title:
        yaxisParam.y_title.trim() == ""
          ? null
          : {
              textStyle: {
                fontSize: yaxisParam.y_title_size,
                textAlign: "center",
                fill: yaxisParam.y_title_color,
                fontFamily: yaxisParam.y_title_font
              }
            },
      label: {
        textStyle: {
          fontWeight: "normal",
          fontSize: yaxisParam.y_text_size,
          fill: yaxisParam.y_text_color,
          fontFamily: yaxisParam.y_text_font
        }
      },
      line: {
        lineWidth: 0.8,
        stroke: "#909090"
      },
      tickLine: {
        stroke: "#909090"
      },
      grid: chartParam.add_grid
        ? {
            lineStyle: {
              lineDash: [0, 0],
              stroke: "#909090"
            }
          }
        : null
    });

    chart.legend({
      position: "right-center",
      textStyle: {
        fill: legendParam.legend_text_color,
        fontSize: legendParam.legend_text_size,
        fontFamily: legendParam.legend_text_font
      }
    });

    chart
      .intervalStack()
      .position("name*Count")
      .color("type", colorArr)
      .size(chartParam.chart_size)
      .opacity(chartParam.opacity)
      .shape("type", function (val) {
        if (val === origin[origin.length - 1]) {
          return "bottom";
        } else if (val === origin[0]) {
          return "top";
        } else {
          return;
        }
      });
    chart.render();
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(cloudApi.RoundStackBarPlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              submitState: 1,
              submitTxt: "提交绘图",
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              chartData: res.data.plot_data.plot_data || []
            },
            () => {
              this.saveArg();
              this.resizeChange("color_name");
            }
          );
        } else {
          this.setState({
            submitState: 0,
            submitTxt: "提交绘图"
          });
          message.error(res.data.message);
        }
      }
    );
  };

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }

    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("RoundStackBarPlot", plotparams);
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.RoundStackBarPlot, this.paramsFn(false)).then(
      res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              project_id: res.data.project_id,
              submitState: 1,
              tab: 1
            },
            () => {
              this.saveArg();
            }
          );
        } else {
          message.error(res.data.message);
        }
      }
    );
  });

  downloadButton = value => {
    const svg = document.querySelector("#mountNode").querySelector("svg");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "圆角堆叠柱状图",
      type: value,
      size: [width, height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      downloadUrl,
      isFontweight,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      xaxisState,
      yaxisState,
      legendState,
      old_obj,
      category_color,
      modalVisible,
      resetColor,
      width,
      height
    } = this.state;

    return (
      <div className="plot bar-plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="圆角堆叠柱状图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div
                id="mountNode"
                style={{ width: width, height: height }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              yunbei_count={this.state.yunbei_count}
            />

            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    formValueChange: this.formValueChange,
                    modalContent: this.modalContent,
                    isModal: true,
                    selectList: coloArr
                  }}
                />
                <div className="chart-style cancel-border-bottom chart-common-plot">
                  <div className="chart-style-item1 new-chart-title">
                    图表样式
                  </div>
                  <div className="chart-style-item2">
                    <Checkbox
                      checked={chartParam.add_grid}
                      onChange={e =>
                        this.formValueChange(
                          e.target.checked,
                          "add_grid",
                          "chartParam"
                        )
                      }
                    >
                      <span className="check-val">网格线</span>
                    </Checkbox>
                  </div>
                </div>
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "opacity",
                    element_name: "透明度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 1,
                    step: 0.1
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "chart_size",
                    element_name: "柱形宽度",
                    formValueChange: this.formValueChange,
                    min: 10,
                    max: 100,
                    step: 1
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    title: "x_title",
                    title_font: "x_title_font",
                    title_size: "x_title_size",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-color",
                    color_key: "x_title_color"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    text_font: "x_text_font",
                    text_size: "x_text_size",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-text-color",
                    color_key: "x_text_color"
                  }}
                />
                <ChartSelectPlot
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    name: "x_text_rotate",
                    element_name: "角度",
                    selectArr: [0, 45, 60, 90],
                    formValueChange: this.formValueChange,
                    style: { paddingTop: 0 }
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: yaxisState,
                  diagramFn: () => {
                    this.diagramFn("yaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    title: "y_title",
                    title_font: "y_title_font",
                    title_size: "y_title_size",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-color",
                    color_key: "y_title_color"
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    text_font: "y_text_font",
                    text_size: "y_text_size",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-text-color",
                    color_key: "y_text_color"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legend_text_font",
                    text_size: "legend_text_size",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color",
                    color_key: "legend_text_color"
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RoundStackBarPlot;
