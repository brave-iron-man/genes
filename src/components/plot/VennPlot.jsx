import React, { Component } from "react";
import { Input, Icon, Select, message } from "antd";
import ExportJsonExcel from "js-export-excel";
import { columnsData, storageFn, fontSizeArr } from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  setItem,
  getItem,
  removeItem,
  debounceOther
} from "../../utils/tableMethods";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  CategorySet,
  NumberSet
} from "../common/plotCommon/SetComponent";
import { getUrlParam } from "../../utils/commonMethod";
import api from "../../fetch/fetch";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../utils/canvas2svg";
import "../../utils/jvenn";
import "../../style/venn";

const { TextArea } = Input;
const { Option } = Select;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  }
];
// 图表设置数组
const plotStyleLayout = [
  {
    chart: "chart-type-one",
    default: "venn-classic",
    active: "venn-classiced",
    absolute: "absolute-one",
    absoluteOne: "absolute-one-item1",
    absoluteTwo: "absolute-one-item2",
    title: "经典韦恩图"
  },
  {
    chart: "chart-type-two",
    default: "venn-sawtooth",
    active: "venn-sawtoothed",
    absolute: "absolute-two",
    absoluteOne: "absolute-two-item1",
    absoluteTwo: "absolute-two-item2",
    title: "齿轮韦恩图"
  }
];

const classFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

