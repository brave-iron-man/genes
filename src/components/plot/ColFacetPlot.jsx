import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";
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
const sizeRe = /^([1-9]|10)?$/;
const opacityRe = /^(0(\.[0-9]?)?|1)?$/;
const rotateArr = [0, 30, 45, 60];

const blurObj = {
  dot_size: 5,
  dot_opacity: 0.8
};

const dotType = [
  {
    name: (
      <span
        style={{
          display: "flex",
          alignItems: "center"
        }}
      >
        <IconFontSymbol
          icon="icon-circle2"
          style={{ fontSize: 18, marginRight: 5 }}
        />
        圆形
      </span>
    ),
    value: "circle"
  },
  {
    name: (
      <span
        style={{
          display: "flex",
          alignItems: "center"
        }}
      >
        <IconFontSymbol
          icon="icon-rect1"
          style={{ fontSize: 18, marginRight: 5 }}
        />
        正方形
      </span>
    ),
    value: "square"
  },
  {
    name: (
      <span
        style={{
          display: "flex",
          alignItems: "center"
        }}
      >
        <IconFontSymbol
          icon="icon-triangle4"
          style={{ fontSize: 18, marginRight: 5 }}
        />
        三角形
      </span>
    ),
    value: "triangle"
  },
  {
    name: (
      <span
        style={{
          display: "flex",
          alignItems: "center"
        }}
      >
        <IconFontSymbol
          icon="icon-diamond2"
          style={{ fontSize: 18, marginRight: 5 }}
        />
        菱形
      </span>
    ),
    value: "diamond"
  }
];

export default class ColFacetPlot extends Component {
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
    plot_data: [],

    legendColor: [],
    modalVisible: false,

    color_name: "NPG",
    dot_type: "circle",
    dot_opacity: 0.8,
    dot_size: 5,
    colorArr: discreteColorsCollection["NPG"],

    x_label_color: "#000000",
    x_label_font: "Arial",
    x_label_size: 12,
    x_label_rotate: 0,

    y_label_color: "#000000",
    y_label_font: "Arial",
    y_label_size: 12,

