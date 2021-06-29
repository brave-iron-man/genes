import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { DataSet } from "@antv/data-set";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Slider,
  InputNumber
} from "antd";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileViolin from "../common/plotCommon/UploadfileViolin";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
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

class ViolinPlot extends Component {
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
      group: "none",
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      xaxisState: false,
      yaxisState: false,
      chartParam: {
        add_box: true,
        color_name: "first_color",
        opacity_scale: 0.3,
        banwidth_scale: 0.17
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
        y_text_color: "#000000",
        y_range_min: 0,
        y_range_max: 0
      },
      width: 0,
      height: 0,
      margin: {
        top: 50,
        right: 90,
        bottom: 50,
        left: 70
      },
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

    if (storageFn("ViolinPlot")) {
      let plot = JSON.parse(storageFn("ViolinPlot"));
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
          chartData = res.data.plot_data;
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
            isFontweight: true,
            group: chartData
              ? chartData[0].group !== undefined
                ? "true"
                : "false"
              : "none"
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
    const { chartData, chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          let originGroup = [];
          chartData.forEach(item => {
            originGroup.push(item.group);
          });
          let new_originGroup = [...new Set(originGroup)];
          new_originGroup.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartParam.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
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
        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createViolin(true);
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
    storageDel("ViolinPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=ViolinPlot").then(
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
              chartData: res.data.json || [],
              group: res.data.json
                ? res.data.json[0].group !== undefined
                  ? "true"
                  : "false"
                : "none"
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

  selectGroup = value => {
    this.setState({
      group: value
    });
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
    if (
      typeof yaxisParam.y_range_max !== "number" ||
      typeof yaxisParam.y_range_min !== "number"
    ) {
      message.warning("Y轴取值范围必须是数字");
      return false;
    }
    if (yaxisParam.y_range_max <= yaxisParam.y_range_min) {
      message.warning("Y轴的最大值必须大于最小值");
      return false;
    }
    if (name == "color_name") {
      this.resizeChange("color_name");
    } else {
      this.createViolin();
    }
    this.updateFn();
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.createViolin();
    this.updateFn();
  };

  plotStyleFn = (name, e) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked;
    this.setState({
      chartParam: chartParam
    });
    this.createViolin();
    this.updateFn();
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam } = this.state;
    if (val === ".xaxis-color") {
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
        const { xaxisParam, yaxisParam } = this.state;
        if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else {
          yaxisParam.y_text_color = "#" + hex;
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam
        });
        this.createViolin();
        this.updateFn();
        $(el).colpickHide();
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
    if (params.group == "none") {
      message.warning("请选择分组信息！");
      return false;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson("/plottool/violin/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            chartData: res.data.plot_data || []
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
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      group
    } = this.state;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["group"] = group == "none" ? "none" : group == "true" ? true : false;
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
    storageFn("ViolinPlot", JSON.stringify(plotparams));
  };

  updateFn = debounceOther(() => {
    const { chartParam, xaxisParam, yaxisParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["plot_param"] = plot_param;
    handleFetchPostJson("/plottool/violin_update/", params).then(res => {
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
    a.download = "小提琴图";
    a.click();
  };

  createViolin = isRange => {
    document.getElementById("mountNode").innerHTML = "";
    const {
      height,
      chartParam,
      xaxisParam,
      yaxisParam,
      chartData,
      category_color
    } = this.state;

    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    const ds = new DataSet({});
    let isGroup,
      fieldsOrigin = [],
      allValue = [],
      max_value = 0,
      min_value = 0,
      dataOrigin = chartData[0],
      dataSource = chartData,
      fields = [];
    for (let key in dataOrigin) {
      fieldsOrigin.push(key);
    }
    isGroup = fieldsOrigin.includes("group");
    isGroup && fieldsOrigin.splice(fieldsOrigin.indexOf("group"), 1);
    fields = fieldsOrigin;
    chartData.forEach(item => {
      for (let key in item) {
        if (key != "group") {
          allValue.push(item[key]);
        }
      }
    });
    max_value = Math.max(...allValue) + 1;
    min_value = Math.min(...allValue) - 1;

    if (isRange) {
      yaxisParam["y_range_max"] = max_value;
      yaxisParam["y_range_min"] = min_value;
      this.setState({
        yaxisParam: yaxisParam
      });
    }

    const dv1 = ds
      .createView()
      .source(dataSource)
      .transform({
        type: "kde",
        bandwidth: chartParam.banwidth_scale,
        extent: [min_value, max_value],
        fields: fields,
        as: ["key", "y", "size"],
        groupBy: isGroup ? ["group"] : [""]
      });
    const dv2 = ds.createView().source(dataSource);
    dv2.transform({
      type: "fold",
      fields: fields
    });
    // 计算 95% 分位值，用于画 95% 分位线
    const dv3 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "bin.quantile",
        field: "value",
        as: "y",
        groupBy: ["key", isGroup ? "group" : ""],
        p: [0.025, 0.975]
      });
    // 计算 Q1 和 Q3 分位值，用于画分位线
    const dv4 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "bin.quantile",
        field: "value",
        as: "y",
        groupBy: ["key", isGroup ? "group" : ""],
        p: [1 / 4, 3 / 4]
      });
    // 计算中位值
    const dv5 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "aggregate",
        fields: ["value"],
        operations: ["median"],
        as: ["y"],
        groupBy: ["key", isGroup ? "group" : ""]
      });
    const chart = new G2.Chart({
      container: "mountNode",
      forceFit: true,
      height: height,
      padding: [70, 120, 70, 70],
      animate: false,
      theme: {
        widthRatio: {
          column: 0.7
        },
        colors: colors //valueArr[chartParam.color_name]
      }
    });

    chart.legend(isGroup ? { position: "right-center" } : false);
    chart.scale({
      key: {
        sync: true,
        alias: xaxisParam.x_title
      },
      y: {
        sync: true,
        alias: yaxisParam.y_title,
        min: yaxisParam.y_range_min,
        max: yaxisParam.y_range_max
      }
    });

    chart.axis("key", {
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
      grid: {
        zIndex: -1,
        align: "center",
        alternateColor: "#f5f5f5",
        type: "polygon",
        lineStyle: {
          stroke: "white"
        }
      },
      line: {
        stroke: "#909090" // 设置线的颜色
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
        lineWidth: 0.5,
        stroke: "#909090"
      },
      tickLine: {
        stroke: "#909090"
      },
      grid: null
    });

    let adjustCfg = isGroup
      ? [
          {
            type: "dodge",
            marginRatio: 1 / 32
          }
        ]
      : [];

    // violin plot
    const view1 = chart.view();
    view1.source(dv1);
    view1
      .violin()
      .position("key*y")
      .color(isGroup ? "group" : "key")
      .size("size")
      .style({
        lineWidth: 1,
        fillOpacity: chartParam.opacity_scale,
        strokeOpacity: 0.75
      })
      .tooltip(false)
      .adjust(adjustCfg);
    // 95% confidence interval
    const view3 = chart.view();
    if (chartParam.add_box) {
      view3.source(dv3);
      view3
        .interval()
        .position("key*y")
        .color(isGroup ? "group" : "key")
        .size(1)
        .style({
          fill: "black",
          lineWidth: 0
        })
        .tooltip(false)
        .adjust(adjustCfg);
    }

    // Q1 / Q3
    const view4 = chart.view();
    if (chartParam.add_box) {
      view4.source(dv4);
      view4
        .interval()
        .position("key*y")
        .color(isGroup ? "group" : "key")
        .size(8)
        .style({
          fill: "black",
          fillOpacity: 1
        })
        .tooltip("y", function (value) {
          return {
            name: "Q1-Q3",
            value: value
          };
        })
        .adjust(adjustCfg);
    }

    // median
    const view5 = chart.view();
    if (chartParam.add_box) {
      view5.source(dv5);
      view5
        .point()
        .position("key*y")
        .color(isGroup ? "group" : "key")
        .size(3)
        .style({
          fill: "white",
          lineWidth: 0
        })
        .tooltip("y", function (value) {
          return {
            name: "Median",
            value: value
          };
        })
        .adjust(adjustCfg);
    }

    chart.render();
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
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="小提琴图"
              helpTitle="查看帮助"
            />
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

            <UploadfileViolin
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
              selectGroup={this.selectGroup}
              groupValue={this.state.group}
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
                      {coloArr.map((item, index) => {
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.add_box}
                        onChange={e => this.plotStyleFn("add_box", e)}
                      >
                        <span className="check-val">添加盒型图</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      填充透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={chartParam.opacity_scale}
                        onChange={value =>
                          this.transparencyChange(value, "opacity_scale")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      核函数带宽
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-sharp1"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0.04}
                        max={0.3}
                        step={0.005}
                        value={chartParam.banwidth_scale}
                        onChange={value =>
                          this.transparencyChange(value, "banwidth_scale")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-smooth"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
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
                      className="caption-item2"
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

                  <div className="third-title">Y轴</div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">取值范围</div>
                    <InputNumber
                      value={yaxisParam.y_range_min}
                      onChange={e =>
                        this.formValueChange(e, "y_range_min", "yaxisParam")
                      }
                      type="number"
                      className="caption-item2"
                      style={{ width: "85px", marginRight: "15px" }}
                      max={yaxisParam.y_range_max - 1}
                    />
                    to
                    <InputNumber
                      value={yaxisParam.y_range_max}
                      min={yaxisParam.y_range_min + 1}
                      onChange={e =>
                        this.formValueChange(e, "y_range_max", "yaxisParam")
                      }
                      type="number"
                      className="caption-item2"
                      style={{ width: "85px", marginLeft: "15px" }}
                    />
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

export default ViolinPlot;
