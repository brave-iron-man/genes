import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as G2 from "@antv/g2";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  disGraColorsArr,
  SliderComponent,
  TooltipComponent,
  CloudTitleComponent,
  FileUploadComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  disGraColorsCollection,
  ThemeSetRotateComponent,
  MultiCheckedIconComponent
} from "./../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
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
import sankeyApi from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerInput = null;
let timerResize = null;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];

const radioArr = [
  {
    name: "上",
    value: "top"
  },
  {
    name: "下",
    value: "bottom"
  },
  {
    name: "右",
    value: "right-center"
  }
];

export default class FancyPie extends Component {
  state = {
    tab: 0,
    width: 0,
    height: 0,
    error: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    columns: [],
    plotData: [],
    dataSource: [],

    iconArr: [
      {
        checked: true,
        title: "花瓣饼图",
        icon: "icon-g_petal",
        iconActive: "icon-petal"
      },
      {
        checked: false,
        title: "三角饼图",
        icon: "icon-g_triangle",
        iconActive: "icon-triangle1"
      }
    ],

    chartStyleArr: [
      // {
      //   txt: "显示数值",
      //   checked: true
      // },
      {
        txt: "显示标签",
        checked: true
      }
    ],

    flowerR: 0.5,
    flowerSpace: 0.05,
    flowerShape: 0.5,
    chartColors: "AAAS",

    l_title_size: "12",
    l_title_font: "Arial",
    l_title_color: "#000000",

    legend_pos: "right-center"
  };

