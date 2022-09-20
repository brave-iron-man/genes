import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { DataSet } from "@antv/data-set";
import { message, InputNumber, Select } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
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
  ChartOpacity,
  ChartCheckComponent,
  ChartSliderInputPlot,
  getTokenFn,
  downloadArr
} from "../common/analysisCommon/FormComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

const { Option } = Select;

class ViolinPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      group: "none",
      activeKey: [],
      chartParam: {
        add_box: true,
        color_name: "first_color",
        opacity_scale: 0.3,
        banwidth_scale: 0.17
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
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
      modalVisible: false,
      chartOpen: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("ViolinPlot")) {
      this.setState(
        {
          ...getItem("ViolinPlot")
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
    handleFetchGet(`${cloudApi.ViolinPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data;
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
    const { chartData, chartParam, category_color, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let originGroup = [];
          chartData.forEach(item => {
            originGroup.push(item.group);
          });
          let new_originGroup = [...new Set(originGroup)];
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            new_originGroup,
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
            this.createViolin(true);
          }
        );
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("ViolinPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.ViolinPlot).then(res => {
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
            columns: dataSource.columns,
            data: dataSource.data,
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
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  selectGroup = value => {
    this.setState({
      group: value
    });
  };

  formValueChange = (value, name, param) => {
    const { yaxisParam } = this.state;
    this.state[param][name] = value;
    this.forceUpdate();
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

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam } = this.state;
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.createViolin();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    if (params.group == "none") {
      message.warning("请选择分组信息！");
      return false;
    }
    this.setState({
      submitState: 2
    });

    handleFetchPostJson(cloudApi.ViolinPlot, params).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            tab: 1,
            chartOpen: true,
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
          submitState: 0
        });
        message.error(res.data.message);
      }
    });
  };

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      group,
      project_id
    } = this.state;
    params.plot_param = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    if (submit) {
      params.data_file = plot_file_path;
      params.group = group == "none" ? "none" : group == "true" ? true : false;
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
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,
      old_obj: stateValue.old_obj
    };
    setItem("ViolinPlot", plotparams);
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.ViolinPlot, this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id,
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
      prefix: "小提琴图",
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
      yaxisParam.y_range_max = max_value;
      yaxisParam.y_range_min = min_value;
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
      renderer: "svg",
      theme: {
        widthRatio: {
          column: 0.7
        },
        colors: colors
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

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      xaxisParam,
      yaxisParam,
      category_color,
      modalVisible,
      chartOpen,
      resetColor,
      old_obj,
      width,
      height,
      group,
      activeKey
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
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

            <ReconstructionMultipleUploadComponent
              tab={tab}
              uploadFileTile={[""]}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
              isSingle={true}
            >
              <div className="upload">
                <div className="subtitle"> 分析参数 </div>
                <div className="upload-item1">
                  <div
                    style={{
                      marginRight: "20px",
                      position: "relative",
                      top: "8px"
                    }}
                  >
                    分组信息
                  </div>

                  <Select
                    value={group}
                    style={{ width: "310px" }}
                    onChange={value => this.selectGroup(value)}
                    className="uploadfile-violin"
                  >
                    <Option value="none">请选择</Option>
                    <Option value="false">数据不含分组</Option>
                    <Option value="true">第一列为分组</Option>
                  </Select>
                </div>
              </div>
            </ReconstructionMultipleUploadComponent>

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name",
                        formValueChange: this.formValueChange,
                        selectList: coloArr,
                        isModal: true,
                        modalContent: this.modalContent
                      }}
                    />
                    <ChartCheckComponent
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "add_box",
                        formValueChange: this.formValueChange,
                        element_name: "图表样式",
                        check_name: "添加盒型图"
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "opacity_scale",
                        element_name: "透明度",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 1,
                        step: 0.1
                      }}
                    />
                    <ChartOpacity
                      {...{
                        name: "banwidth_scale",
                        param_name: "chartParam",
                        param: chartParam,
                        min: 0.04,
                        max: 0.3,
                        step: 0.005,
                        formValueChange: this.formValueChange,
                        element_name: "核函数带宽",
                        prevIcon: "icon-sharp1",
                        nextIcon: "icon-smooth"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                    <div className="third-title">Y轴</div>
                    <div className="family">
                      <div className="family-item1 new-chart-title">
                        取值范围
                      </div>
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
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default ViolinPlot;
