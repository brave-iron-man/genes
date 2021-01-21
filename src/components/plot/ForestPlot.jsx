import React, { Component } from "react";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import { Input, Select, Menu, Dropdown, Icon, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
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
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import "../../style/InteStripBarplot";

const { Option } = Select;

class ForestPlot extends Component {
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
      chartData: [
        {
          category: "Smith et al. 1991",
          measure: 1.3,
          high: 3.4,
          low: 1.0
        },
        {
          category: "Jones et al. 1993",
          measure: 2.1,
          high: 2.6,
          low: 0.5
        },
        {
          category: "Smith et al. 1999",
          measure: 1.8,
          high: 3.2,
          low: 0.9
        },
        {
          category: "Ng et al. 2004",
          measure: 2.3,
          high: 2.7,
          low: 1.9
        },
        {
          category: "Chu et al. 2009",
          measure: 2.1,
          high: 2.5,
          low: 1.8
        }
      ],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      xaxisState: false,
      yaxisState: false,
      chartParam: {
        chart_color: "#1ca4e8",
        line_width: "2",
        sign_height: "10",
        sign_width: "10"
      },
      xaxisParam: {
        x_title: "",
        x_title_color: "#000000",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000",
        right_display: true
      },
      width: 0,
      height: 0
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

    if (storageFn("ForestPlot")) {
      let plot = JSON.parse(storageFn("ForestPlot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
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
        // this.sampleFn();
        this.resizeChange();
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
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
        let { chartParam, xaxisParam, yaxisParam } = this.state;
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
            chartData: chartData,
            isFontweight: true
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
            height: clientHeight * 0.95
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
    storageDel("ForestPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteOriHeatmap").then(
      res => {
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
      this.updateMethod("chartParam");
      if (name == "sign_width" || name == "sign_height") {
        this.createChart();
      }
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod("xaxisParam");
    } else {
      yaxisParam[name] = value;
      this.updateMethod("yaxisParam");
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    });
    this.updateFn();
  };

  updateMethod = param => {
    const { xaxisParam, yaxisParam, chartParam } = this.state;
    if (param == "xaxisParam") {
      this.labels_template_x.fill = xaxisParam.x_text_color;
      this.labels_template_x.fontSize = xaxisParam.x_text_size;
      this.labels_template_x.fontFamily = xaxisParam.x_title_font;

      this.xTitle.text = xaxisParam.x_title;
      this.xTitle.fill = xaxisParam.x_title_color;
      this.xTitle.fontSize = xaxisParam.x_title_size;
      this.xTitle.fontFamily = xaxisParam.x_title_font;
    } else if (param == "yaxisParam") {
      this.labels_template_y.fill = yaxisParam.y_text_color;
      this.labels_template_y.fontSize = yaxisParam.y_text_size;
      this.labels_template_y.fontFamily = yaxisParam.y_title_font;

      this.yTitle.text = yaxisParam.y_title;
      this.yTitle.fill = yaxisParam.y_title_color;
      this.yTitle.fontSize = yaxisParam.y_title_size;
      this.yTitle.fontFamily = yaxisParam.y_title_font;
      if (yaxisParam.right_display) {
        this.labels_template_y2.fill = yaxisParam.y_text_color;
        this.labels_template_y2.fontSize = yaxisParam.y_text_size;
        this.labels_template_y2.fontFamily = yaxisParam.y_title_font;
      }
    } else {
      this.series_other.columns.template.height = Number(chartParam.line_width);
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".chartParam-color", ".chartParam-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam, chartParam } = this.state;
    if (val === ".chartParam-color") {
      return colorPrefix(chartParam.chart_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val === ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else {
      return colorPrefix(yaxisParam.y_title_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { xaxisParam, yaxisParam, chartParam } = this.state;
        if (val === ".chartParam-color") {
          chartParam.chart_color = "#" + hex;
          this.createChart();
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val === ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          chartParam: chartParam
        });
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  createChart = () => {
    const { chartParam, xaxisParam, yaxisParam, chartData } = this.state;

    let chart = am4core.create("chartdiv", am4charts.XYChart);
    // Add data
    chart.data = chartData;

    let xAxis = chart.xAxes.push(new am4charts.ValueAxis());

    this.labels_template_x = xAxis.renderer.labels.template;
    this.labels_template_x.fill = xaxisParam.x_text_color;
    this.labels_template_x.fontSize = xaxisParam.x_text_size;
    this.labels_template_x.fontFamily = xaxisParam.x_text_font;
    this.labels_template_x.rotation = xaxisParam.rotate;

    this.xTitle = xAxis.title;
    this.xTitle.text = xaxisParam.x_title;
    this.xTitle.fill = xaxisParam.x_title_color;
    this.xTitle.fontSize = xaxisParam.x_title_size;
    this.xTitle.fontFamily = xaxisParam.x_title_font;

    // Create axes
    let yAxis = chart.yAxes.push(new am4charts.CategoryAxis());
    yAxis.dataFields.category = "category";
    yAxis.renderer.grid.template.location = 0;
    yAxis.renderer.inversed = true;

    this.labels_template_y = yAxis.renderer.labels.template;
    this.labels_template_y.fill = yaxisParam.y_text_color;
    this.labels_template_y.fontSize = yaxisParam.y_text_size;
    this.labels_template_y.fontFamily = yaxisParam.y_text_font;

    this.yTitle = yAxis.title;
    this.yTitle.text = yaxisParam.y_title;
    this.yTitle.fill = yaxisParam.y_title_color;
    this.yTitle.fontSize = yaxisParam.y_title_size;
    this.yTitle.fontFamily = yaxisParam.y_title_font;

    if (yaxisParam.right_display) {
      var yAxis2 = chart.yAxes.push(new am4charts.CategoryAxis());
      yAxis2.dataFields.category = "category";
      yAxis2.renderer.grid.template.location = 0;
      yAxis2.renderer.inversed = true;
      yAxis2.renderer.labels.template.adapter.add(
        "text",
        function (text, target) {
          return "[bold]{measure}[/] ({low}-{high})";
        }
      );
      yAxis2.renderer.opposite = true;
      this.labels_template_y2 = yAxis2.renderer.labels.template;
      this.labels_template_y2.fill = yaxisParam.y_text_color;
      this.labels_template_y2.fontSize = yaxisParam.y_text_size;
      this.labels_template_y2.fontFamily = yaxisParam.y_text_font;
    }

    // Create series for lines
    let series = chart.series.push(new am4charts.ColumnSeries());
    this.series_other = series;
    series.dataFields.openValueX = "low";
    series.dataFields.valueX = "high";
    series.dataFields.categoryY = "category";
    this.series_other.columns.template.height = Number(chartParam.line_width);
    series.columns.template.strokeWidth = 0;
    series.columns.template.fill = chartParam.chart_color;

    // Create series for markers
    let series2 = chart.series.push(new am4charts.LineSeries());
    series2.dataFields.valueX = "measure";
    series2.dataFields.categoryY = "category";
    series2.strokeWidth = 0;

    let marker = series2.bullets.push(new am4core.Rectangle());
    this.marker_other = marker;
    this.marker_other.width = Number(chartParam.sign_width);
    this.marker_other.height = Number(chartParam.sign_height);
    marker.strokeWidth = 2;
    marker.fill = chartParam.chart_color;
    marker.stroke = chartParam.chart_color;
    marker.propertyFields.rotation = "rotation";
    marker.propertyFields.fill = "fill";
    marker.nonScalingStroke = true;
    marker.verticalCenter = "middle";
    marker.horizontalCenter = "middle";
    marker.tooltipText = "[bold]{valueX}[/] ({low}-{high})";

    let label = series2.bullets.push(new am4core.Label());
    label.propertyFields.text = "label";
    label.strokeWidth = 0;
    label.verticalCenter = "middle";
    label.horizontalCenter = "middle";
    label.interactionsEnabled = false;

    series2.heatRules.push({
      target: marker,
      property: "scale",
      min: 1,
      max: 4,
      dataField: "customValue"
    });

    let eles = document.querySelectorAll("[aria-labelledby$=-title]");
    eles.forEach(ele => {
      ele.style.visibility = "hidden";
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
    // handleFetchPostJson("/plottool/common_plot/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.chartOpen = true;
    //     this.setState(
    //       {
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1,
    //         project_id: res.data.project_id,
    //         chartData: res.data.plot_data.plot_data || []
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
    const { chartParam, xaxisParam, yaxisParam, plot_file_path } = this.state;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteOriHeatmap";
    return params;
  };

  saveArg = () => {
    const { chartParam, xaxisParam, yaxisParam, chartData } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        chartData: chartData,
        plot_file_path: stateValue.plot_file_path
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("ForestPlot", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    // const { chartParam, xaxisParam, yaxisParam, project_id } = this.state;
    // let params = {};
    // params["project_id"] = project_id;
    // let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    // params["plot_param"] = plot_param;
    // handleFetchPut("/plottool/common_plot/", params).then(res => {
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

  downloadButton = value => {
    const { width, height } = this.state;
    const svg_container = document.querySelector("#chartdiv");
    const svg = svg_container.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互森林图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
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
  render() {
    const {
      height,
      width,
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
      yaxisParam
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "30px", top: "100px" }}
            >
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
            <CloudTitleComponent
              helpBool={true}
              title="交互森林图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="plot-content-img-download">
                <div
                  id="chartdiv"
                  style={{ height: height, width: width, paddingTop: "50px" }}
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
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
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
                      <div className="chartParam-color color-template-icon">
                        <img
                          src={require("../../image/color_template.png")}
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="colpick-move chartParam-color-colpick"></div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      线条粗细
                    </div>
                    <Input
                      value={chartParam.line_width}
                      type="number"
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "line_width",
                          "chartParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      标记宽度
                    </div>
                    <Input
                      value={chartParam.sign_width}
                      type="number"
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "sign_width",
                          "chartParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      标记高度
                    </div>
                    <Input
                      value={chartParam.sign_height}
                      type="number"
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "sign_height",
                          "chartParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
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

export default ForestPlot;
