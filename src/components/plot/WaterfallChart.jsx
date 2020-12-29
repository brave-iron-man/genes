import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { Input, Select, Menu, Dropdown, Icon, Radio, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import "../../style/InteStripBarplot";

const { Option } = Select;

let lineShapeArr = [
  {
    value: "0",
    name: (
      <img
        src={require("../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "10 10",
    name: (
      <img
        src={require("../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "2 2",
    name: <img src={require("../../image/point.png")} style={{ width: 180 }} />
  },
  {
    value: "10 10 2 2",
    name: (
      <img src={require("../../image/dash_dot.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "20 10 2 2",
    name: (
      <img src={require("../../image/long_dash.png")} style={{ width: 180 }} />
    )
  }
];

class WaterfallChart extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: -1,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      xaxisState: false,
      yaxisState: false,
      chartParam: {
        chart_color: "#1890FF",
        total_color: "#8c8c8c",
        other_color: "#ed143d",
        line: true,
        line_style: "2 2"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        rotate_x: "0"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      chartData: [
        {
          name: "日用品",
          value: 300
        },
        {
          name: "伙食费",
          value: 900
        },
        {
          name: "交通费",
          value: 200
        },
        {
          name: "水电费",
          value: 300
        },
        {
          name: "房租",
          value: 1200
        },
        {
          name: "商场消费",
          value: 1000
        },
        {
          name: "应酬交际",
          value: -2000
        },
        {
          name: "总费用",
          value: 1900
        }
      ]
    };
    this.chartOpen = true;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    this.resizeChange();

    if (storageFn("WaterfallChart")) {
      // let plot = JSON.parse(storageFn("WaterfallChart"));
      // this.chartOpen = plot.noState.chartOpen;
      // this.setState(
      //   {
      //     ...plot.submit,
      //     ...plot.other
      //   },
      //   () => {
      //     this.resizeChange();
      //   }
      // );
    } else {
      // if (this.props.location.state) {
      //   let project_id = this.props.location.state.project_id;
      //   this.previewData(project_id);
      // } else {
      //   this.sampleFn();
      // }
    }
  }

  previewData = project_id => {
    // this.chartOpen = true;
    // let { chartParam, xaxisParam, yaxisParam } = this.state;
    // let param = {
    //   chartParam: chartParam,
    //   xaxisParam: xaxisParam,
    //   yaxisParam: yaxisParam
    // };
    // handleFetchPostJson("/plottool/violin_preview/", {
    //   project_id: project_id
    // }).then(res => {
    //   if (res.data.code === 2000) {
    //     let { chartParam, xaxisParam, yaxisParam } = this.state;
    //     let data_file = res.data.data_file,
    //       param_data = res.data.param_data,
    //       chartData = res.data.plot_data;
    //     for (let key in param_data) {
    //       let value = param_data[key];
    //       if (chartParam.hasOwnProperty(key)) {
    //         param["chartParam"][key] = value;
    //       }
    //       if (xaxisParam.hasOwnProperty(key)) {
    //         param["xaxisParam"][key] = value;
    //       }
    //       if (yaxisParam.hasOwnProperty(key)) {
    //         param["yaxisParam"][key] = value;
    //       }
    //     }
    //     let data = dataReorganization(data_file.show_data);
    //     this.setState(
    //       {
    //         ...param,
    //         submitState: 1,
    //         project_id: project_id,
    //         plot_file_path: data_file.path,
    //         data: data.data,
    //         columns: data.columns,
    //         tab: 1,
    //         chartData: chartData,
    //         isFontweight: true,
    //       },
    //       () => {
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     message.warning(res.data.message);
    //   }
    // });
  };

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.9
          },
          () => {
            this.createChart();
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
    storageDel("tab");
    storageDel("WaterfallChart");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    // handleFetchGet("/plottool/vio_sample/").then(res => {
    //   if (res.data.code === 2000) {
    //     const data = res.data.data;
    //     const dataSource = dataReorganization(
    //       data.show_data.length > 51
    //         ? data.show_data.slice(0, 51)
    //         : data.show_data
    //     );
    //     this.setState(
    //       {
    //         plot_file_path: data.data_path,
    //         downloadUrl: data.data_path,
    //         isFontweight: isFontweight,
    //         columns: dataSource.columns,
    //         data: dataSource.data,
    //         error: "",
    //         submitState: 0,
    //         chartData: res.data.json || [],
    //       },
    //       () => {
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     this.setState({
    //       downloadUrl: "",
    //       error: (res && res.data && res.data.message) || "示例文件出错啦"
    //     });
    //   }
    // });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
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
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const { graphState, xaxisState, yaxisState } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: !xaxisState
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: !yaxisState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
    } else {
      yaxisParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    });
    this.createChart();
    // this.updateFn();
  };

  radioChange = e => {
    const chartParam = this.state.chartParam;
    chartParam["line"] = e.target.value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.createChart();
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".chart-all-color", ".chart-all-color-colpick");
    this.colorSelect(".total-all-color", ".total-all-color-colpick");
    this.colorSelect(".other-all-color", ".other-all-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    if (val == ".chart-all-color") {
      return colorPrefix(chartParam.chart_color);
    } else if (val == ".total-all-color") {
      return colorPrefix(chartParam.total_color);
    } else if (val == ".other-all-color") {
      return colorPrefix(chartParam.other_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else {
      return colorPrefix(yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { chartParam, xaxisParam, yaxisParam } = this.state;
        if (val == ".chart-all-color") {
          chartParam.chart_color = "#" + hex;
        } else if (val == ".total-all-color") {
          chartParam.total_color = "#" + hex;
        } else if (val == ".other-all-color") {
          chartParam.other_color = "#" + hex;
        } else if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else {
          yaxisParam.y_text_color = "#" + hex;
        }
        this.setState({
          chartParam: chartParam,
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam
        });
        this.createChart();
        // this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  submitImg = () => {
    // if (!storageFn("token")) {
    //   this.props.args.showPopup(1);
    //   return false;
    // }
    // if (this.state.submitState !== 0) {
    //   return false;
    // }
    // let params = this.paramsFn();
    // this.setState({
    //   submitState: 2,
    //   submitTxt: "绘图中..."
    // });
    // handleFetchPostJson("/plottool/violin/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.chartOpen = true;
    //     this.setState(
    //       {
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1,
    //         project_id: res.data.project_id,
    //         chartData: res.data.plot_data || []
    //       },
    //       () => {
    //         this.saveArg();
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     this.setState({
    //       submitState: 0,
    //       submitTxt: "提交绘图"
    //     });
    //     message.error(res.data.message);
    //   }
    // });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    return params;
  };

  saveArg = () => {
    // const { chartParam, xaxisParam, yaxisParam, chartData } = this.state;
    // const stateValue = this.state;
    // const plotparams = {
    //   submit: {
    //     chartParam: chartParam,
    //     xaxisParam: xaxisParam,
    //     yaxisParam: yaxisParam
    //   },
    //   other: {
    //     data: stateValue.data,
    //     columns: stateValue.columns,
    //     fileState: stateValue.fileState,
    //     graphState: stateValue.graphState,
    //     xaxisState: stateValue.xaxisState,
    //     yaxisState: stateValue.yaxisState,
    //     submitState: stateValue.submitState,
    //     project_id: stateValue.project_id,
    //     chartData: chartData,
    //     plot_file_path: stateValue.plot_file_path
    //   },
    //   noState: {
    //     chartOpen: this.chartOpen
    //   }
    // };
    // storageFn("WaterfallChart", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    // const {
    //   chartParam,
    //   themeParam,
    //   xaxisParam,
    //   yaxisParam,
    //   project_id
    // } = this.state;
    // let params = {};
    // params["project_id"] = project_id;
    // let plot_param = Object.assign(
    //   {},
    //   chartParam,
    //   themeParam,
    //   xaxisParam,
    //   yaxisParam
    // );
    // params["plot_param"] = plot_param;
    // handleFetchPostJson("/plottool/violin_update/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState(
    //       {
    //         project_id: res.data.project_id,
    //         submitState: 1,
    //         tab: 1
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  createChart = () => {
    let that = this;
    const {
      chartData,
      height,
      chartParam,
      xaxisParam,
      yaxisParam
    } = this.state;

    const chartDataFields = [];
    chartData.forEach(item => {
      let obj = {};
      obj["name"] = item.name;
      obj["value"] = item.value;
      chartDataFields.push(obj);
    });

    document.getElementById("mountNode").innerHTML = "";
    G2.Shape.registerShape("interval", "waterfall", {
      draw: function draw(cfg, container) {
        let attrs = that.getFillAttrs(cfg);
        let rectPath = that.getRectPath(cfg.points);
        rectPath = this.parsePath(rectPath);
        let interval = container.addShape("path", {
          attrs: G2.Util.mix(attrs, {
            path: rectPath
          })
        });

        if (cfg.nextPoints) {
          let linkPath = [
            ["M", cfg.points[2].x, cfg.points[2].y],
            ["L", cfg.nextPoints[0].x, cfg.nextPoints[0].y]
          ];

          if (cfg.nextPoints[0].y === 0) {
            linkPath[1] = ["L", cfg.nextPoints[1].x, cfg.nextPoints[1].y];
          }
          linkPath = this.parsePath(linkPath);
          container.addShape("path", {
            attrs: {
              path: linkPath,
              stroke: chartParam.line ? "#8c8c8c" : "#ffffff",
              lineDash: chartParam.line_style.split(" ")
            }
          });
        }

        return interval;
      }
    });

    for (let i = 0; i < chartDataFields.length; i++) {
      let item = chartDataFields[i];
      if (i > 0 && i < chartDataFields.length - 1) {
        if (G2.Util.isArray(chartDataFields[i - 1].value)) {
          item.value = [
            chartDataFields[i - 1].value[1],
            item.value + chartDataFields[i - 1].value[1]
          ];
        } else {
          item.value = [
            chartDataFields[i - 1].value,
            item.value + chartDataFields[i - 1].value
          ];
        }
      }
    }

    let chart = new G2.Chart({
      container: "mountNode",
      forceFit: true,
      height: height,
      animate: false,
      padding: [70, 70, 70, 70]
    });
    chart.source(chartDataFields);
    // 自定义图例
    chart.legend(false);
    // chart.legend({
    //   custom: true,
    //   position: "right-center",
    //   clickable: false,
    //   items: [
    //     {
    //       value: "各项花销",
    //       marker: {
    //         symbol: "square",
    //         fill: "#1890FF",
    //         radius: 5
    //       }
    //     },
    //     {
    //       value: "总费用",
    //       marker: {
    //         symbol: "square",
    //         fill: "#8c8c8c",
    //         radius: 5
    //       }
    //     }
    //   ]
    // });
    chart
      .interval()
      .position("name*value")
      .color("name", name => {
        for (let i = 0; i < chartData.length; i++) {
          let item = chartData[i];
          if (item.name == name) {
            if (name == "总费用") {
              return chartParam.total_color;
            } else {
              if (item.value >= 0) {
                return chartParam.chart_color;
              }
              if (item.value < 0) {
                return chartParam.other_color;
              }
            }
          }
        }

        // if (name === "总费用") {
        //   return chartParam.total_color;
        // } else {
        //   if (value >= 0) {
        //     return chartParam.chart_color;
        //   } else {
        //     return chartParam.other_color;
        //   }
        // }
      })
      .tooltip("name*value", (name, value) => {
        if (G2.Util.isArray(value)) {
          return {
            name: "生活费",
            value: value[1] - value[0]
          };
        }

        return {
          name: "生活费",
          value: value
        };
      })
      .shape("waterfall");

    chart.scale({
      name: {
        sync: true,
        alias: xaxisParam.x_title
      },
      value: {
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
        rotate: xaxisParam.rotate_x,
        offset:
          xaxisParam.rotate_x == "0"
            ? 15
            : xaxisParam.rotate_x == "30"
            ? 20
            : xaxisParam.rotate_x == "45"
            ? 20
            : xaxisParam.rotate_x == "60"
            ? 25
            : 30,
        textStyle: {
          fontWeight: "normal",
          fontSize: xaxisParam.x_text_size,
          fill: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font,
          textBaseline: "top"
        }
      }
    });

    chart.axis("value", {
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
      }
    });

    chart.render();
  };

  getRectPath = points => {
    let path = [];
    for (let i = 0; i < points.length; i++) {
      let point = points[i];
      if (point) {
        let action = i === 0 ? "M" : "L";
        path.push([action, point.x, point.y]);
      }
    }
    let first = points[0];
    path.push(["L", first.x, first.y]);
    path.push(["z"]);
    return path;
  };

  getFillAttrs = cfg => {
    let defaultAttrs = G2.Global.shape.interval;
    let attrs = G2.Util.mix({}, defaultAttrs, cfg.style, {
      fill: cfg.color,
      stroke: cfg.color,
      fillOpacity: cfg.opacity
    });
    return attrs;
  };

  downloadButton = () => {
    let canvas = document.querySelector("canvas");
    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "瀑布图";
    a.click();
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
      isFontweight,
      graphState,
      chartParam,
      xaxisParam,
      yaxisParam
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">瀑布图</div>
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="menu-down-container">
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
              <div className="plot-content-img-download">
                <div
                  id="mountNode"
                  style={{ width: "100%", height: "100%" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={this.state.downloadUrl}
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
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div
                    className="color-template-box"
                    style={{ marginTop: "20px" }}
                  >
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        图表颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.chart_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.chart_color)}
                        </div>
                        <div className="chart-all-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move chart-all-color-colpick"></div>
                  </div>

                  <div
                    className="color-template-box"
                    style={{ marginTop: "20px" }}
                  >
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        汇总颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.total_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.total_color)}
                        </div>
                        <div className="total-all-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move total-all-color-colpick"></div>
                  </div>

                  <div
                    className="color-template-box"
                    style={{ marginTop: "20px" }}
                  >
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        负值颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.other_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.other_color)}
                        </div>
                        <div className="other-all-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move other-all-color-colpick"></div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      显示连接线
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "line")}
                        value={chartParam.line}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      连接线样式
                    </div>
                    <Select
                      value={chartParam.line_style}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "line_style", "chartParam")
                      }
                    >
                      {lineShapeArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={xaxisParam.rotate_x}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "rotate_x", "xaxisParam")
                      }
                    >
                      {["0", "30", "45", "60", "90"].map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default WaterfallChart;
