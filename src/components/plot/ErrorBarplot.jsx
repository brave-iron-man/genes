import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  colorNameObj,
  lineShapeStatic,
  familyStaticArr,
  fontSizeStaticArr,
  gradienLineColors,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  heatMapColors,
  SingleCheckbox,
  SliderComponent,
  SwitchComponnet,
  heatMapColorsArr,
  TooltipComponent,
  ThemeSetComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  CustomColorComponent,
  ChartColorsComponent,
  SelectInputComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  TableSubmitComponent
} from "../common/plotCommon/PlotComponent";
import {
  CheckedGroup,
  RadioWordwrap,
  ColpickComponent,
  SelectOwnComponent,
  InputAddonComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";

const { Panel } = Collapse;

let timer = null;
// let re = /^(0|0\.?|0\.[0-9]*|1)$/;
const re = /^(0|[1-9]+[0-9]*)$/;
const capsizeRe = /^(0\.?|0\.0[0-9]*|0\.1?)$/;
const percentRe = /^(0\.?|0\.0[0-9]*|0\.1?|[1-9][0-9]?(\.?|\.[0-9]*)|100)$/;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  }
];

const groupArr = [
  {
    name: "数据不含分组",
    value: "false"
  },
  {
    name: "第一列为分组",
    value: "true"
  }
];

const fillModeArr = [
  {
    name: "颜色",
    value: "color"
  },
  {
    name: "图案",
    value: "pattern"
  },
  {
    name: "无",
    value: "boxonly "
  }
];

const errorRangeArr = [
  {
    name: "无",
    value: "None"
  },
  {
    name: "标准差",
    value: "sd"
  },
  {
    name: "百分比",
    value: "percent"
  }
];

