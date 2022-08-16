import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Select, Checkbox, Radio, message } from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  urlPrefix,
  fontFamily,
  fontSize,
  plotColor
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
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

const { Option } = Select;
let plot = JSON.parse(storageFn("plotAbu"));
//下载类型
const downloadArr = [
  {
    suffix: ".pdf",
    name: "abundance.pdf",
    type: "application/pdf"
  },
  {
    suffix: ".png",
    name: "abundance.png",
    type: "image/png"
  },
  {
    suffix: ".svg",
    name: "abundance.svg",
    type: "image/svg+xml"
  }
];

export default class Abundance extends Component {
  constructor(props) {
    super(props);
    this.state = {
      updateTxt: "更新绘图",
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tabAbu: storageFn("tabAbu") ? Number(storageFn("tabAbu")) : 0, //图表切换0：图表数据，1：图表调整
      submitState: plot ? plot.other.submitState : 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: plot ? 2 : 0, //更新视图0：禁止更新，1：更新中,2：更新
      graphState: plot ? plot.other.graphState : false, //图表设置
      themeState: plot ? plot.other.themeState : false, //主标题设置
      xaxisState: plot ? plot.other.xaxisState : false, //X轴设置
      yaxisState: plot ? plot.other.yaxisState : false, //Y轴设置
      data: plot ? plot.other.data : [], //表格内容
      columns: plot ? plot.other.columns : [], //表格头部
      plot_file_path: plot ? plot.submit.plot_file_path : "", //文件路径
      project_path: plot ? plot.other.project_path : "", //图片路径
      color: plot ? plot.submit.color : "Accent", //图表默认brgb
      style: plot ? (plot.submit.style === "1" ? true : false) : true, //图表样式
      maintitle: plot ? plot.submit.maintitle : "Rank Abundance Curve", //主标题
      maintitle_font: plot ? plot.submit.maintitle_font : "sans", //主标题字体;默认arial
      maintitle_fontsize: plot ? plot.submit.maintitle_fontsize : "14", //主标题字体大小;默认12
      maintitle_color: plot ? plot.submit.maintitle_color : "#000000", //主标题颜色
      x_axis_title: plot ? plot.submit.x_axis_title : "", //X轴标题
      x_axis_font: plot ? plot.submit.x_axis_font : "sans", //X轴字体;默认arial
      x_axis_fontsize: plot ? plot.submit.x_axis_fontsize : "12", //X轴字体大小;默认12
      x_axis_color: plot ? plot.submit.x_axis_color : "#000000", //支持hex、rgba;X轴字体颜色
      y_axis_transform: plot ? plot.submit.y_axis_transform : "log2", //Y轴数组转换
      y_axis_title: plot ? plot.submit.y_axis_title : "", //Y轴标题
      y_axis_font: plot ? plot.submit.y_axis_font : "sans", //Y轴字体;默认arial
      y_axis_fontsize: plot ? plot.submit.y_axis_fontsize : "12", //Y轴字体大小;默认12
      y_axis_color: plot ? plot.submit.y_axis_color : "#000000", //Y轴字体颜色
      x_axis_colorrgb: plot ? plot.other.x_axis_colorrgb : "RGB(0, 0, 0)",
      y_axis_colorrgb: plot ? plot.other.y_axis_colorrgb : "RGB(0, 0, 0)",
      maintitle_colorrgb: plot ? plot.other.maintitle_colorrgb : "RGB(0, 0, 0)",
      zoomInState: false //判断是不是默认图，默认图不放大
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (storageFn("plotAbu")) {
      this.props.args.zoomInFn(1, plot.other.project_path);
      this.colorSelectWrap();
    } else {
      if (this.props.location.state) {
        const { state } = this.props.location;
        storageFn("tabAbu", 1);
        let d = new Date();
        this.props.args.zoomInFn(1, state.img + "?random=" + d.toUTCString());
        let params = {};
        state.params.forEach(item => {
          params[item.en_name] =
            item.en_name === "style"
              ? item.value === "1"
                ? true
                : false
              : item.value;
        });
        this.setState(
          {
            ...params,
            project_path: state.img + "?random=" + d.toUTCString(),
            tabAbu: 1,
            submitState: 1,
            updateState: 2,
            zoomInState: true,
            plot_file_path: state.path
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.sampleFn();
        this.colorSelectWrap();
      }
    }
  }

  componentWillUnmount() {
    storageDel("tabAbu");
    storageDel("plotAbu");
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(
      ".theme-color",
      ".theme-color-colpick",
      this.state.maintitle_color,
      "maintitle_color",
      "maintitle_colorrgb"
    );
    // X轴颜色
    this.colorSelect(
      ".xaxis-color",
      ".xaxis-color-colpick",
      this.state.x_axis_color,
      "x_axis_color",
      "x_axis_colorrgb"
    );
    // Y轴颜色
    this.colorSelect(
      ".yaxis-color",
      ".yaxis-color-colpick",
      this.state.y_axis_color,
      "y_axis_color",
      "y_axis_colorrgb"
    );
  };

  // 颜色
  colorSelect = (val, el, color, hexColor, rgbColor) => {
    $(val).colpick({
      layout: "rgbhex",
      color: color,
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        this.setState({
          [hexColor]: "#" + hex,
          [rgbColor]: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
        });
        $(el).colpickHide();
      }
    });
  };
  // 显示隐藏下载下拉
  downloadFn = () => {
    this.setState({
      downloadState: this.state.downloadState ? false : true
    });
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState({
      fileIndex: index
    });
    if (index !== 4) {
      // 保存
      saveAs(
        urlPrefix(this.state.project_path) + downloadArr[index].suffix,
        downloadArr[index].name,
        downloadArr[index].type
      );
    } else {
      // 打印
      $(".plot-content-img-download").printArea();
    }
  };
  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.AbundancePlot).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState({
          submitState: 0,
          data: data.data,
          columns: data.columns,
          plot_file_path: res.data.sample_file_path,
          project_path: res.data.sample_png_path
        });
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tabAbu: index
    });
    storageFn("tabAbu", index.toString());
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token")) return;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: this.state.graphState ? false : true
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: this.state.themeState ? false : true
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: this.state.xaxisState ? false : true
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: this.state.yaxisState ? false : true
        }));
        break;
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState({
      color: value
    });
  };

  //图表样式
  plotStyleFn = e => {
    this.setState({
      style: e.target.checked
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

  //Y轴数值转换
  yaxisTransformFn = e => {
    this.setState({
      y_axis_transform: e.target.value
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
      style: this.state.style ? "1" : "0",
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_transform: this.state.y_axis_transform,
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
        data: this.state.data,
        columns: this.state.columns,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      }
    };
    storageFn("plotAbu", JSON.stringify(plotparams));
  };

  //允许放大图片
  zoomInFn = () => {
    if (this.state.zoomInState) {
      this.props.args.zoomInFn();
    }
  };

  //提交绘图
  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.AbundancePlot, this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          if (res.data.code === 4011) {
            message.warning(res.data.message);
          } else {
            message.error(res.data.message);
          }
        } else {
          storageFn("tabAbu", 1);
          var d = new Date();
          this.setState(
            {
              project_path:
                res.data.output_filepath + "?random=" + d.toUTCString(),
              tabAbu: 1,
              submitState: 1,
              updateState: 2,
              zoomInState: true
            },
            () => {
              this.saveArg();
            }
          );
          this.props.args.zoomInFn(
            1,
            res.data.output_filepath + "?random=" + d.toUTCString()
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
    if (!this.state.updateState) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );
    handleFetchPut(cloudApi.AbundancePlot, params).then(res => {
      if (res.data.code === 2000) {
        var d = new Date();
        this.setState(
          {
            updateState: 2,
            zoomInState: true,
            updateTxt: "更新绘图",
            project_path:
              res.data.output_filepath + "?random=" + d.toUTCString()
          },
          () => {
            this.saveArg();
          }
        );
        this.props.args.zoomInFn(
          1,
          res.data.output_filepath + "?random=" + d.toUTCString()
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
      <div className="plot three-dimensionpac">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              title="丰度图"
              helpBool={true}
              helpTitle="查看帮助"
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <img
                  src={this.state.project_path}
                  onClick={this.zoomInFn}
                  style={{
                    position: "absolute",
                    width: "60%",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)"
                  }}
                  className={`${this.state.updateState ? "cursor" : ""}`}
                  alt=""
                />
              </div>
              {/* 下载 */}
              <DownloadComponent
                submitState={this.state.submitState}
                downloadState={this.state.downloadState}
                fileIndex={this.state.fileIndex}
                downloadFn={this.downloadFn}
                downloadFile={this.downloadFile}
                isEPS={false}
              />
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tabAbu} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={this.state.tabAbu}
              plot_file_path={this.state.plot_file_path}
              callBackFile={this.callBackFile}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={this.state.tabAbu}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={this.state.color}
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {plotColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表样式 */}
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.style}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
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
                      {fontFamily.map(val => (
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
                      {fontSize.map(val => (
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
                      {fontFamily.map(val => (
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
                      {fontSize.map(val => (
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
                  <div className="number">
                    <div className="number-item1">数值转换</div>
                    <div className="number-item2">
                      <div className="number-top">
                        <Radio.Group
                          onChange={this.yaxisTransformFn}
                          value={this.state.y_axis_transform}
                        >
                          <Radio value={"raw"}>raw</Radio>
                          <Radio value={"log2"}>log2</Radio>
                          <Radio value={"log10"}>log10</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  </div>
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
                      {fontFamily.map(val => (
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
                      {fontSize.map(val => (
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
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {this.state.tabAbu === 1 && (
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
