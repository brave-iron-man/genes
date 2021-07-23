import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { Input, Select, Menu, Dropdown, Icon, Radio, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn } from "../../utils/utils";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  font_list,
  fontsize_list,
  setItem,
  getItem,
  removeItem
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
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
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
      chartData: [],
      chartOpen: false
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("WaterfallChart")) {
      this.setState(
        {
          ...getItem("WaterfallChart")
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
    let { chartParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
          }
        }
        let data = dataReorganization(
          data_file.show_data.length > 51
            ? data_file.show_data.slice(0, 51)
            : data_file.show_data
        );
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
            isFontweight: true,
            chartData: chartData
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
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
    removeItem("WaterfallChart");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteWaterfallPlot").then(
      res => {
        if (res.data.code === 2000) {
          const data = res.data.data;
          const dataSource = dataReorganization(
            data.show_data.length > 51
              ? data.show_data.slice(0, 51)
              : data.show_data
          );
          const plot_data = res.data.json.plot_data;
          this.setState(
            {
              plot_file_path: data.data_path,
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              columns: dataSource.columns,
              data: dataSource.data,
              error: "",
              submitState: 0,
              chartData: plot_data
            },
            () => {
              this.resizeChange();
            }
          );
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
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
  };

  diagramFn = name => {
    const { graphState, xaxisState, yaxisState, chartOpen } = this.state;
    if (!storageFn("token") || !chartOpen) return;
    this.colorSelectWrap();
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
    this.updateFn();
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
        this.updateFn();
      }
    );
  };

  colorSelectWrap = () => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(chartParam, "chart_color", ".chart-all-color");
    this.colorSelect(chartParam, "total_color", ".total-all-color");
    this.colorSelect(chartParam, "other_color", ".other-all-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      livePreview: true,
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.createChart();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn();
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        let chartData = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            chartOpen: true,
            project_id: res.data.project_id,
            chartData: chartData
          },
          () => {
            this.saveArg();
            this.resizeChange();
          }
        );
      } else {
        this.setState({
          submitState: 0,
          submitTxt: "提交绘图"
        });
        message.error(res.data.message);
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const { chartParam, xaxisParam, yaxisParam, plot_file_path } = this.state;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteWaterfallPlot";
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("WaterfallChart", plotparams);
  };

  updateFn = debounceOther(() => {
    const { chartParam, xaxisParam, yaxisParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.saveArg();
        this.resizeChange();
      } else {
        message.error(res.data.message);
      }
    });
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
    const total = chartData[chartData.length - 1].name;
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
            if (name == total) {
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
      })
      .tooltip("name*value", (name, value) => {
        if (G2.Util.isArray(value)) {
          return {
            name: "value",
            value: value[1] - value[0]
          };
        }

        return {
          name: "value",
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
      chartParam,
      xaxisParam,
      yaxisParam,
      chartOpen,
      graphState,
      xaxisState,
      yaxisState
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
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div
                    className="color-template-box"
                    style={{ marginTop: "20px" }}
                  >
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        正值颜色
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
                          />
                        </div>
                      </div>
                    </div>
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
                          />
                        </div>
                      </div>
                    </div>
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
                          />
                        </div>
                      </div>
                    </div>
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
                        <Radio value={true}>显示</Radio>
                        <Radio value={false}>隐藏</Radio>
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
                  xaxisState={xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={xaxisState}>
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
                          />
                        </div>
                      </div>
                    </div>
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
                          />
                        </div>
                      </div>
                    </div>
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
                  yaxisState={yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={yaxisState}>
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
                          />
                        </div>
                      </div>
                    </div>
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
                          />
                        </div>
                      </div>
                    </div>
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
