import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Select, Checkbox, Slider, message } from "antd";
import {
  columnsData,
  storageFn,
  urlPrefix,
  colorPrefix
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  setItem,
  getItem,
  removeItem,
  dataReorganization
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";

const { Option } = Select;

export default class Pcaplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      columns: [], //表格头部
      data: [], //表格内容
      project_path: "",
      plot_file_path: "", //文件路径
      updateTxt: "更新绘图",
      color: "Accent", //图表默认brgb
      style: "0", //图表样式
      styleleft: false, //显示数值
      styleright: false, //添加网格线
      shape: "2", //外围形状
      shapeState: "椭圆",
      alpha_value: "0.6", //点透明度
      alpha_value_num: 60,
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "13", //X轴字体大小;默认12
      x_axis_rotate: "0", //X轴文字旋转角度;默认0
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "13", //Y轴字体大小;默认12
      colorList: [
        "Accent",
        "BrBG",
        "Dark2",
        "Paired",
        "Pastel1",
        "Pastel2",
        "PiYG",
        "PRGn",
        "PuOr",
        "RdBu",
        "RdGy",
        "RdYlBu",
        "RdYlGn",
        "Set1",
        "Set2",
        "Set3",
        "Spectral"
      ], //图表颜色;默认brgb
      shapeList: ["不显示", "连接", "椭圆"], //归一化列表，默认值row
      maintitle: "PCA", //主标题
      maintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      maintitle_color: "#000000", //支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      x_axis_title: "", //X轴标题
      xaxisRotate: ["0", "45", "90"], //X轴文字旋转角度;默认0
      x_axis_color: "#000000", //支持hex、rgba;X轴字体颜色
      x_axis_colorrgb: "RGB(102, 102, 102)",
      y_axis_title: "", //Y轴标题
      y_axis_color: "#000000", //支持hex、rgba;Y轴字体颜色
      y_axis_colorrgb: "RGB(102, 102, 102)",
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "pcaplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "pcaplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "pcaplot.svg",
          type: "image/svg+xml"
        }
      ]
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("PCAPlot")) {
      this.setState({
        updateState: 2,
        ...getItem("PCAPlot").submit,
        ...getItem("PCAPlot").other
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
    this.colorSelectWrap();
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        let params = {},
          param_data = res.data.result_list[2].para_list;
        let resource = res.data.result_list[1],
          table = dataReorganization(resource.show_data);
        param_data.forEach(item => {
          params[item.en_name] = item.value;
        });
        if (params.style == "1") {
          params.styleleft = true;
          params.styleright = false;
        } else if (params.style == "2") {
          params.styleleft = false;
          params.styleright = true;
        } else if (params.style == "3") {
          params.styleleft = true;
          params.styleright = true;
        } else {
          params.styleleft = false;
          params.styleright = false;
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
            tab: 1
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
    removeItem("PCAPlot");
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
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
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
            maintitle_color: "#" + hex,
            maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else if (val === ".xaxis-color") {
          this.setState({
            x_axis_color: "#" + hex,
            x_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else {
          this.setState({
            y_axis_color: "#" + hex,
            y_axis_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        }
        $(el).colpickHide();
      }
    });
  };

  // 显示隐藏下载下拉
  downloadFn = () => {
    this.setState({
      downloadState: !this.state.downloadState
    });
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState({
      fileIndex: index,
      downloadState: false
    });
    if (index !== 4) {
      saveAs(
        urlPrefix(this.state.project_path) +
          this.state.downloadArr[index].suffix,
        this.state.downloadArr[index].name,
        this.state.downloadArr[index].type
      );
    } else {
      $(".plot-content-img-download").printArea();
    }
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.PCAPlot).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState({
          plot_file_path: res.data.sample_file_path,
          columns: data.columns,
          data: data.data,
          submitState: 0,
          project_path: res.data.sample_png_path
        });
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
    if (!storageFn("token")) return;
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
      case "yaxis":
        if (this.state.yaxisState) {
          this.setState({
            yaxisState: false
          });
        } else {
          this.setState({
            yaxisState: true
          });
        }
        break;
    }
  };

  //选择图表颜色
  colorFn = value => {
    this.setState({
      color: value
    });
  };

  styleState = () => {
    if (this.state.styleleft && this.state.styleright) {
      this.setState({
        style: "3"
      });
    } else if (!this.state.styleleft && this.state.styleright) {
      this.setState({
        style: "2"
      });
    } else if (this.state.styleleft && !this.state.styleright) {
      this.setState({
        style: "1"
      });
    } else {
      this.setState({
        style: "0"
      });
    }
  };

  //图表样式
  styleFn = (e, index) => {
    if (index === 1) {
      this.setState(
        {
          styleleft: e.target.checked
        },
        () => {
          this.styleState();
        }
      );
    } else {
      this.setState(
        {
          styleright: e.target.checked
        },
        () => {
          this.styleState();
        }
      );
    }
  };

  // 外围形状
  shapeFn = value => {
    this.setState({
      shapeState: value,
      shape: value === "不显示" ? "0" : value === "连接" ? "1" : "2"
    });
  };

  //点透明度title
  formatterFn = value => {
    return `${value}%`;
  };

  //点透明度
  alphaValueFn = val => {
    this.setState({
      alpha_value_num: val
    });
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        maintitle: e.target.value
      });
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState({
      maintitle_font: value
    });
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState({
      maintitle_fontsize: value
    });
  };

  //X轴标题
  xaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        x_axis_title: e.target.value
      });
    }
  };

  //X轴字体family
  xaxisFontFn = value => {
    this.setState({
      x_axis_font: value
    });
  };

  //X轴字体大小
  xaxisFontsizeFn = value => {
    this.setState({
      x_axis_fontsize: value
    });
  };

  //X轴文字旋转角度
  xaxisRotateFn = value => {
    this.setState({
      x_axis_rotate: value
    });
  };

  //Y轴标题
  yaxisFn = e => {
    if (e.target.value.length <= 12) {
      this.setState({
        y_axis_title: e.target.value
      });
    }
  };

  //Y轴字体family
  yaxisFontFn = value => {
    this.setState({
      y_axis_font: value
    });
  };

  //Y轴字体大小
  yaxisFontsizeFn = value => {
    this.setState({
      y_axis_fontsize: value
    });
  };

  // 盒型图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      color: this.state.color,
      style: this.state.style,
      shape: this.state.shape,
      alpha_value: JSON.stringify(this.state.alpha_value_num / 100),
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_rotate: this.state.x_axis_rotate,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color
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
        columns: this.state.columns,
        shapeState: this.state.shapeState,
        chartState: this.state.chartState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        updateState: this.state.updateState,
        updateTxt: this.state.updateTxt,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        styleleft: this.state.styleleft,
        styleright: this.state.styleright,
        alpha_value_num: this.state.alpha_value_num,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      }
    };
    setItem("PCAPlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.PCAPlot, this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 1,
            updateState: 0
          });
          if (res.data.code === 4011) {
            message.warning(res.data.message);
          } else {
            message.error(res.data.message);
          }
        } else {
          var d = new Date();
          this.setState(
            {
              project_path:
                res.data.output_filepath + "?random=" + d.toUTCString(),
              tab: 1,
              submitState: 1,
              updateState: 2
            },
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新视图
  updateImg = () => {
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );

    handleFetchPut(cloudApi.PCAPlot, params).then(res => {
      if (res.data.code === 2000) {
        var d = new Date();
        this.setState(
          {
            updateState: 2,
            updateTxt: "更新绘图",
            project_path:
              res.data.output_filepath + "?random=" + d.toUTCString()
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.setState({
          updateState: 2,
          updateTxt: "更新绘图"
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
        plot_file_path: obj.file_save_path
      });
    }
  };

  render() {
    return (
      <div className="plot">
        <div className="plot-content">
          {/* 左侧内容 */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="主成分图"
              helpTitle="查看帮助"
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
                    transform: "translate(-50%, -50%)"
                  }}
                  className={`${this.state.updateState ? "cursor" : ""}`}
                  src={this.state.project_path}
                />
              </div>
              {/* 下载 */}
              {this.state.submitState == 1 && (
                <DownloadComponent
                  submitState={2}
                  downloadState={this.state.downloadState}
                  fileIndex={this.state.fileIndex}
                  downloadFn={this.downloadFn}
                  downloadFile={this.downloadFile}
                  isEPS={false}
                />
              )}
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={this.state.tab}
              plot_file_path={this.state.plot_file_path}
              callBackFile={this.callBackFile}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.color}
                      onChange={this.colorFn}
                      className="chart-color-select"
                    >
                      {this.state.colorList.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.styleleft}
                        onChange={e => this.styleFn(e, 1)}
                      >
                        <span className="check-val">显示数值</span>
                      </Checkbox>
                      <Checkbox
                        checked={this.state.styleright}
                        onChange={e => this.styleFn(e, 2)}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>
                  {/* 外围形状 */}
                  <div className="cluster">
                    <div className="cluster-item1">外围形状</div>
                    <Select
                      value={this.state.shapeState}
                      onChange={this.shapeFn}
                      className="family-item2"
                    >
                      {this.state.shapeList.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 点透明度 */}
                  <div className="cluster" style={{ borderBottom: "none" }}>
                    <div className="cluster-item1">点透明度</div>
                    <div
                      className="opacity"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <img
                        src={require("../../image/opacity.png")}
                        style={{
                          width: "20px",
                          height: "20px",
                          marginRight: 20
                        }}
                        alt=""
                      />
                      <Slider
                        value={this.state.alpha_value_num}
                        style={{ width: 185 }}
                        onChange={this.alphaValueFn}
                        tipFormatter={this.formatterFn}
                      />
                    </div>
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.maintitleFontsize.map(val => (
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
                          style={{ background: this.state.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* X轴设置 */}
                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    {/* 标题 */}
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.x_axis_title}
                      onChange={this.xaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.x_axis_font}
                      onChange={this.xaxisFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.x_axis_fontsize}
                      onChange={this.xaxisFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.maintitleFontsize.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="angle">
                    {/* 文字旋转角度 */}
                    <div className="angle-item1">文字旋转角度</div>
                    <Select
                      value={this.state.x_axis_rotate}
                      onChange={this.xaxisRotateFn}
                      className="size-item2"
                    >
                      {this.state.xaxisRotate.map(val => (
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
                          style={{ background: this.state.x_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.x_axis_colorrgb}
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
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.y_axis_title}
                      onChange={this.yaxisFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.y_axis_font}
                      onChange={this.yaxisFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.y_axis_fontsize}
                      onChange={this.yaxisFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.maintitleFontsize.map(val => (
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
                          style={{ background: this.state.y_axis_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.y_axis_colorrgb}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize yaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
            {this.state.tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={this.state.updateState}
                updateTxt={this.state.updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
