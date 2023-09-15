import React, { Component } from "react";
import { Input, Icon, Select, Radio } from "antd";
import {
  columnsData,
  storageFn,
  urlPrefix,
  colorPrefix,
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  setItem,
  getItem,
  removeItem,
  dataReorganization,
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer,
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
} from "../common/plotCommon/SetComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { SelectIconColumnStyle } from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import { history } from "../../App";
import $ from "jquery";
import "../../style/boxplot";
import Zmage from "react-zmage";

const { Option } = Select;
const bpColor = {
  first_color: "AAAS",
  seventh_color: "NPG",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  second_color: "Lancet",
  eighth_color: "BrBG",
  ninth_color: "PiYG",
  tenth_color: "RdBu",
  eleventh_color: "bl2rd",
  twelfth_color: "gnbu",
  thirteenth_color: "Gwr",
  fourteenth_color: "matlablike",
  fifteenth_color: "Bwr",
};

export default class Boxplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      chartState: 0, //图表类型
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      updateTxt: "更新绘图",
      bp_color1: "first_color", //图表默认brgb
      bp_type: "boxplot", //图表类型默认boxplot
      bp_fig_direction: "v", //图表类型方向默认v
      bp_legend_pos: "right", //图注位置;默认right;
      bp_maintitle_font: "serif", //主标题字体;默认arial
      bp_maintitle_fontsize: "14", //主标题字体大小;默认12
      outline: "FALSE", //异常值
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "13", //X轴字体大小;默认12
      x_axis_rotate: "0", //X轴文字旋转角度;默认0
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "13", //Y轴字体大小;默认12
      y_axis_transform: "raw", //Y轴数值转换;默认raw
      bpType: [
        ["boxplot", "v"],
        ["dotboxplot", "v"],
        ["violinplot", "v"],
        ["boxplot", "h"],
        ["dotboxplot", "h"],
        ["violinplot", "h"],
      ], //图表类型;默认boxplot图表类型方向;默认v
      bpLegendPos: ["top", "bottom", "right", "left"], //图注位置;默认right;
      bp_maintitle: "Boxplot", //主标题
      bpMaintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      bpMaintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      bp_maintitle_color: "#666666", //支持hex、rgba
      bp_maintitle_colorrgb: "RGB(102, 102, 102)",
      x_axis_title: "Sample", //X轴标题
      xaxisFont: ["serif", "sans", "mono"], //X轴字体;默认arial
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      x_axis_color: "#666666", //支持hex、rgba;X轴字体颜色
      x_axis_colorrgb: "RGB(102, 102, 102)",
      y_axis_title: "Value", //Yzhou标题
      y_axis_color: "#666666", //支持hex、rgba;Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)",
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "boxplot.pdf",
          type: "application/pdf",
        },
        {
          suffix: ".png",
          name: "boxplot.png",
          type: "image/png",
        },
        {
          suffix: ".svg",
          name: "boxplot.svg",
          type: "image/svg+xml",
        },
        {
          suffix: ".eps",
          name: "boxplot.eps",
          type: "application/postscript",
        },
      ],
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("BoxPlot")) {
      this.setState({
        updateState: 2,
        ...getItem("BoxPlot").submit,
        ...getItem("BoxPlot").other,
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
      this.colorSelectWrap();
    }
  }

  previewData = (project_id) => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then((res) => {
      if (res.data.code === 2000) {
        let params = {},
          param_data = res.data.result_list[2].para_list;
        let resource = res.data.result_list[1],
          table = dataReorganization(resource.show_data);
        param_data.forEach((item) => {
          params[item.en_name] = item.value;
        });
        for (let key in bpColor) {
          if (bpColor[key] == params.bp_color) {
            params.bp_color1 = key;
          }
        }
        this.setState(
          {
            project_path:
              res.data.result_list[0].png_file_path +
              "?random=" +
              new Date().toUTCString(),
            plot_file_path: resource.return_data_path,
            data: table.data,
            columns: table.columns,
            ...params,
            submitState: 1,
            updateState: 2,
            tab: 1,
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("BoxPlot");
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // X轴颜色
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    // Y轴颜色
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
  };

  //每次选择后颜色固定
  fixColor = (val) => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.bp_maintitle_color);
    } else if (val === ".xaxis-color") {
      return colorPrefix(this.state.x_axis_color);
    } else {
      return colorPrefix(this.state.y_axis_color);
    }
  };

  // 颜色
  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".theme-color") {
          this.setState({
            bp_maintitle_color: "#" + hex,
            bp_maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")",
          });
        } else if (val === ".xaxis-color") {
          this.setState({
            x_axis_color: "#" + hex,
            x_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")",
          });
        } else {
          this.setState({
            y_axis_color: "#" + hex,
            y_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")",
          });
        }
        $(el).colpickHide();
      },
    });
  };

  // 显示隐藏下载下拉
  downloadFn = () => {
    this.setState({
      downloadState: !this.state.downloadState,
    });
  };

  // 选择下载文件类型
  downloadFile = (index) => {
    this.setState({
      fileIndex: index,
      downloadState: false,
    });
    window.location.href =
      urlPrefix(this.state.project_path) + this.state.downloadArr[index].suffix;
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.BoxPlot).then((res) => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState({
          plot_file_path: res.data.sample_file_path,
          columns: data.columns,
          data: data.data,
          submitState: 0,
          project_path: res.data.sample_png_path,
        });
      }
    });
  };

  // 图标数据
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表调整切换
  diagramFn = (name) => {
    if (!storageFn("token")) return;
    switch (name) {
      case "graph":
        if (this.state.graphState) {
          this.setState({
            graphState: false,
          });
        } else {
          this.setState({
            graphState: true,
          });
        }
        break;
      case "theme":
        if (this.state.themeState) {
          this.setState({
            themeState: false,
          });
        } else {
          this.setState({
            themeState: true,
          });
        }
        break;
      case "xaxis":
        if (this.state.xaxisState) {
          this.setState({
            xaxisState: false,
          });
        } else {
          this.setState({
            xaxisState: true,
          });
        }
        break;
      case "yaxis":
        if (this.state.yaxisState) {
          this.setState({
            yaxisState: false,
          });
        } else {
          this.setState({
            yaxisState: true,
          });
        }
        break;
    }
  };

  //选择图表颜色
  chartColorFn = (value) => {
    this.setState({
      bp_color1: value,
    });
  };
  selectChartChange = (value, name) => {
    if (value === "gradient_color" || value === "disperse_color") return;
    this.setState({
      [name]: value,
    });
  };

  // 切换图表类型
  chartTypeFn = (index) => {
    this.setState({
      chartState: index,
      bp_type: this.state.bpType[index][0],
      bp_fig_direction: this.state.bpType[index][1],
    });
  };

  //主题标题
  themeFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        bp_maintitle: e.target.value,
      });
    }
  };

  //选择主题字体family
  themeFontFn = (value) => {
    this.setState({
      bp_maintitle_font: value,
    });
  };

  //选择主题字体大小
  themeFontsizeFn = (value) => {
    this.setState({
      bp_maintitle_fontsize: value,
    });
  };

  // 显示异常值
  outlineFn = (e) => {
    this.setState({
      outline: e.target.value,
    });
  };

  //X轴标题
  xaxisFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        x_axis_title: e.target.value,
      });
    }
  };

  //X轴字体family
  xaxisFontFn = (value) => {
    this.setState({
      x_axis_font: value,
    });
  };

  //X轴字体大小
  xaxisFontsizeFn = (value) => {
    this.setState({
      x_axis_fontsize: value,
    });
  };

  //X轴文字旋转角度
  xaxisRotateFn = (value) => {
    this.setState({
      x_axis_rotate: value,
    });
  };

  //Y轴数值转换
  yaxisTransformFn = (e) => {
    this.setState({
      y_axis_transform: e.target.value,
    });
  };

  //Y轴标题
  yaxisFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        y_axis_title: e.target.value,
      });
    }
  };

  //Y轴字体family
  yaxisFontFn = (value) => {
    this.setState({
      y_axis_font: value,
    });
  };

  //Y轴字体大小
  yaxisFontsizeFn = (value) => {
    this.setState({
      y_axis_fontsize: value,
    });
  };

  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      bp_color1: this.state.bp_color1,
      bp_type: this.state.bp_type,
      outline: this.state.outline,
      bp_legend_pos: this.state.bp_legend_pos,
      bp_fig_direction: this.state.bp_fig_direction,
      bp_maintitle: this.state.bp_maintitle,
      bp_maintitle_font: this.state.bp_maintitle_font,
      bp_maintitle_fontsize: this.state.bp_maintitle_fontsize,
      bp_maintitle_color: this.state.bp_maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_rotate: this.state.x_axis_rotate,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color,
      y_axis_transform: this.state.y_axis_transform,
    };
    return params;
  };

  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        updateState: this.state.updateState,
        updateTxt: this.state.updateTxt,
        tab: this.state.tab,
        data: this.state.data,
        columns: this.state.columns,
        chartState: this.state.chartState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        project_path: this.state.project_path,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        bp_maintitle_colorrgb: this.state.bp_maintitle_colorrgb,
      },
    };
    setItem("BoxPlot", plotparams);
  };

  linkBtn = () => {
    history.push("/chart/HighBoxplot");
  };

  //提交绘图
  submitImg = () => {
    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.BoxPlot, {
      ...this.paramsFn(),
      bp_color: bpColor[this.state.bp_color1],
    }).then((res) => {
      if (res.data.code !== 2000) {
        this.setState({
          submitState: 0,
          updateState: 0,
        });
      } else {
        var d = new Date();
        this.setState(
          {
            project_path:
              res.data.output_filepath + "?random=" + d.toUTCString(),
            tab: 1,
            submitState: 1,
            updateState: 2,
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
  };

  // 更新视图
  updateImg = () => {
    if (!this.state.updateState) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中...",
    });
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn(),
      {
        bp_color: bpColor[this.state.bp_color1],
      }
    );
    handleFetchPut(cloudApi.BoxPlot, params).then((res) => {
      if (res.data.code === 2000) {
        var d = new Date();
        this.setState(
          {
            updateState: 2,
            updateTxt: "更新绘图",
            project_path:
              res.data.output_filepath + "?random=" + d.toUTCString(),
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.setState({
          updateState: 2,
          updateTxt: "更新绘图",
        });
      }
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
        plot_file_path: obj.file_save_path,
      });
    }
  };

  render() {
    const {
      updateState,
      updateTxt,
      project_path,
      submitState,
      downloadState,
      fileIndex,
      tab,
      plot_file_path,
      columns,
      data,
      graphState,
      bp_color1,
      chartState,
      outline,
      themeState,
      bp_maintitle,
      bp_maintitle_font,
      bpMaintitleFont,
      bpMaintitleFontsize,
      bp_maintitle_fontsize,
      bp_maintitle_color,
      bp_maintitle_colorrgb,
      xaxisState,
      x_axis_title,
      x_axis_font,
      x_axis_fontsize,
      x_axis_rotate,
      xaxisRotate,
      x_axis_color,
      x_axis_colorrgb,
      yaxisState,
      y_axis_transform,
      y_axis_title,
      y_axis_font,
      xaxisFont,
      y_axis_fontsize,
      y_axis_color,
      y_axis_colorrgb,
    } = this.state;
    return (
      <div className="plot box-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              linkStatus={true}
              linkBtn={this.linkBtn}
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <Zmage
                  style={{
                    position: "absolute",
                    width: "60%",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`${updateState ? "cursor" : ""}`}
                  src={project_path}
                />
              </div>
              {/* 下载 */}
              {submitState == 1 && (
                <DownloadComponent
                  submitState={2}
                  downloadState={downloadState}
                  fileIndex={fileIndex}
                  downloadFn={this.downloadFn}
                  downloadFile={this.downloadFile}
                  isEPS={true}
                />
              )}
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent
              tabFn={this.tabFn}
              tab={tab}
            />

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
                {/* 
                  图表设置与详情
                */}
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={graphState}>
                  {/* 图表颜色 */}
                  <SelectIconColumnStyle
                    value={bp_color1}
                    labelName="图表颜色"
                    colorBool={true}
                    selectChartChange={(value) =>
                      this.selectChartChange(value, "bp_color1")
                    }
                  />
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        <div
                          onClick={() => this.chartTypeFn(0)}
                          className={`tooltip-wrap chart-type-one${
                            !chartState ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-one-gray${
                              !chartState ? " boxplot-one" : ""
                            }`}
                          >
                            <div className="tooltip absolute-one">
                              <div className="tooltip-item1 absolute-one-item1">
                                垂直箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-one-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(1)}
                          className={`tooltip-wrap chart-type-two${
                            chartState === 1 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-two-gray${
                              chartState === 1 ? " boxplot-two" : ""
                            }`}
                          >
                            <div className="tooltip absolute-two">
                              <div className="tooltip-item1 absolute-two-item1">
                                垂直带点箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-two-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(2)}
                          className={`tooltip-wrap chart-type-three${
                            chartState === 2 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={` boxplot-three-gray${
                              chartState === 2 ? " boxplot-three" : ""
                            }`}
                          >
                            <div className="tooltip absolute-three">
                              <div className="tooltip-item1 absolute-three-item1">
                                垂直小提琴图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-three-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="chart-bottom">
                        <div
                          onClick={() => this.chartTypeFn(3)}
                          className={`tooltip-wrap chart-type-four${
                            chartState === 3 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-four-gray${
                              chartState === 3 ? " boxplot-four" : ""
                            }`}
                          >
                            <div className="tooltip absolute-four">
                              <div className="tooltip-item1 absolute-four-item1">
                                水平箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-four-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(4)}
                          className={`tooltip-wrap chart-type-five${
                            chartState === 4 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-five-gray${
                              chartState === 4 ? " boxplot-five" : ""
                            }`}
                          >
                            <div className="tooltip absolute-five">
                              <div className="tooltip-item1 absolute-five-item1">
                                水平带点箱线图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-five-item2"
                              />
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() => this.chartTypeFn(5)}
                          className={`tooltip-wrap chart-type-six${
                            chartState === 5 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`boxplot-six-gray${
                              chartState === 5 ? " boxplot-six" : ""
                            }`}
                          >
                            <div className="tooltip absolute-six">
                              <div className="tooltip-item1 absolute-six-item1">
                                水平小提琴图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2  absolute-six-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* 显示异常值 */}
                  <div className="outlier">
                    <div className="outlier-item1">显示异常值</div>
                    <div className="outlier-item2">
                      <Radio.Group
                        onChange={this.outlineFn}
                        value={outline}
                      >
                        <Radio value="TRUE">
                          <span className="outlier-span">是</span>
                        </Radio>
                        <Radio value="FALSE">否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group>
                        <Radio
                          disabled={true}
                          value="top"
                        >
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio
                          disabled={true}
                          value="bottom"
                        >
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio
                          disabled={true}
                          value="left"
                        >
                          <span className="span-right">左</span>
                        </Radio>
                        <Radio
                          value="right"
                          checked={true}
                        >
                          右
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 
                  主题设置与详情
                */}
                <ThemeSet
                  themeState={themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={bp_maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={bp_maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {bpMaintitleFont.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={bp_maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {bpMaintitleFontsize.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: bp_maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {bp_maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 
                  X轴设置与详情
                */}
                <XaxisSet
                  xaxisState={xaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    {/* 标题 */}
                    <div className="caption-item1">标题</div>
                    <Input
                      value={x_axis_title}
                      onChange={this.xaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={x_axis_font}
                      onChange={this.xaxisFontFn}
                      className="family-item2"
                    >
                      {xaxisFont.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={x_axis_fontsize}
                      onChange={this.xaxisFontsizeFn}
                      className="size-item2"
                    >
                      {bpMaintitleFontsize.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 文字旋转角度 */}
                  <div className="angle">
                    <div className="angle-item1">文字旋转角度</div>
                    <Select
                      value={x_axis_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      {xaxisRotate.map((val) => (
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
                          style={{ background: x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {x_axis_colorrgb}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 
                  Y轴设置与详情
                */}
                <YaxisSet
                  yaxisState={yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={yaxisState}>
                  <div className="number">
                    <div className="number-item1">数值转换</div>
                    <div className="number-item2">
                      <div className="number-top">
                        <Radio.Group
                          onChange={this.yaxisTransformFn}
                          value={y_axis_transform}
                        >
                          <Radio value="raw">raw</Radio>
                          <Radio value="log10">log10</Radio>
                          <Radio value="log2">log2</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  </div>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={y_axis_title}
                      onChange={this.yaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={y_axis_font}
                      onChange={this.yaxisFontFn}
                      className="family-item2"
                    >
                      {xaxisFont.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={y_axis_fontsize}
                      onChange={this.yaxisFontsizeFn}
                      className="size-item2"
                    >
                      {bpMaintitleFontsize.map((val) => (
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
                          style={{ background: y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {y_axis_colorrgb}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={updateState}
                updateTxt={updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
