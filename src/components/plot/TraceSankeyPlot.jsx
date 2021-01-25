import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import $ from "jquery";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  heatMapColors,
  SliderComponent,
  heatMapColorsArr,
  TooltipComponent,
  discreteColorsArr,
  ThemeSetComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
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
let timerInput = null;
let re = /^(0|[1-9][0-9]?|100)$/;
let reNumber = /^[0-9]+$/;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

const sankeyArr = [
  {
    name: "彩色",
    value: "colour"
  },
  {
    name: "渐变",
    value: "gradient"
  },
  {
    name: "灰色",
    value: "solid"
  }
];

export default class TraceSankeyPlot extends Component {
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

    chartColor: "AAAS",
    linkColor: "colour",
    linkOpacity: 75,
    nodeWidth: "20",
    paddingLeft: "50",
    paddingRight: "50",
    paddingTop: 30,
    paddingBottom: 40,
    labelPaddingTop: 30,
    chartType: [
      {
        checked: true,
        title: "水平",
        icon: "icon-xg_level",
        iconActive: "icon-x_level"
      },
      {
        checked: false,
        title: "垂直",
        icon: "icon-xg_vertical",
        iconActive: "icon-x_vertical"
      }
    ],

    l_text_size: "12",
    l_text_font: "Arial",
    l_text_color: "#000000",
    l_text_disabled: true
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("traceSankey")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("traceSankey"))
        },
        () => {
          this.draw();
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
    clearTimeout(timerInput);
    sessionStorage.removeItem("traceSankey");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TraceSankeyPlot")
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.json.plot_data,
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
              ...data.plot_data,
              ...data.param_data,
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
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      this.updateFn();
      // this.draw();
    });
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    let obj = {};
    if (type === "input") {
      if (!(!value.length || re.test(value))) return;
    }
    obj[name] = value;
    this.setState(
      {
        ...obj
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          this.updateFn();
          // this.draw();
        }, 1000);
      }
    );
  };

  inputChange = (value, name) => {
    if (value.length && !reNumber.test(value)) return;
    this.setState(
      {
        [name]: value
      },
      () => {
        // this.draw();
        this.updateFn();
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#label-set-color", "labelSet", "l_text_color");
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
            // this.draw();
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  draw = () => {
    const {
      plot_data,
      chartColor,
      chartType,
      linkColor,
      linkOpacity,
      nodeWidth,
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingBottom,
      labelPaddingTop,
      l_text_color,
      l_text_font,
      l_text_size,
      l_text_disabled
    } = this.state;
    let plotData = [];
    plot_data.forEach((item, index) => {
      plotData.push(item.from, item.to);
    });
    plotData = Array.from(new Set(plotData));
    plotData.forEach((item, index) => {
      plotData[index] = {
        from: item,
        nodeColor:
          discreteColorsCollection[chartColor][
            index % discreteColorsCollection[chartColor].length
          ]
      };
    });

    var chart = am4core.create("pc-img-box-diagram", am4charts.SankeyDiagram);
    chart.hiddenState.properties.opacity = 0; // this creates initial fade-in

    chart.data = [...plotData, ...plot_data];

    let hoverState = chart.links.template.states.create("hover");
    hoverState.properties.fillOpacity = 0.6;

    chart.dataFields.fromName = "from";
    chart.dataFields.toName = "to";
    chart.dataFields.value = "value";
    chart.dataFields.color = "nodeColor";

    chart.links.template.propertyFields.id = "id";
    if (linkColor !== "colour") {
      chart.links.template.colorMode = linkColor;
    }
    chart.links.template.fill = new am4core.InterfaceColorSet().getFor(
      "alternativeBackground"
    );
    chart.links.template.fillOpacity = 1 - linkOpacity / 100;

    // for right-most label to fit
    chart.paddingRight = Number(paddingRight);
    chart.paddingLeft = Number(paddingLeft);

    // make nodes draggable
    var nodeTemplate = chart.nodes.template;
    nodeTemplate.inert = true;
    nodeTemplate.readerTitle = "Drag me!";
    nodeTemplate.showSystemTooltip = true;
    nodeTemplate.width = Number(nodeWidth);
    if (chartType[1].checked) {
      nodeTemplate.nameLabel.rotation = 90;
      nodeTemplate.nameLabel.paddingLeft = labelPaddingTop;
      chart.paddingTop = paddingTop;
      chart.paddingBottom = paddingBottom;
    }
    nodeTemplate.nameLabel.label.fontSize = l_text_size;
    nodeTemplate.nameLabel.label.fill = l_text_color;
    nodeTemplate.nameLabel.label.fontFamily = l_text_font;
    nodeTemplate.nameLabel.label.disabled = !l_text_disabled;

    // make nodes draggable
    nodeTemplate.readerTitle = "Click to show/hide or drag to rearrange";
    nodeTemplate.showSystemTooltip = true;
    nodeTemplate.cursorOverStyle = am4core.MouseCursorStyle.pointer;

    // nodeTemplate.propertyFields.hidden = "disabled";
    chart.orientation = chartType[0].checked ? "horizontal" : "vertical";
    $("[aria-labelledby$=title]").hide();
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
      "追踪桑基图",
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
      // handleFetchPostJson(api.arc, {
      plot_name: "TraceSankeyPlot",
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
              sessionStorage.setItem("traceSankey", JSON.stringify(this.state));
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
  updateFn = value => {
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
          sessionStorage.setItem("traceSankey", JSON.stringify(this.state));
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

      chartColor,
      chartType,
      linkColor,
      linkOpacity,
      nodeWidth,
      paddingLeft,
      paddingRight,
      paddingBottom,
      labelPaddingTop,
      paddingTop,
      l_text_color,
      l_text_font,
      l_text_size,
      l_text_disabled
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="追踪桑基图"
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
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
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
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    labelName="颜色模式"
                    value={linkColor}
                    radioArr={sankeyArr}
                    radioChange={value => this.selectChange(value, "linkColor")}
                    radioStyle={{
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: 25
                    }}
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    selectStyle={{
                      width: 230
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    chartColorsBox={{
                      marginTop: 25,
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                  />
                  <ChartTypeComponent
                    iconArr={chartType}
                    selectChart={index => this.selectChange(index, "chartType")}
                    chartTypeBox={{
                      alignItems: "center",
                      paddingLeft: 25
                    }}
                    labelNameStyle={{
                      diplay: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    iconWrapStyle={{
                      marginBottom: 0
                    }}
                  />
                  <NodeSizeInput
                    labelName="填充透明度"
                    sliderValue={Number(linkOpacity)}
                    sliderChange={value =>
                      this.sliderChange(value, "linkOpacity", "slider")
                    }
                    inputValue={linkOpacity}
                    inputChange={e =>
                      this.sliderChange(e.target.value, "linkOpacity", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25,
                      alignItems: "baseline"
                    }}
                    labelNameStyle={{
                      marginRight: 11
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                    inputStyle={{
                      marginTop: 5
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                  />
                  <div className={`${chartType[0].checked ? "" : " hide"}`}>
                    <InputAddonComponent
                      inputValue={nodeWidth}
                      onChange={e =>
                        this.inputChange(e.target.value, "nodeWidth")
                      }
                      labelName="节点宽度"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                    <InputAddonComponent
                      inputValue={paddingLeft}
                      onChange={e =>
                        this.inputChange(e.target.value, "paddingLeft")
                      }
                      labelName="左边距"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                    <InputAddonComponent
                      inputValue={paddingRight}
                      onChange={e =>
                        this.inputChange(e.target.value, "paddingRight")
                      }
                      labelName="右边距"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                  </div>
                  <div className={`${chartType[1].checked ? "" : " hide"}`}>
                    <InputAddonComponent
                      inputValue={paddingTop}
                      onChange={e =>
                        this.inputChange(e.target.value, "paddingTop")
                      }
                      labelName="上边距"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                    <InputAddonComponent
                      inputValue={paddingBottom}
                      onChange={e =>
                        this.inputChange(e.target.value, "paddingBottom")
                      }
                      labelName="下边距"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                  </div>
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_text_color}
                    sizeValue={l_text_size}
                    familyValue={l_text_font}
                    sizeDisabled={!l_text_disabled}
                    fontDisabled={!l_text_disabled}
                    colorDisabled={!l_text_disabled}
                    checkedValue={l_text_disabled}
                    colorClass="label-set-color"
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "l_text_disabled")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "l_text_size" : "l_text_font";
                      this.selectChange(value, font, "labelSet");
                    }}
                    labelNumberStyle={{
                      display: "flex"
                    }}
                    labelNameStyle={{
                      display: "none",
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
                  <div className={`${chartType[1].checked ? "" : " hide"}`}>
                    <InputAddonComponent
                      inputValue={labelPaddingTop}
                      disabled={!l_text_disabled}
                      onChange={e =>
                        this.inputChange(e.target.value, "labelPaddingTop")
                      }
                      labelName="上边距"
                      labelNameStyle={{
                        diplay: "block",
                        width: 86,
                        marginRight: 10,
                        marginLeft: 25
                      }}
                      inputStyle={{
                        width: 230
                      }}
                      inputAddonStyle={{
                        marginTop: 25
                      }}
                    />
                  </div>
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
