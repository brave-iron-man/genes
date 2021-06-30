import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { DataSet } from "@antv/data-set";
import { Input, Select, Menu, Dropdown, Icon, Slider, message } from "antd";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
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
  heatMapColor,
  heatMapcoloArr
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  XaxisSet,
  YaxisSet,
  LegendSet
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

class HexagonPlot extends Component {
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
      chartData: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        border_color: "#ffffff",
        border_style: "0",
        border_width: "1",
        x_box_number: "10",
        y_box_number: "5"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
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
        y_text_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      category_color: [],
      modalVisible: false
    };
    this.chartOpen = false;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    if (storageFn("HexagonPlot")) {
      let plot = JSON.parse(storageFn("HexagonPlot"));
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
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
    let { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.chartData;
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
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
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
    const { category_color, chartParam } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let category_color1 = [
            { name: "lower", color: "", selected: true },
            { name: "middle", color: "", selected: false },
            { name: "high", color: "", selected: false }
          ];
          const backup_data = [...heatMapColor[chartParam.color_name]];
          if (name == "color_name" || category_color.length == 0) {
            category_color1.forEach((item, index) => {
              item.color = backup_data[index];
            });
            this.setState(
              {
                category_color: category_color1,
                resetColor: true
              },
              () => {
                this.state.resetColor = false;
              }
            );
          }
        }
        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createHexagon(true);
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
    storageDel("HexagonPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=HexagonHeatmap").then(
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
              chartData: res.data.json.chartData || []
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
    const { graphState, xaxisState, yaxisState, legendState } = this.state;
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
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
    } else if (param === "yaxisParam") {
      yaxisParam[name] = value;
    } else {
      legendParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
    if (name === "color_name") {
      this.resizeChange("color_name");
    } else {
      this.createHexagon();
    }
    this.updateFn();
  };

  plotStyleFn = (name, e) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked;
    this.setState({
      chartParam: chartParam
    });
    this.createHexagon();
    this.updateFn();
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.createHexagon();
    this.updateFn();
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".chartparamcolor-down", ".chartparamcolor-down-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam, chartParam, legendParam } = this.state;
    if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val == ".chartparamcolor-down") {
      return colorPrefix(chartParam.down_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".legend-text-color") {
      return colorPrefix(legendParam.legend_text_color);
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
        const { xaxisParam, yaxisParam, chartParam, legendParam } = this.state;
        if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val == ".chartparamcolor-down") {
          chartParam.border_color = "#" + hex;
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else if (val == ".legend-text-color") {
          legendParam.legend_text_color = "#" + hex;
        } else {
          yaxisParam.y_text_color = "#" + hex;
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          chartParam: chartParam,
          legendParam: legendParam
        });
        this.createHexagon();
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  createHexagon = isAnimate => {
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
    const ds = new DataSet({
      state: {
        sizeEncoding: false
      }
    });
    const dv = ds
      .createView()
      .source(chartData)
      .transform({
        sizeByCount: "$state.sizeEncoding",
        type: "bin.hexagon",
        fields: ["x", "y"],
        bins: [chartParam.x_box_number, chartParam.y_box_number]
      });
    const chart = new G2.Chart({
      container: "mountNode",
      forceFit: true,
      height: height,
      animate: isAnimate ? true : false,
      padding: [70, 120, 70, 70]
    });
    chart.source(dv);
    chart.tooltip({
      showTitle: false,
      crosshairs: false
    });
    chart.legend({
      position: "right-center",
      textStyle: {
        fill: legendParam.legend_text_color,
        fontSize: legendParam.legend_text_size,
        fontFamily: legendParam.legend_text_font
      }
    });
    chart.scale({
      x: {
        sync: true,
        alias: xaxisParam.x_title
      },
      y: {
        sync: true,
        alias: yaxisParam.y_title
      }
    });

    chart.axis("x", {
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
        textStyle: {
          fontWeight: "normal",
          fontSize: xaxisParam.x_text_size,
          fill: xaxisParam.x_text_color,
          fontFamily: xaxisParam.x_text_font
        }
      },
      grid: null,
      line: {
        stroke: "#909090"
      },
      tickLine: {
        alignWithLabel: false,
        stroke: "#909090"
      }
    });

    chart.axis("y", {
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
      grid: null
    });

    const color = [];
    category_color.forEach(item => {
      color.push(item.color);
    });
    //heatMapColor[chartParam.color_name];
    chart
      .polygon()
      .position("x*y")
      .color("count", `${color[0]}-${color[1]}-${color[2]}`)
      .style({
        lineWidth: chartParam.border_width,
        stroke: chartParam.border_color,
        lineDash: chartParam.border_style.split(" ")
      });
    chart.render();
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
        this.chartOpen = true;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            chartData: res.data.plot_data.chartData || []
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
    });
  };

  paramsFn = () => {
    const params = {};
    const { chartParam, xaxisParam, yaxisParam, plot_file_path } = this.state;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "HexagonHeatmap";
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
    storageFn("HexagonPlot", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    const { chartParam, xaxisParam, yaxisParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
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
    });
  });

  downloadButton = () => {
    let canvas = document.querySelector("canvas");
    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "交互六边形热图";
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

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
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
      isFontweight,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      category_color,
      modalVisible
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
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "60px", top: "100px" }}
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
              title="交互六边形热图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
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
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {heatMapcoloArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <div className="select-icon-column">
                              <IconFontSymbol icon={item.icon} />
                              <span>{item.name}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </Select>
                    <IconFontSymbol
                      icon={"icon-add_group"}
                      style={{
                        marginLeft: "10px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.modalContent}
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      边框颜色
                    </div>
                    <div className="color-template-item2 new-right-element-color">
                      <div
                        style={{ background: chartParam.border_color }}
                        className="color-template-bg"
                      ></div>
                      <div className="color-template-val">
                        {colorRgb(chartParam.border_color)}
                      </div>
                      <div className="chartparamcolor-down color-template-icon">
                        <img
                          src={require("../../image/color_template.png")}
                          alt=""
                        />
                      </div>
                    </div>
                    <div className="colpick-move chartparamcolor-down-colpick"></div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      线条样式
                    </div>
                    <Select
                      value={chartParam.border_style}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "border_style",
                          "chartParam"
                        )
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      边框粗细
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFontSymbol
                        icon="icon-h_fine"
                        style={{ fontSize: "20px" }}
                      />
                      <Slider
                        min={0}
                        max={6}
                        step={1}
                        value={chartParam.border_width}
                        onChange={value =>
                          this.transparencyChange(value, "border_width")
                        }
                        style={{
                          width: 155,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: -1
                        }}
                      />
                      <IconFontSymbol
                        icon="icon-h_crude"
                        style={{ fontSize: "20px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      x轴分箱数目
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Slider
                        min={5}
                        max={100}
                        step={1}
                        value={chartParam.x_box_number}
                        onChange={value =>
                          this.transparencyChange(value, "x_box_number")
                        }
                        style={{
                          width: 230,
                          position: "relative",
                          top: 2
                        }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      y轴分箱数目
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Slider
                        min={5}
                        max={100}
                        step={1}
                        value={chartParam.y_box_number}
                        onChange={value =>
                          this.transparencyChange(value, "y_box_number")
                        }
                        style={{
                          width: 230,
                          position: "relative",
                          top: 2
                        }}
                      />
                    </div>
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

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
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
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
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
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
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

export default HexagonPlot;
