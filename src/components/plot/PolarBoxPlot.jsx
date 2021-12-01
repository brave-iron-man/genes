import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";
import * as echarts from "echarts";
import "echarts/extension/dataTool";
import * as G2 from "@antv/g2";
import * as DataSet from "@antv/data-set";
import $ from "jquery";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  downloadImg,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  valueArr,
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerSelect = null;
const radiusRe = /^(0(\.[0-9]?)?|1)?$/;
const rotateArr = [0, 30, 45, 60, 90, 270];

const blurObj = {
  inner_radius: 0.5
};

export default class PolarBoxPlot extends Component {
  state = {
    tab: 0,
    error: "",
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    zoomIn: false,
    columns: [],
    dataSource: [],
    plot_data: [
      {
        x: "Oceania",
        low: -1.9,
        q1: 1.5,
        median: 2.7,
        q3: 3.8,
        high: 7.0
      },
      {
        x: "East Europe",
        low: 0.06,
        q1: 2.3,
        median: 3.0,
        q3: 3.8,
        high: 5.9
      },
      {
        x: "Australia",
        low: -0.41,
        q1: 1.7,
        median: 3.0,
        q3: 3.8,
        high: 6.8
      },
      {
        x: "South America",
        low: 0.7,
        q1: 2.4,
        median: 3.0,
        q3: 3.6,
        high: 5.1
      },
      {
        x: "North Africa",
        low: 0.1,
        q1: 3.7,
        median: 5.3,
        q3: 7.1,
        high: 11.6
      },
      {
        x: "North America",
        low: 0.05,
        q1: 3.9,
        median: 5.1,
        q3: 6.5,
        high: 10.5
      },
      {
        x: "West Europe",
        low: -0.3,
        q1: 3.4,
        median: 5.1,
        q3: 6.4,
        high: 9.1
      },
      {
        x: "West Africa",
        low: -2.5,
        q1: 2.3,
        median: 4.5,
        q3: 6.26,
        high: 10.7
      }
    ],

    legendColor: [],
    modalVisible: false,
    colorArr: discreteColorsCollection["NPG"],

    color_name: "NPG",
    inner_radius: 0.5,

    inner_label_color: "#000000",
    inner_label_font: "Arial",
    inner_label_size: 12,

    outer_label_color: "#000000",
    outer_label_font: "Arial",
    outer_label_size: 12,

    legend_label_color: "#000000",
    legend_label_font: "Arial",
    legend_label_size: 12
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("PolarBoxPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("PolarBoxPlot")),
          zoomIn: false
        },
        () => {
          this.g2Fn();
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
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("PolarBoxPlot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=PolarBoxPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              ...this.dataFn(data.json.plot_data, data.json.category, colorArr)
            };
          }
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.g2Fn();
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
          let dataObj = columnsData(data);
          stateObj = {
            submitState: 0,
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorArr,
              project_id: id,
              submitState: 2,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              ...this.dataFn(
                data.plot_data.plot_data,
                data.plot_data.category,
                colorArr
              )
            },
            () => {
              this.g2Fn();
              sessionStorage.setItem(
                "PolarBoxPlot",
                JSON.stringify(this.state)
              );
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

  // 提交分析
  submitImg = () => {
    const { colorArr, submitState, plot_file_path } = this.state;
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
      data_file: plot_file_path,
      plot_name: "PolarBoxPlot",
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};

        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            project_id: data.project_id,
            ...this.dataFn(
              data.plot_data.plot_data,
              data.plot_data.category,
              colorArr
            )
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              this.g2Fn();
              sessionStorage.setItem(
                "PolarBoxPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("PolarBoxPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  dataFn = (data, category, color) => {
    let plot_data = [];
    let legendColor = [];
    let obj = echarts.dataTool.prepareBoxplotData(data, {
      layout: "horizontal"
    });
    obj.boxData.forEach((item, index) => {
      legendColor.push({
        name: category[index],
        selected: !index,
        color: color[index % color.length]
      });
      plot_data.push({
        x: category[index],
        low: item[0],
        q1: item[1],
        median: item[2],
        q3: item[3],
        high: item[4]
      });
    });

    return {
      plot_data,
      legendColor
    };
  };
  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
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
    let { legendColor } = this.state;
    if (name === "color_name") {
      let colorArr = discreteColorsCollection[value];
      legendColor.forEach((item, index) => {
        item.selected = !index;
        item.color = colorArr[index % colorArr.length];
      });
      obj = {
        colorArr,
        legendColor
      };
    }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        this.g2Fn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          this.g2Fn();
          clearTimeout(timerSelect);
          timerSelect = setTimeout(() => {
            this.updateFn();
          }, 500);
        }
      );
    }
  };

  inputChange = (value, type) => {
    if (type === "inner_radius") {
      if (!radiusRe.test(value)) return;
    }
    this.setState(
      {
        [type]: value
      },
      () => {
        this.g2Fn();
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
        }, 500);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("outerLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#outerLabelSet-label-color",
          "outerLabelSet",
          "outer_label_color"
        );
      });
    }
    if (key.includes("innerLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#innerLabelSet-label-color",
          "innerLabelSet",
          "inner_label_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#legendSet-label-color",
          "legendSet",
          "legend_label_color"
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
            this.g2Fn();
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.g2Fn();
      }
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, category_color, color_name) => {
    let obj = {};
    let color = discreteColorsCollection[color_name];
    if (type === "ok") {
      let colorArr = [];
      if (category_color.length >= color.length) {
        category_color.forEach(item => {
          colorArr.push(item.color);
        });
      } else {
        color.forEach((item, index) => {
          colorArr.push(
            category_color.length - 1 >= index
              ? category_color[index].color
              : item
          );
        });
      }
      obj = {
        colorArr,
        color_name,
        legendColor: category_color
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.g2Fn();
          this.updateFn();
        }
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      zoomIn,
      columns,
      colorArr,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      legendColor,
      submitState,
      modalVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-bubble svg");
    downloadImg(
      svg,
      "极坐标箱线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 绘图方法
  g2Fn = () => {
    const {
      colorArr,
      plot_data,

      color_name,
      inner_radius,

      inner_label_color,
      inner_label_font,
      inner_label_size,

      outer_label_color,
      outer_label_font,
      outer_label_size,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    document.querySelector("#pci-img-bubble").innerHTML = "";
    // if (chart) {
    //   console.log(111);
    //   chart.destroy();
    //   chart.clear();
    //   chart.clearInner();
    // }
    G2.Global.colors = colorArr;

    let DataView = DataSet.DataView;
    let dv = new DataView().source(plot_data);
    dv.transform({
      type: "map",
      callback: function callback(obj) {
        obj.range = [obj.low, obj.q1, obj.median, obj.q3, obj.high];
        return obj;
      }
    });

    let chart = new G2.Chart({
      forceFit: true,
      renderer: "svg",
      padding: [60, 50, 100, 50],
      container: "pci-img-bubble",
      // height: window.innerHeight,
      height: document.querySelector("#pci-img-bubble").offsetHeight
    });

    chart.source(dv, { range: {} });

    chart.tooltip({
      showTitle: false,
      itemTpl:
        '<li data-index={index} style="margin-bottom:4px;">' +
        '<span style="background-color:{color};" class="g2-tooltip-marker"></span>' +
        "{name}<br/>" +
        '<span style="padding-left: 16px">最大值：{high}</span><br/>' +
        '<span style="padding-left: 16px">上四分位数：{q3}</span><br/>' +
        '<span style="padding-left: 16px">中位数：{median}</span><br/>' +
        '<span style="padding-left: 16px">下四分位数：{q1}</span><br/>' +
        '<span style="padding-left: 16px">最小值：{low}</span><br/>' +
        "</li>"
    });
    chart.coord("polar", {
      radius: 1,
      // radius: 0.8,
      innerRadius: inner_radius
      // startAngle: -Math.PI / 6,
      // endAngle: (7 * Math.PI) / 6
    });

    chart.axis("x", {
      label: {
        textStyle: {
          fill: inner_label_color,
          fontSize: inner_label_size,
          fontFamily: inner_label_font
        }
      }
    });

    chart.axis("range", {
      label: {
        textStyle: {
          fill: outer_label_color,
          fontSize: outer_label_size,
          fontFamily: outer_label_font
        }
      }
    });

    chart.legend({
      textStyle: {
        fill: legend_label_color,
        fontSize: legend_label_size,
        fontFamily: legend_label_font
      }
    });

    chart
      .schema()
      .position("x*range")
      .shape("box")
      .size(60)
      .active(true)
      .color("x")
      .tooltip(
        "x*low*q1*median*q3*high",
        function (x, low, q1, median, q3, high) {
          return {
            name: x,
            low: low,
            q1: q1,
            median: median,
            q3: q3,
            high: high
          };
        }
      );
    chart.render();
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

      zoomIn,
      columns,
      dataSource,

      color_name,
      inner_radius,

      outer_label_color,
      outer_label_font,
      outer_label_size,

      inner_label_color,
      inner_label_font,
      inner_label_size,

      legend_label_color,
      legend_label_font,
      legend_label_size,

      legendColor,
      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={legendColor}
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="极坐标箱线图"
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-bubble"
                className={`pci-img-bubble ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "90%",
                  minWidth: 500,
                  height: "90%",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  background: "#fff"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    customColorChange={this.customColorChange}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    // startMin={0.1}
                    // sliderMin={0.1}
                    sliderMax={1}
                    labelName="内圆半径"
                    sliderValue={Number(inner_radius)}
                    sliderChange={value =>
                      this.selectChange(value, "inner_radius", "slider")
                    }
                    inputValue={inner_radius.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "inner_radius");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "inner_radius", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 30,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 9,
                      marginTop: -6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                </Panel>
                <Panel
                  key="outerLabelSet"
                  header={
                    <TooltipComponent
                      content="内标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={outer_label_color}
                    sizeValue={outer_label_size}
                    familyValue={outer_label_font}
                    colorClass="outerLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "outer_label_size"
                          : "outer_label_font";
                      this.selectChange(value, font, "outerLabelSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="innerLabelSet"
                  header={
                    <TooltipComponent
                      content="外标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={inner_label_color}
                    sizeValue={inner_label_size}
                    familyValue={inner_label_font}
                    colorClass="innerLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "inner_label_size"
                          : "inner_label_font";
                      this.selectChange(value, font, "innerLabelSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyValue={legend_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="legendSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : type === "rotate"
                          ? "legend_label_rotate"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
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
