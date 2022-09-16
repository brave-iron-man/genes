import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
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
  getTokenFn,
  downloadArr,
  ChartColorSelect,
  ChartSliderInputPlot,
  TagStyleComponent,
  ChartRadioComponent,
  ChartInputNumberPlot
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

function getHexOpacityColor({ color = "#000", opacity = 0.5 }) {
  opacity = Math.max(opacity, 0);
  opacity = Math.min(opacity, 1);
  color = color.replace(/\#/g, "").toUpperCase();
  if (color.length === 3) {
    let arr = color.split("");
    color = "";
    for (let i = 0; i < arr.length; i++) {
      color += arr[i] + arr[i];
    }
  }
  let num = Math.round(255 * opacity);
  let str = "";
  let arrHex = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F"
  ];
  while (num > 0) {
    let mod = num % 16;
    num = (num - mod) / 16;
    str = arrHex[mod] + str;
  }
  if (str.length == 1) str = "0" + str;
  if (str.length == 0) str = "00";
  return `#${color + str}`;
}

class PriSecPiePlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      chartData: {},
      activeKey: [],
      chartParam: {
        color_name: "first_color",
        opacity: 1,
        point_num: 2,
        data_type: "data_percent"
      },
      labelParam: {
        main_label_color: "#ffffff",
        main_label_size: 12,
        main_label_font: "Arial",
        other_label_color: "#000000",
        other_label_size: 12,
        other_label_font: "Arial"
      },
      width: 0,
      height: 0,
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("PriSecPiePlot")) {
      this.setState(
        {
          ...getItem("PriSecPiePlot")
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
    let { chartParam, labelParam } = this.state;
    let param = {
      chartParam: chartParam,
      labelParam: labelParam
    };
    handleFetchGet(`${cloudApi.PriSecPiePlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (labelParam.hasOwnProperty(key)) {
            param.labelParam[key] = value;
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
            chartData: chartData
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
          chartData.mainData.forEach(item => {
            new_chart.push(item.type);
          });
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            new_chart,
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
            width: clientWidth * 0.98,
            height: clientHeight * 0.96
          },
          () => {
            this.createPriSecPiePlot(true);
          }
        );
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("PriSecPiePlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.PriSecPiePlot).then(res => {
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
            chartData: res.data.json.plot_data || []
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

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    if (name == "color_name") {
      this.resizeChange("color_name");
    } else {
      this.createPriSecPiePlot();
    }
    this.updateFn();
  };

  colorSelectWrap = () => {
    const { labelParam } = this.state;
    this.colorSelect(
      labelParam,
      "main_label_color",
      ".main-label-color",
      "labelParam"
    );
    this.colorSelect(
      labelParam,
      "other_label_color",
      ".other-label-color",
      "labelParam"
    );
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.createPriSecPiePlot();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  createPriSecPiePlot = isAnimate => {
    document.getElementById("mountNode").innerHTML = "";
    const { height, chartData, chartParam, labelParam, category_color } =
      this.state;
    let otherValue = 0;
    chartData.mainData.forEach(item => {
      if (item.type == "Others") {
        otherValue = item.percent;
      }
    });

    let new_color = [];
    category_color.forEach(item => {
      new_color.push(item.color);
    });

    let colorArr = [],
      otherData = chartData.otherData,
      mainData = chartData.mainData,
      colorLength = otherData.length,
      maxOpacity = 0.9,
      minOpacity = 0.2,
      stepOpacity = (maxOpacity - minOpacity) / colorLength;
    otherData.forEach((item, index) => {
      colorArr.push(
        getHexOpacityColor({
          color: new_color[mainData.length - 1],
          opacity: maxOpacity - (index + 1) * stepOpacity
        })
      );
    });

    let otherRatio = otherValue / 100;
    let otherOffsetAngle = otherRatio * Math.PI;
    let chart = new G2.Chart({
      container: "mountNode",
      animate: isAnimate ? true : false,
      forceFit: true,
      height: height,
      renderer: "svg",
      padding: [0, 0, 0, 0]
    });
    chart.legend(false);
    chart.tooltip({
      showTitle: false
    });
    let view1 = chart.view({
      start: {
        x: 0,
        y: 0
      },
      end: {
        x: 0.5,
        y: 1
      }
    });
    view1.coord("theta", {
      radius: 0.7,
      startAngle: 0 + otherOffsetAngle,
      endAngle: Math.PI * 2 + otherOffsetAngle
    });
    view1.source(chartData.mainData);
    view1
      .intervalStack()
      .position("value")
      .color("type", new_color)
      .opacity(chartParam.opacity)
      .label("value", {
        offset: -10,
        textStyle: {
          fill: labelParam.main_label_color,
          fontSize: labelParam.main_label_size,
          fontFamily: labelParam.main_label_font
        },
        formatter: function (text, item) {
          return (
            item.point.type +
            ": " +
            item.point.percent.toFixed(chartParam.point_num) +
            "%" +
            (chartParam.data_type == "data_percent" ? " , " + text : "")
          );
        }
      });

    let view2 = chart.view({
      start: {
        x: 0.5,
        y: 0.1
      },
      end: {
        x: 1,
        y: 0.9
      }
    });
    view2.axis(false);
    view2.source(chartData.otherData, {
      value: {
        nice: false
      }
    });
    view2
      .intervalStack()
      .position("1*value")
      .color("type", colorArr)
      .label("value", {
        position: "right",
        offsetX: 5,
        offsetY: 10,
        textStyle: {
          fill: labelParam.other_label_color,
          fontSize: labelParam.other_label_size,
          fontFamily: labelParam.other_label_font
        },
        formatter: function formatter(text, item) {
          var d = item.point;
          return (
            d.type +
            ": " +
            d.percent.toFixed(chartParam.point_num) +
            "%" +
            (chartParam.data_type == "data_percent" ? " , " + d.value : "")
          );
        }
      });
    chart.render();
    drawLinkArea();
    chart.on("afterpaint", function () {
      drawLinkArea();
    });

    function drawLinkArea() {
      var canvas = chart.get("canvas");
      var container = chart.get("backPlot");
      var view1_coord = view1.get("coord");
      var center = view1_coord.center;
      var radius = view1_coord.radius;
      var interval_geom = chart.getAllGeoms()[1];
      var interval_container = interval_geom.get("shapeContainer");
      var interval_bbox = interval_container.getBBox();
      var view2_coord = view2.get("coord");
      var pie_start1 = {
        x: center.x + Math.cos(Math.PI * 2 - otherOffsetAngle) * radius,
        y: center.y + Math.sin(Math.PI * 2 - otherOffsetAngle) * radius
      };
      var pie_start2 = {
        x: center.x + Math.cos(otherOffsetAngle) * radius,
        y: center.y + Math.sin(otherOffsetAngle) * radius
      };
      var interval_end1 = {
        x: interval_bbox.minX,
        y: view2_coord.end.y
      };
      var interval_end2 = {
        x: interval_bbox.minX,
        y: view2_coord.start.y
      };
      var path = [
        ["M", pie_start1.x, pie_start1.y],
        ["L", pie_start2.x, pie_start2.y],
        ["L", interval_end2.x, interval_end2.y],
        ["L", interval_end1.x, interval_end1.y],
        ["Z"]
      ];
      container.addShape("path", {
        attrs: {
          path: path,
          fill: getHexOpacityColor({
            color: new_color[mainData.length - 1],
            opacity: 0.1
          })
        }
      });
      canvas.draw();
    }
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.PriSecPiePlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          this.setState(
            {
              submitState: 1,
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
            submitState: 0
          });
          message.error(res.data.message);
        }
      }
    );
  };

  paramsFn = submit => {
    const params = {};
    const { chartParam, plot_file_path, project_id } = this.state;
    params.plot_param = Object.assign({}, chartParam);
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
      labelParam: stateValue.labelParam,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("PriSecPiePlot", plotparams);
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.PriSecPiePlot, this.paramsFn(false)).then(res => {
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
      prefix: "主次类目饼图",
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
      labelParam,
      chartOpen,
      activeKey,
      width,
      height,
      old_obj,
      category_color,
      modalVisible,
      resetColor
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

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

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
                        modalContent: this.modalContent,
                        isModal: true
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "opacity",
                        element_name: "主图透明度",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 1,
                        step: 0.1
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        name: "data_type",
                        param: chartParam,
                        param_name: "chartParam",
                        element_name: "数据类型",
                        radioArr: [
                          { name: "百分比+数值", value: "data_percent" },
                          { name: "百分比", value: "percent" }
                        ],
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        name: "point_num",
                        param_name: "chartParam",
                        param: chartParam,
                        element_name: "小数位数",
                        min: 0,
                        max: 10,
                        step: 1,
                        formValueChange: this.formValueChange,
                        placeholder: ""
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "标签设置",
                  "labelParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <div className="third-title tag-common-plot">
                      主图标签样式
                    </div>
                    <TagStyleComponent
                      {...{
                        param: labelParam,
                        param_name: "labelParam",
                        text_font: "main_label_font",
                        text_size: "main_label_size",
                        formValueChange: this.formValueChange,
                        classType: "main-label-color",
                        color_key: "main_label_color",
                        style: { display: "none" },
                        styleOther: { marginTop: "20px" }
                      }}
                    />
                    <div className="third-title tag-common-plot">
                      副图标签样式
                    </div>
                    <TagStyleComponent
                      {...{
                        param: labelParam,
                        param_name: "labelParam",
                        text_font: "other_label_font",
                        text_size: "other_label_size",
                        formValueChange: this.formValueChange,
                        classType: "other-label-color",
                        color_key: "other_label_color",
                        style: { display: "none" },
                        styleOther: { marginTop: "20px" }
                      }}
                    />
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

export default PriSecPiePlot;