    plane_label_color: "#000000",
    plane_label_font: "Arial",
    plane_label_size: 12,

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
    } else if (sessionStorage.getItem("ColFacetPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("ColFacetPlot")),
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
    sessionStorage.removeItem("ColFacetPlot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorArr } = this.state;
    handleFetchGet(api.common_sample + "?plot_type=ColFacetPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
              plot_file_path: data.data.data_path,
              ...this.dataFn(data.json.plot_data, colorArr)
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
              plot_data: data.plot_data.plot_data,
              ...this.dataFn(data.plot_data.plot_data, colorArr)
            },
            () => {
              this.g2Fn();
              sessionStorage.setItem(
                "ColFacetPlot",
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
      plot_name: "ColFacetPlot",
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
            plot_data: data.plot_data.plot_data,
            ...this.dataFn(data.plot_data.plot_data, colorArr)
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
                "ColFacetPlot",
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
          sessionStorage.setItem("ColFacetPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  dataFn = (data, color) => {
    let arr = [];
    let legendColor = [];
    data.forEach(item => {
      arr.push(item.sample);
    });
    arr = Array.from(new Set(arr));
    arr.forEach((item, index) => {
      legendColor.push({
        name: item,
        selected: !index,
        color: color[index % color.length]
      });
    });
    return {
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
    if (type === "dot_opacity") {
      if (!opacityRe.test(value)) return;
    } else if (type === "dot_size") {
      if (!sizeRe.test(value)) return;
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
    if (key.includes("xAxisLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisLabelSet-label-color",
          "xAxisLabelSet",
          "x_label_color"
        );
      });
    }
    if (key.includes("yAxisLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisLabelSet-label-color",
          "yAxisLabelSet",
          "y_label_color"
        );
      });
    }
    if (key.includes("planeLabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#planeLabelSet-label-color",
          "planeLabelSet",
          "plane_label_color"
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
      "列分面图",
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
      dot_type,
      dot_opacity,
      dot_size,

      x_label_color,
      x_label_font,
      x_label_size,
      x_label_rotate,

      y_label_color,
      y_label_font,
      y_label_size,

      plane_label_color,
      plane_label_font,
      plane_label_size,

      legend_label_color,
      legend_label_font,
      legend_label_size
    } = this.state;
    document.querySelector("#pci-img-bubble").innerHTML = "";

    let chart = new G2.Chart({
      forceFit: true,
      renderer: "svg",
      padding: [35, 50, 60, 80],
      container: "pci-img-bubble",
      // height: window.innerHeight,
      height: document.querySelector("#pci-img-bubble").offsetHeight
    });

    chart.source(plot_data, {
      x: {
        sync: true
      },
      y: {
        sync: true
      },
      sample: {
        sync: true
      }
    });

    chart.facet("rect", {
      fields: ["group"],
      padding: 15,
      colTitle: {
        offsetY: -15,
        style: {
          textAlign: "center",
          fill: plane_label_color,
          fontSize: plane_label_size,
          fontFamily: plane_label_font
        }
      },
      eachView: function eachView(view) {
        view
          .point()
          .position("x*y")
          .color("sample", colorArr)
          .shape(dot_type)
          .opacity(Number(dot_opacity))
          .size(Number(dot_size));

        view.axis("x", {
          label: {
            // offset: 20,
            textStyle: {
              fill: x_label_color,
              rotate: x_label_rotate,
              fontSize: x_label_size,
              fontFamily: x_label_font
            }
          }
        });

        view.axis("y", {
          label: {
            textStyle: {
              fill: y_label_color,
              fontSize: y_label_size,
              fontFamily: y_label_font
            }
          }
        });
      }
    });

    chart.tooltip({
      showTitle: false,
      itemTpl:
        '<li data-index={index} style="margin-bottom:4px;">' +
        '<span style="background-color:{color};" class="g2-tooltip-marker"></span>' +
        "{name}<br/>" +
        '<span style="padding-left: 16px">X：{title}</span><br/>' +
        '<span style="padding-left: 16px">Y：{value}</span><br/>' +
        "</li>"
    });
    chart.legend({
      textStyle: {
        fill: legend_label_color,
        fontSize: legend_label_size,
        fontFamily: legend_label_font
      }
    });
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
      dot_type,
      dot_opacity,
      dot_size,

      x_label_color,
      x_label_font,
      x_label_size,
      x_label_rotate,

      y_label_color,
      y_label_font,
      y_label_size,

      plane_label_color,
      plane_label_font,
      plane_label_size,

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
              title="列分面图"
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
                  <SelectComponent
                    labelName="点的形状"
                    value={dot_type}
                    selectArr={dotType}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "dot_type")}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    // startMin={0.1}
                    // sliderMin={0.1}
                    sliderMax={1}
                    labelName="点透明度"
                    sliderValue={Number(dot_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "dot_opacity", "slider")
                    }
                    inputValue={dot_opacity.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "dot_opacity");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "dot_opacity", "input")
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
                  <InputAddonComponent
                    inputValue={dot_size}
                    labelName="点的大小"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "dot_size")}
                    onChange={e => this.inputChange(e.target.value, "dot_size")}
                    placeholder="默认值为5，区间为[1-10]"
                  />
                </Panel>
                <Panel
                  key="xAxisLabelSet"
                  header={
                    <TooltipComponent
                      content="X轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotate}
                    colorClass="xAxisLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "rotate"
                          ? "x_label_rotate"
                          : "x_label_font";
                      this.selectChange(value, font, "xAxisLabelSet");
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
                  key="yAxisLabelSet"
                  header={
                    <TooltipComponent
                      content="Y轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    colorClass="yAxisLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "yAxisLabelSet");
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
                  key="planeLabelSet"
                  header={
                    <TooltipComponent
                      content="面标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorBg={plane_label_color}
                    sizeValue={plane_label_size}
                    familyValue={plane_label_font}
                    colorClass="planeLabelSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "plane_label_size"
                          : "plane_label_font";
                      this.selectChange(value, font, "planeLabelSet");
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