// 导出数据转换
const transformExcelExport = params => {
  if (!params || (params && !params.length)) {
    message.warning("暂无数据！");
    return;
  }
  let arr = [];
  let option = {};
  option.fileName = `数据信息`;
  params.forEach(item => {
    arr.push({
      value: item
    });
  });
  option.datas = [
    {
      sheetData: [...arr],
      sheetName: "sheet",
      sheetFilter: ["value"],
      sheetHeader: ["数据"]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};

export default class Venn extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，2：禁止提交
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      plot_file_path: "", //文件路径
      plot_style: "classic", //图表样式
      class_font: "Arial", //类别字体
      class_fontsize: "12", //类别字号
      class_fontcolor: "", //类别字体颜色
      class_color: "", //类别填充颜色
      num_font: "Arial", //数值字体
      num_fontsize: "12", //数值字号
      num_fontcolor: "666666", //数值颜色
      num_fontcolorrgb: "RGB(102, 102, 102)", //数值颜色rgb
      project_id: "", //项目ID
      vennValue: "",
      labelName: "",
      labelFill: "",
      labelArr: [], //类别名
      labelOtherArr: [],
      plotStyle: ["classic", "edwards"],
      fontColorState: "rgba(0, 102, 0, .5)",
      fillColorState: "rgba(0, 102, 0, .5)",
      colors: [
        "rgba(0, 102, 0, .5)",
        "rgba(90, 155, 212, .5)",
        "rgba(241, 90, 96, .5)",
        "rgba(250, 220, 91, .5)",
        "rgba(255, 117, 0, .5)",
        "rgba(192, 152, 83, .5)"
      ],
      labelColors: [
        "rgba(0, 102, 0)",
        "rgba(90, 155, 212)",
        "rgba(241, 90, 96)",
        "rgba(250, 220, 91)",
        "rgba(255, 117, 0)",
        "rgba(192, 152, 83)"
      ],
      chartOpen: false
    };

    this.chartInstance = null; //绘图实例
    this.chartPlot = "successed"; //绘图成功
    this.fontIndex = 0; //类别标签字体index
    this.fillIndex = 0; //类别标签填充色index
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("VennPlot")) {
      var plot = getItem("VennPlot");
      this.fontIndex = plot.noState.fontIndex;
      this.fillIndex = plot.noState.fillIndex;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          this.vennFn();
          this.colorSelectWrap();
        }
      );
    } else {
      let project_id = getUrlParam("project_id");
      if (project_id) {
        this.setState({ project_id: project_id });
        this.previewData(project_id);
      } else {
        this.sampleFn();
        this.colorSelectWrap();
      }
    }
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data.result_list[0],
          param_data = res.data.result_list[1].para_list;
        this.barPlotYun(resource.return_data_path, param_data);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("VennPlot");
    this.chartInstance = null;
  }

  //绘图venn
  vennFn = () => {
    var _this = this;
    $("#example").jvenn({
      displayMode: this.state.plot_style,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      fontSize: this.state.num_fontsize + "px",
      color: "#" + this.state.num_fontcolor,
      fontFamily: this.state.num_font,
      classFontSize: this.state.class_fontsize + "px",
      classFontFamily: this.state.class_font,
      exporting: true,
      colors: this.state.colors,
      series: this.state.series,
      labelColors: this.state.labelColors,
      fnClickCallback: function () {
        var value = "";
        this.list.forEach(val => {
          value += val + "\n";
        });
        _this.list = this.list;
        _this.setState({
          vennValue: value
        });
      }
    });
  };

  colorSelectWrap = () => {
    // 类别字体颜色
    this.colorSelect(
      ".label-fontcolor",
      ".fontcolor-colpick",
      this.state.fontColorState
    );
    // 类别画图填充色
    this.colorSelect(
      ".label-fillcolor",
      ".fillcolor-colpick",
      this.state.fillColorState
    );
    // 数值颜色
    this.colorSelect(
      ".number-color",
      ".number-color-colpick",
      "#" + this.state.num_fontcolor
    );
  };
  // 颜色
  colorSelect = (val, el, color) => {
    $(val).colpick({
      layout: "rgbhex",
      color: color,
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".number-color") {
          this.setState(
            {
              num_fontcolor: hex,
              num_fontcolorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        } else if (val === ".label-fontcolor") {
          let arr = [...this.state.labelColors];
          arr[this.fontIndex] =
            "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ")";
          this.setState(
            {
              labelColors: arr,
              fontColorState: "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ")"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        } else {
          let arr = [...this.state.colors];
          arr[this.fillIndex] =
            "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ", .5)";
          this.setState(
            {
              colors: arr,
              fillColorState:
                "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ", .5)"
            },
            () => {
              this.vennFn();
              this.saveArg();
            }
          );
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, param_data) => {
    handleFetchPostJson(api.vennplot_yun, { yun_data_path: path }).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        var arr = [];
        res.data.plot_data.forEach(val => {
          arr.push(val.name);
        });
        let params = {
          tab: 1,
          submitState: 1,
          series: res.data.plot_data
        };
        param_data.forEach(item => {
          params[item.en_name] = item.value;
        });

        this.setState(
          {
            chartOpen: true,
            ...params,
            data: data.data,
            labelOtherArr: arr,
            columns: data.columns,
            plot_file_path: res.data.sample_filepath,
            otherSeries: res.data.plot_data
          },
          () => {
            this.colorSelectWrap();
            this.vennFn();
            this.updateFn();
          }
        );
      }
    });
  };
  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.VennPlot).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        var arr = [];
        res.data.plot_data.forEach(val => {
          arr.push(val.name);
        });

        this.setState(
          {
            submitState: 0,
            data: data.data,
            labelArr: arr,
            labelOtherArr: arr,
            columns: data.columns,
            series: res.data.plot_data,
            otherSeries: res.data.plot_data,
            plot_file_path: res.data.sample_filepath,
            labelName: res.data.plot_data[0].name,
            labelFill: res.data.plot_data[0].name
          },
          () => {
            this.vennFn();
          }
        );
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    switch (name) {
      case "graph":
        if (this.state.graphState) {
          this.setState({
            graphState: false
          });
        } else {
          this.setState({
            graphState: true
          });
        }
        break;
      case "theme":
        if (this.state.themeState) {
          this.setState({
            themeState: false
          });
        } else {
          this.setState({
            themeState: true
          });
        }
        break;
      case "xaxis":
        if (this.state.xaxisState) {
          this.setState({
            xaxisState: false
          });
        } else {
          this.setState({
            xaxisState: true
          });
        }
        break;
    }
  };

  // 切换图表类型
  chartTypeFn = val => {
    this.setState(
      {
        plot_style: val
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(
      {
        class_font: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(
      {
        class_fontsize: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //类别字体颜色
  labelfontColor = val => {
    let index = this.state.labelArr.indexOf(val);
    this.fontIndex = index;
    this.setState(
      {
        labelName: val,
        fontColorState: this.state.labelColors[index]
      },
      () => {
        this.saveArg();
      }
    );
  };

  //切换字体颜色
  switchNameFn = () => {
    this.colorSelect(
      ".label-fontcolor",
      ".fontcolor-colpick",
      this.state.fontColorState
    );
  };

  //类别填充色
  labelFillFn = val => {
    let index = this.state.labelArr.indexOf(val);
    this.fillIndex = index;
    this.setState(
      {
        labelFill: val,
        fillColorState: this.state.colors[index]
      },
      () => {
        this.saveArg();
      }
    );
  };

  //切换填充色
  switchFillFn = () => {
    this.colorSelect(
      ".label-fillcolor",
      ".fillcolor-colpick",
      this.state.fillColorState
    );
  };

  //数值字体family
  numFontFn = value => {
    this.setState(
      {
        num_font: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  //数值字体大小
  numFontsizeFn = value => {
    this.setState(
      {
        num_fontsize: value
      },
      () => {
        this.vennFn();
        this.updateFn();
      }
    );
  };

  // 盒型图参数
  paramsFn = () => {
    var fontcolor = {},
      fillcolor = {};
    this.state.labelArr.forEach((val, index) => {
      fontcolor[val] = this.state.labelColors[index];
      fillcolor[val] = this.state.colors[index];
    });
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.chartPlot,
      plot_style: this.state.plot_style,
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_fontcolor: JSON.stringify(fontcolor),
      class_color: JSON.stringify(fillcolor),
      num_font: this.state.num_font,
      num_fontsize: this.state.num_fontsize,
      num_fontcolor: "#" + this.state.num_fontcolor
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        tab: this.state.tab,
        data: this.state.data,
        colors: this.state.colors,
        series: this.state.series,
        columns: this.state.columns,
        labelArr: this.state.labelArr,
        labelOtherArr: this.state.labelOtherArr,
        labelName: this.state.labelName,
        labelFill: this.state.labelFill,
        plotTitle: this.state.plotTitle,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        labelColors: this.state.labelColors,
        otherSeries: this.state.otherSeries,
        xaxisState: this.state.xaxisState,
        submitState: this.state.submitState,
        project_id: this.state.project_id,
        fontColorState: this.state.fontColorState,
        fillColorState: this.state.fillColorState,
        num_fontcolorrgb: this.state.num_fontcolorrgb,
        chartOpen: this.state.chartOpen,
        plot_file_path: this.state.plot_file_path
      },
      noState: {
        fontIndex: this.fontIndex,
        fillIndex: this.fillIndex
      }
    };
    setItem("VennPlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState(
      {
        series: this.state.otherSeries,
        labelArr: this.state.labelOtherArr,
        labelName: this.state.labelOtherArr[0],
        labelFill: this.state.labelOtherArr[0],
        submitState: 2,
        chartOpen: true
      },
      () => {
        this.vennFn();
        this.updateFn("submit");
      }
    );
  };

  //更新绘图
  updateFn = debounceOther(type => {
    var params;
    if (type[0] == "submit") {
      params = this.paramsFn();
    } else {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    }
    params.plot_filepath = this.state.plot_file_path;
    handleFetchPostJson(cloudApi.VennPlot, params).then(res => {
      if (res.data.code === 2000) {
        this.saveArg();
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

  downloadButton = type => {
    const svg = document.querySelector("#example-canvasEllipse svg");
    const html = document.querySelector("#example-frame");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      legend: new XMLSerializer().serializeToString(html),
      source: xml,
      prefix: "venn",
      type: type,
      size: [svg.clientWidth, svg.clientHeight]
    }).then(res => {
      window.location.href = res.data.file_url;
    });

    // if (!this.state.series.length) {
    //   message.warning("暂无数据！");
    //   return;
    // }
    // if (type === "png") {
    //   $("#example-format-png").click();
    // } else {
    //   $("#example-format-svg").click();
    // }
  };

  callBackFile = (obj, type, originData) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      let plot_data = [];
      originData.show_data[0].forEach(item => {
        let obj = {};
        obj.name = item;
        obj.data = [];
        plot_data.push(obj);
      });

      plot_data.forEach((item, index) => {
        originData.show_data.forEach((data, i) => {
          if (i > 0) {
            item.data.push(data[index] == undefined ? "" : data[index]);
          }
        });
      });

      var arr = [];
      plot_data.forEach(val => {
        arr.push(val.name);
      });
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,

        labelArr: arr,
        labelOtherArr: arr,
        series: plot_data,
        otherSeries: plot_data,
        labelName: plot_data[0].name,
        labelFill: plot_data[0].name
      });
    }
  };

  render() {
    const {
      vennValue,
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      graphState,
      chartOpen,
      plotStyle,
      plot_style,
      themeState,
      class_font,
      class_fontsize,
      labelName,
      labelArr,
      fontColorState,
      labelFill,
      fillColorState,
      xaxisState,
      num_font,
      num_fontsize,
      num_fontcolor,
      num_fontcolorrgb
    } = this.state;
    return (
      <div className="plot venn-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="example-box-plot">
                <div id="example" className="plot-content-top"></div>
              </div>
              <div className="plot-content-bottom">
                <div className="plot-content-bottom-title">
                  点击Venn图中数字显示关联元素
                  <div
                    className="pc-bottom-title-download"
                    onClick={() => transformExcelExport(this.list)}
                  >
                    <Icon
                      type="vertical-align-bottom"
                      className="pcb-title-download-icon"
                    />
                    下载
                  </div>
                </div>
                <div className="plot-content-bottom-textarea">
                  <TextArea
                    value={vennValue}
                    disabled={true}
                    className="venn-textarea"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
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
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        {plotStyleLayout.map((val, index) => (
                          <div
                            onClick={() => this.chartTypeFn(plotStyle[index])}
                            className={`tooltip-wrap ${val.chart} ${
                              plot_style === plotStyle[index]
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                plot_style === plotStyle[index]
                                  ? val.active
                                  : ""
                              }`}
                            >
                              <div className={`tooltip ${val.absolute}`}>
                                <div
                                  className={`tooltip-item1 ${val.absoluteOne}`}
                                >
                                  {val.title}
                                </div>
                                <Icon
                                  type="caret-up"
                                  className={`tooltip-item2 ${val.absoluteTwo}`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                <CategorySet
                  themeState={themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />

                <ItemListContainer tips={themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1" style={{ marginRight: 58 }}>
                      字体
                    </div>
                    <Select
                      value={class_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {classFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1" style={{ marginRight: 58 }}>
                      字号
                    </div>
                    <Select
                      value={class_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div
                        className="color-template-item1"
                        style={{ marginRight: 58 }}
                      >
                        颜色
                      </div>
                      <div
                        className="color-template-item2 color-template-style"
                        style={{ justifyContent: "inherit" }}
                      >
                        <Select
                          value={labelName}
                          onChange={this.labelfontColor}
                          className="size-item2 size-width"
                        >
                          {labelArr.map(val => (
                            <Option key={val}>{val}</Option>
                          ))}
                        </Select>
                        <div
                          className="class-fontcolor label-fontcolor"
                          style={{ marginLeft: 20 }}
                          onClick={this.switchNameFn}
                        >
                          <div
                            className="class-fontcolor-item"
                            style={{ background: fontColorState }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move font-color-colpick fontcolor-colpick"></div>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">填充图形</div>
                      <div
                        className="color-template-item2 color-template-style"
                        style={{ justifyContent: "inherit" }}
                      >
                        <Select
                          value={labelFill}
                          onChange={this.labelFillFn}
                          className="size-item2 size-width"
                        >
                          {labelArr.map(val => (
                            <Option key={val}>{val}</Option>
                          ))}
                        </Select>
                        <div
                          className="class-fontcolor label-fillcolor"
                          style={{ marginLeft: 20 }}
                        >
                          <div
                            onClick={this.switchFillFn}
                            className="class-fontcolor-item"
                            style={{ background: fillColorState }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move font-color-colpick fillcolor-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 数值设置 */}
                <NumberSet
                  xaxisState={xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={num_font}
                      onChange={this.numFontFn}
                      className="family-item2"
                    >
                      {classFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={num_fontsize}
                      onChange={this.numFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: "#" + num_fontcolor }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {num_fontcolorrgb}
                        </div>
                        <div className="number-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move number-color-colpick"></div>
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