  componentDidMount() {
    this.container = document.getElementById("pc-img-box-svg");
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        this.drawFn();
      }
    );
    // const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id
    //   });
    // } else if (sessionStorage.getItem("fancyPie")) {
    //   this.setState(
    //     {
    //       ...JSON.parse(sessionStorage.getItem("fancyPie"))
    //     },
    //     () => {
    //       this.drawFn();
    //     }
    //   );
    // } else {
    //   this.sampleFn("default");
    // }
    // $(window).bind("resize", this.resizeFn);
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
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("fancyPie");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(sankeyApi.sankey_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              plotData: data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              this.drawFn();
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
    handleFetchPostJson(sankeyApi.sankey_preview, {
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
              plotData: data.plot_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path
            },
            () => {
              this.drawFn();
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

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        this.drawFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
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
    if (name === "family" || name === "size") {
      obj[name === "family" ? "l_title_font" : "l_title_size"] = value;
    } else {
      obj[name] = value;
    }
    this.setState(obj, () => {
      this.drawFn();
      // this.updateFn();
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { iconArr, chartStyleArr } = this.state;
    if (type === "chartType") {
      iconArr.forEach((item, i) => {
        iconArr[i].checked = false;
      });
      iconArr[index].checked = !value;
    } else {
      chartStyleArr[index].checked = value;
    }

    this.setState(
      {
        iconArr,
        chartStyleArr
      },
      () => {
        this.drawFn();
        // this.updateFn();
      }
    );
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    this.setState(
      {
        [name]: value
      },
      () => {
        this.drawFn();
        // this.updateFn();
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#label-set-title-color",
          "labelSet",
          "l_title_color"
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
            this.drawFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图
  drawFn = () => {
    const {
      width,
      height,

      plotData,

      iconArr,
      flowerR,
      chartColors,
      flowerSpace,
      flowerShape,
      chartStyleArr,

      l_title_size,
      l_title_font,
      l_title_color,

      legend_pos
    } = this.state;
    document.getElementById("pc-img-box-svg").innerHTML = "";
    var data = [
      {
        type: "分类一",
        value: 20
      },
      {
        type: "分类二",
        value: 18
      },
      {
        type: "分类三",
        value: 32
      },
      {
        type: "分类四",
        value: 15
      },
      // {
      //   type: "分类五",
      //   value: 15
      // },
      // {
      //   type: "分类六",
      //   value: 15
      // },
      // {
      //   type: "分类七",
      //   value: 15
      // },
      // {
      //   type: "分类八",
      //   value: 15
      // },
      // {
      //   type: "分类九",
      //   value: 15
      // },
      // {
      //   type: "分类四",
      //   value: 15
      // },
      // {
      //   type: "分类十",
      //   value: 15
      // },
      // {
      //   type: "分类十一",
      //   value: 15
      // },
      // {
      //   type: "分类十二",
      //   value: 15
      // },
      // {
      //   type: "分类十三",
      //   value: 15
      // },
      // {
      //   type: "分类十四",
      //   value: 15
      // },
      // {
      //   type: "分类十五",
      //   value: 15
      // },
      // {
      //   type: "分类十六",
      //   value: 15
      // },
      // {
      //   type: "分类十七",
      //   value: 15
      // },
      // {
      //   type: "分类十八",
      //   value: 15
      // },
      // {
      //   type: "分类十九",
      //   value: 15
      // },
      // {
      //   type: "分类二十",
      //   value: 15
      // },
      // {
      //   type: "分类二十一",
      //   value: 15
      // },
      // {
      //   type: "分类二十二",
      //   value: 15
      // },
      // {
      //   type: "分类二十三",
      //   value: 15
      // },
      // {
      //   type: "分类二十四",
      //   value: 15
      // },
      // {
      //   type: "分类二十五",
      //   value: 15
      // },
      // {
      //   type: "分类二十六",
      //   value: 15
      // },
      // {
      //   type: "分类二十七",
      //   value: 15
      // },
      // {
      //   type: "分类二十八",
      //   value: 15
      // },
      // {
      //   type: "分类二十九",
      //   value: 15
      // },
      // {
      //   type: "分类三十",
      //   value: 15
      // },
      // {
      //   type: "分类三十一",
      //   value: 15
      // },
      // {
      //   type: "分类三十二",
      //   value: 15
      // },
      // {
      //   type: "分类三十三",
      //   value: 15
      // },
      // {
      //   type: "分类三十四",
      //   value: 15
      // },
      // {
      //   type: "分类三十五",
      //   value: 15
      // },
      // {
      //   type: "分类三十六",
      //   value: 15
      // },
      {
        type: "Other",
        value: 15
      }
    ];

    // 根据比例，获取两点之间的点
    function getPoint(p0, p1, ratio) {
      return {
        x: (1 - ratio) * p0.x + ratio * p1.x,
        y: (1 - ratio) * p0.y + ratio * p1.y
      };
    }

    // 自定义 other 的图形，增加两条线
    G2.Shape.registerShape(
      "interval",
      `${iconArr[0].checked ? "triangleShape" : "platelet"}`,
      {
        draw: function draw(cfg, container) {
          cfg.points[1].y = cfg.points[1].y - flowerSpace;
          cfg.points[2].y = cfg.points[2].y - flowerSpace;
          var centerPoint = {
            x: cfg.points[3].x,
            y: (cfg.points[2].y + cfg.points[3].y) / 2
          };
          centerPoint = this.parsePoint(centerPoint);

          var points = this.parsePoints(cfg.points);
          var tmpPoint1 = getPoint(points[0], points[3], flowerShape);
          var tmpPoint2 = getPoint(points[1], points[2], flowerShape);

          var path = [];
          if (iconArr[0].checked) {
            path.push(["M", points[0].x, points[0].y]);
            path.push(["L", points[1].x, points[1].y]);
            path.push(["L", tmpPoint2.x, tmpPoint2.y]);
            path.push(["L", centerPoint.x, centerPoint.y]);
            path.push(["L", tmpPoint1.x, tmpPoint1.y]);
            path.push("Z");
          } else {
            path.push(["M", points[0].x, points[0].y]);
            path.push(["L", tmpPoint1.x, tmpPoint1.y]);
            path.push([
              "Q",
              points[3].x,
              points[3].y,
              centerPoint.x,
              centerPoint.y
            ]);
            path.push([
              "Q",
              points[2].x,
              points[2].y,
              tmpPoint2.x,
              tmpPoint2.y
            ]);
            path.push(["L", points[1].x, points[1].y]);
            path.push(["z"]);
          }

          return container.addShape("path", {
            attrs: {
              fill: cfg.color,
              path: path
              // lineWidth: 1,
              // stroke: "white"
            }
          });
        }
      }
    );

    this.drawInstance = new G2.Chart({
      container: "pc-img-box-svg",
      forceFit: true,
      // width: "100%",
      // height: height,
      // padding: 100,
      padding: "auto",
      options: {
        legends: {
          type: {
            custom: false,
            position: legend_pos
          }
        }
      }
    });

    this.drawInstance.source(data);
    this.drawInstance.coord("theta", {
      radius: flowerR
    });
    this.drawInstance
      .intervalStack()
      .position("value")
      .opacity(0)
      .color("type", disGraColorsCollection[chartColors])
      .shape(iconArr[0].checked ? "triangleShape" : "platelet")
      .label("type", {
        // labelLine: {
        //   lineWidth: 1, // 线的粗细
        //   stroke: "#ff8800", // 线的颜色
        //   lineDash: [2, 1] // 虚线样式
        // },
        textStyle: {
          fill: l_title_color, // 文本的颜色
          fontSize: l_title_size, // 文本大小
          fontFamily: l_title_font
          // fontWeight: "bold" // 文本粗细
        },
        formatter: function(value) {
          return chartStyleArr[0].checked ? value : null;
        }
      });

    this.drawInstance.render();
  };

  // 下载
  downloadButton = () => {
    let canvas = document.querySelector("#pc-img-box-svg canvas");
    if (!canvas) {
      message.warning("暂无数据！");
      return;
    }
    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "花式饼图";
    a.click();
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      width,
      height,
      cloudFile,
      submitTxt,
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
    handleFetchPostJson(sankeyApi.sankey, {
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              plotData: data.plot_data,
              project_id: data.project_id
            },
            () => {
              this.drawFn();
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
              sessionStorage.setItem("fancyPie", JSON.stringify(this.state));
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
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(sankeyApi.sankey, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.drawFn();
          history.replace(location.pathname);
          sessionStorage.setItem("fancyPie", JSON.stringify(this.state));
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

      iconArr,
      flowerR,
      chartColors,
      flowerSpace,
      flowerShape,
      chartStyleArr,

      l_title_size,
      l_title_font,
      l_title_color,

      legend_pos
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="花式饼图"
              helpTitle="查看帮助"
              helpBool={true}
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  top: 10,
                  right: 15
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-svg"
                className="pc-img-box-svg"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  minHeight: 480,
                  height: "calc(100% - 40px)"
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
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColors}
                    colorArrIcon={disGraColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "chartColors", "chartSet")
                    }
                    labelNameStyle={{
                      marginRight: 30
                    }}
                  />

                  <MultiCheckedIconComponent
                    iconArr={iconArr}
                    labelName="图表类型"
                    multiChange={(value, index) =>
                      this.multiChange(value, index, "chartType")
                    }
                    mutiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20
                    }}
                  />

                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartStyleArr}
                    checkboxChartChange={(value, index) =>
                      this.multiChange(value, index, "chartStyle")
                    }
                    labelNameStyle={{
                      marginRight: 6,
                      marginLeft: 30
                    }}
                    checkboxStyle={{
                      marginBottom: 20
                    }}
                    checkedContainer={{
                      marginTop: 25
                    }}
                  />

                  <SliderComponent
                    min={0}
                    max={1}
                    step={0.1}
                    labelName="花瓣形状"
                    lastIcon="icon-Sleek"
                    lastIconType="symbol"
                    firstIconType="symbol"
                    firstIcon="icon-sharp"
                    sliderValue={flowerShape}
                    sliderChange={value =>
                      this.sliderChange(value, "flowerShape", "chartSet")
                    }
                  />
                  <SliderComponent
                    min={0}
                    max={1}
                    step={0.1}
                    labelName="半径大小"
                    lastIcon="icon-big"
                    lastIconType="symbol"
                    firstIconType="symbol"
                    firstIcon="icon-small"
                    sliderValue={flowerR}
                    sliderChange={value =>
                      this.sliderChange(value, "flowerR", "chartSet")
                    }
                    sliderBox={{
                      marginTop: 15,
                      marginBottom: 15
                    }}
                  />
                  <SliderComponent
                    min={0}
                    max={0.1}
                    step={0.01}
                    labelName="形状间隙"
                    lastIconType="symbol"
                    firstIconType="symbol"
                    lastIcon="icon-large_gap"
                    firstIcon="icon-small_gap"
                    sliderValue={flowerSpace}
                    sliderChange={value =>
                      this.sliderChange(value, "flowerSpace", "chartSet")
                    }
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={l_title_color}
                    sizeValue={l_title_size}
                    familyValue={l_title_font}
                    colorClass="label-set-title-color"
                    selectChange={this.selectChange}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={legend_pos}
                    radioArr={radioArr}
                    labelName="图注位置"
                    radioChange={value =>
                      this.selectChange(value, "legend_pos")
                    }
                    labelNameStyle={{
                      marginLeft: 30,
                      marginRight: 12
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