const rotateArr = [-90, -60, -45, 0, 45, 60, 90];
const legendPositionArr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default class ErrorBarplot extends Component {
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

    columns: [],
    plot_data: [],
    dataSource: [],

    settings_group: true,
    settings_style: "color",
    chartColor: "second_color",

    draw_params_alpha: 0.75,
    gridSwitch: true,
    gridChecked: true,
    grid_params_ls: "longdashdot",
    grid_params_color: "#000",
    grid_params_lw: 1,
    errorSwitch: true,
    draw_params_errcolor: "#000",
    draw_params_errwidth: 3,
    draw_params_capsize: 0.03,
    barSwitch: true,
    draw_params_ls: "solid",
    draw_params_edgecolor: "#000",
    draw_params_lw: 2,
    draw_params_ci: "standard",
    errorInput: 95,
    checkedAll: false,
    indeterminate: false,

    groupcheckedArr: [],

    hue_order: [],

    x_label_params_title: "",
    x_label_params_font: "Arial",
    x_label_params_fontsize: 24,
    x_label_params_color: "#000000",
    x_tick_params_labelfont: "Arial",
    x_tick_params_labelsize: 12,
    x_tick_params_labelcolor: "#000000",
    x_tick_params_labelrotation: 45,

    y_label_params_title: "",
    y_label_params_font: "Arial",
    y_label_params_fontsize: 16,
    y_label_params_color: "#000000",
    y_tick_params_labelfont: "Arial",
    y_tick_params_labelsize: 12,
    y_tick_params_labelcolor: "#000000",

    legend_parmas_title: "",
    legend_parmas_title_size: 16,
    legend_parmas_title_font: "Arial",
    legend_parmas_label_size: 12,
    legend_parmas_label_font: "Arial",
    legend_parmas_pos: 0
  };

  componentDidMount() {
    // const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id
    //   });
    // } else if (sessionStorage.getItem("gradientLine")) {
    //   this.setState(
    //     {
    //       ...JSON.parse(sessionStorage.getItem("gradientLine"))
    //     },
    //     () => {
    //       this.draw();
    //     }
    //   );
    // } else {
    //   this.sampleFn("default");
    // }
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
    sessionStorage.removeItem("gradientline");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TimeLinePlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.draw();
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
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.param_data,
              ...data.plot_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.draw();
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

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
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
    let { chartType } = this.state;
    if (name === "chartType") {
      chartType.forEach((item, index) => {
        chartType[index].checked = false;
      });
      chartType[value].checked = true;
      obj.chartType = chartType;
    } else if (
      name === "draw_params_lw" ||
      name === "grid_params_lw" ||
      name === "draw_params_errwidth"
    ) {
      if (!(!value.length || re.test(value))) return;
      obj[name] = value;
    } else if (name === "draw_params_capsize") {
      if (!(!value.length || capsizeRe.test(value))) return;
      obj[name] = value;
    } else if (name === "settings_group") {
      obj[name] = JSON.parse(value);
    } else if (name === "draw_params_alpha") {
      if (type === "input") {
        if (!(!value.length || (re.test(value) && value <= 1))) return;
      }
      obj[name] = value;
    } else if (name === "errorInput") {
      if (!(!value.length || percentRe.test(value))) return;
      obj[name] = value;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      // this.updateFn();
      // this.draw();
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-grid-color",
          "chartSet",
          "grid_params_color"
        );
        this.bindColpickMethods(
          "#chartSet-error-color",
          "chartSet",
          "draw_params_errcolor"
        );
        this.bindColpickMethods(
          "#chartSet-bar-color",
          "chartSet",
          "draw_params_edgecolor"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_label_params_color"
        );
        this.bindColpickMethods(
          "#xAxisSet-text-color",
          "xAxisSet",
          "x_tick_params_labelcolor"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_label_params_color"
        );
        this.bindColpickMethods(
          "#yAxisSet-text-color",
          "yAxisSet",
          "y_tick_params_labelcolor"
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
            // this.updateFn();
            // this.draw();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  dataFn = (arr, first, second) => {
    let total = arr.reduce(function(prev, curr) {
      return prev + curr;
    });
    let one = Math.floor((arr[0] / total) * 100);
    let two = 100 - one;
    return {
      one,
      two,
      [first]: arr[0],
      [second]: arr[1]
    };
  };

  draw = () => {
    const {
      plot_data,

      chartColor,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;
    if (!plot_data.length) return;
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) {
      message.warning("暂无数据！");
      return;
    }
    let svg = document.querySelector("#pc-img-box-diagram svg");
    downloadImg(
      svg,
      "TimeLinePlot",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      columns,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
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
      plot_name: "TimeLinePlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              ...data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "gradientline",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          this.draw();
          history.replace(location.pathname);
          sessionStorage.setItem("gradientline", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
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

      columns,
      dataSource,
      settings_group,

      settings_style,
      chartColor,
      draw_params_alpha,
      grid_params_ls,
      grid_params_color,
      grid_params_lw,
      draw_params_errcolor,
      draw_params_errwidth,
      draw_params_capsize,
      gridSwitch,
      errorSwitch,
      barSwitch,
      draw_params_ls,
      draw_params_edgecolor,
      draw_params_lw,
      gridChecked,
      draw_params_ci,
      errorInput,
      checkedAll,
      indeterminate,
      groupcheckedArr,

      x_title,
      x_text_font,
      x_text_size,
      x_text_color,
      x_title_font,
      x_title_size,
      x_title_color,
      x_text_rotate,

      x_label_params_title,
      x_label_params_font,
      x_label_params_fontsize,
      x_label_params_color,
      x_tick_params_labelfont,
      x_tick_params_labelsize,
      x_tick_params_labelcolor,
      x_tick_params_labelrotation,

      y_label_params_title,
      y_label_params_font,
      y_label_params_fontsize,
      y_label_params_color,
      y_tick_params_labelfont,
      y_tick_params_labelsize,
      y_tick_params_labelcolor,

      legend_parmas_title,
      legend_parmas_title_size,
      legend_parmas_title_font,
      legend_parmas_label_size,
      legend_parmas_label_font,
      legend_parmas_pos
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="误差条形图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "absolute",
                  top: 20,
                  right: 9,
                  zIndex: 1
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)",
                  overflow: "auto"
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
              submitTxt={submitTxt}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <SelectOwnComponent
              placeholder="请选择"
              labelName="分组信息"
              selectValue={settings_group.toString()}
              selectArr={groupArr}
              selectChange={value => this.selectChange(value, "settings_group")}
              selectBoxStyle={{
                display: tab ? "none" : "block"
              }}
              labelNameStyle={{
                display: "block",
                fontSize: 14,
                fontWeight: "bold",
                fontFamily: "PingFang",
                color: "rgba(0, 0, 0, 0.8)",
                marginBottom: 20
              }}
              selectStyle={{
                width: 250,
                marginLeft: 0
              }}
            />
            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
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
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={settings_style}
                    labelName="填充模式"
                    radioArr={fillModeArr}
                    radioChange={value =>
                      this.selectChange(value, "settings_style")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: 25
                    }}
                    radioStyle={{
                      marginTop: 15
                    }}
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    disabled={settings_style === "color" ? false : true}
                    selectValue={chartColor}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    selectStyle={{
                      width: 230,
                      marginLeft: 106
                    }}
                    labelNameStyle={{
                      display: "none"
                      // width: 86,
                      // marginRight: 20
                    }}
                    chartColorsBox={{
                      marginTop: 25,
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                  />
                  <NodeSizeInput
                    step={0.001}
                    labelName="透明度"
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                    endMax={1}
                    sliderMax={1}
                    sliderValue={Number(draw_params_alpha)}
                    sliderChange={value =>
                      this.selectChange(value, "draw_params_alpha", "slider")
                    }
                    inputValue={draw_params_alpha.toString()}
                    inputChange={e =>
                      this.selectChange(
                        e.target.value,
                        "draw_params_alpha",
                        "input"
                      )
                    }
                  />
                  <SwitchComponnet
                    checked={barSwitch}
                    labelName="柱形边框设置"
                    switchChange={checked =>
                      this.selectChange(checked, "barSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                  />
                  <div className={`${barSwitch ? "" : " hide"}`}>
                    <SelectOwnComponent
                      labelName="线条样式"
                      selectValue={draw_params_ls}
                      selectArr={lineShapeStatic}
                      selectChange={value =>
                        this.selectChange(value, "draw_params_ls")
                      }
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        fontSize: 14,
                        whiteSpace: "nowrap",
                        fontFamily: "PingFang"
                      }}
                      selectStyle={{
                        width: 230,
                        marginLeft: 20
                      }}
                      selectBoxStyle={{
                        marginTop: 25,
                        paddingLeft: 25,
                        marginBottom: 25
                      }}
                    />

                    <CustomColorComponent
                      colorBg={draw_params_edgecolor}
                      labelName="线条颜色"
                      colorClass="chartSet-bar-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 3]"
                      inputValue={draw_params_lw}
                      onChange={e =>
                        this.selectChange(e.target.value, "draw_params_lw")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>

                  <SwitchComponnet
                    checked={gridSwitch}
                    labelName="网格线设置"
                    switchChange={checked =>
                      this.selectChange(checked, "gridSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                  />
                  <div className={`${gridSwitch ? "" : " hide"}`}>
                    <SingleCheckbox
                      labelName="网格线"
                      checkedName="显示"
                      checked={gridChecked}
                      checkedChange={e =>
                        this.selectChange(e.target.checked, "gridChecked")
                      }
                      singleBoxStyle={{
                        marginTop: 25
                      }}
                    />

                    <SelectOwnComponent
                      labelName="线条样式"
                      selectValue={grid_params_ls}
                      selectArr={lineShapeStatic}
                      selectChange={value =>
                        this.selectChange(value, "grid_params_ls")
                      }
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        fontSize: 14,
                        whiteSpace: "nowrap",
                        fontFamily: "PingFang"
                      }}
                      selectStyle={{
                        width: 230,
                        marginLeft: 20
                      }}
                      selectBoxStyle={{
                        marginTop: 25,
                        paddingLeft: 25,
                        marginBottom: 25
                      }}
                    />

                    <CustomColorComponent
                      colorBg={grid_params_color}
                      labelName="线条颜色"
                      colorClass="chartSet-grid-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 3]"
                      inputValue={grid_params_lw}
                      onChange={e =>
                        this.selectChange(e.target.value, "grid_params_lw")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>

                  <SwitchComponnet
                    checked={errorSwitch}
                    labelName="误差线设置"
                    switchChange={checked =>
                      this.selectChange(checked, "errorSwitch")
                    }
                    switchBoxStyle={{
                      marginTop: 25
                    }}
                  />
                  <div className={`${errorSwitch ? "" : " hide"}`}>
                    <SelectInputComponent
                      suffix="%"
                      labelName="置信区间"
                      selectValue={draw_params_ci}
                      inputValue={errorInput}
                      selectArr={errorRangeArr}
                      selectChange={value =>
                        this.selectChange(value, "draw_params_ci")
                      }
                      inputChange={e =>
                        this.selectChange(e.target.value, "errorInput")
                      }
                      selectInputBox={{
                        marginTop: 25
                      }}
                      inputStyle={{
                        display: draw_params_ci === "percent" ? "block" : "none"
                      }}
                    />

                    <CustomColorComponent
                      colorBg={draw_params_errcolor}
                      labelName="线条颜色"
                      colorClass="chartSet-error-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 20
                      }}
                      customTemplatStyle={{
                        width: 230
                      }}
                    />
                    <InputAddonComponent
                      labelName="线条粗细"
                      placeholder="取值范围建议在[0, 5]"
                      inputValue={draw_params_errwidth}
                      onChange={e =>
                        this.selectChange(
                          e.target.value,
                          "draw_params_errwidth"
                        )
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                    <InputAddonComponent
                      labelName="帽子粗细"
                      placeholder="取值范围[0, 0.1]"
                      inputValue={draw_params_capsize}
                      onChange={e =>
                        this.selectChange(e.target.value, "draw_params_capsize")
                      }
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginLeft: 25,
                        marginRight: 20
                      }}
                      inputStyle={{
                        width: 230,
                        marginLeft: 0
                      }}
                    />
                  </div>
                </Panel>
                <Panel
                  key="paramsSet"
                  header={
                    <TooltipComponent content="参数调整" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <CheckedGroup
                    labelName="分组选择"
                    checkedAll={checkedAll}
                    indeterminate={indeterminate}
                    checkedArr={groupcheckedArr}
                    // checkedChange={this.checkedChange}
                    checkedWrapStyle={{ marginLeft: 13 }}
                    // checkedAllChange={this.checkedAllChange}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    checkedWrapStyle={{
                      marginLeft: 20
                    }}
                    checkedGroupStyle={{ marginBottom: 30, paddingLeft: 25 }}
                    checkboxWrapStyle={{
                      width: 230
                    }}
                    checkboxSpanStyle={{ width: 164 }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_label_params_title}
                    colorBg={x_label_params_color}
                    sizeValue={x_label_params_fontsize}
                    familyValue={x_label_params_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_label_params_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_params_fontsize"
                          : "x_label_params_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    colorBg={x_tick_params_labelcolor}
                    sizeValue={x_tick_params_labelsize}
                    familyValue={x_tick_params_labelfont}
                    rotateValue={x_tick_params_labelrotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_tick_params_labelsize"
                          : type === "family"
                          ? "x_tick_params_labelfont"
                          : "x_tick_params_labelrotation";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_label_params_title}
                    colorBg={y_label_params_color}
                    sizeValue={y_label_params_fontsize}
                    familyValue={y_label_params_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_label_params_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_params_fontsize"
                          : "y_label_params_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_tick_params_labelcolor}
                    sizeValue={y_tick_params_labelsize}
                    familyValue={y_tick_params_labelfont}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_tick_params_labelsize"
                          : "y_tick_params_labelfont";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    colorHide={true}
                    inputValue={legend_parmas_title}
                    sizeValue={legend_parmas_title_size}
                    familyValue={legend_parmas_title_font}
                    inputChange={e =>
                      this.selectChange(e.target.value, "legend_parmas_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_parmas_title_size"
                          : "legend_parmas_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    colorWrapStyle={{
                      display: "none"
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorHide={true}
                    sizeValue={legend_parmas_label_size}
                    familyValue={legend_parmas_label_font}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_parmas_label_size"
                          : "legend_parmas_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                  />

                  <SelectOwnComponent
                    labelName="方向"
                    selectValue={legend_parmas_pos}
                    selectArr={legendPositionArr}
                    selectChange={value =>
                      this.selectChange(value, "legend_parmas_pos")
                    }
                    selectBoxStyle={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      fontSize: 14,
                      width: 86,
                      marginLeft: 25,
                      marginRight: 20
                    }}
                    selectStyle={{
                      width: 230,
                      marginLeft: 0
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
