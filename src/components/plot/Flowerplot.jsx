import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, Checkbox, message } from "antd";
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
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { ChartSet, ThemeSet, TagSet } from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";
import "../../style/flowerplot";

const { Option } = Select;

export default class Flowerplot extends Component {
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
      tagState: false, //X轴设置
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      updateTxt: "更新绘图",
      color: "Accent", //图表颜色
      type: "1", //图表样式
      maintitle: "Flower plot", //主标题
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#666666", //主标题颜色支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      show_class: "True", //显示类别标签, FALSE,TRUE
      class_check: true, //显示类别标签,默认选中
      class_font: "serif", //类别字体;默认arial
      class_fontsize: "12", //类别字号;默认12
      class_color: "#666666", //类别字体颜色
      class_colorrgb: "RGB(102, 102, 102)",
      show_number: "True", //显示数值标签FALSE,TRUE
      number_check: true, //显示数值标签，默认true
      number_font: "serif", //数值字体;默认arial
      number_fontsize: "12", //数值字体大小;默认12
      number_color: "#666666", //数值字体颜色
      number_colorrgb: "RGB(102, 102, 102)",
      show_center_number: "True", //显示数值标签FALSE,TRUE
      center_check: true, //show_center_number,默认true
      center_font: "serif", //数值字体;默认arial
      center_fontsize: "12", //数值字体大小;默认12
      center_color: "#666666", //数值字体颜色
      center_colorrgb: "RGB(102, 102, 102)",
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
      ], //图表颜色
      typeList: ["1", "2", "3"], //图表样式
      maintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认14
      classFont: ["serif", "sans", "mono"], //类别字体列表
      classFontsize: ["12", "13", "14", "15", "16"], //类别字号;默认12
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "flowerplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "flowerplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "flowerplot.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "flowerplot.eps",
          type: "application/postscript"
        }
      ]
    };
  }

  componentDidMount() {
    if (getItem("FlowerPlot")) {
      this.setState({
        updateState: 2,
        ...getItem("FlowerPlot").submit,
        ...getItem("FlowerPlot").other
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
        if (params.show_center_number) {
          params.show_center_number = "True";
        } else {
          params.show_center_number = "False";
        }
        if (params.show_class) {
          params.show_class = "True";
        } else {
          params.show_class = "False";
        }
        if (params.show_number) {
          params.show_number = "True";
        } else {
          params.show_number = "False";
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
    removeItem("FlowerPlot");
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");

    // 显示类别设置
    this.colorSelect(".tagSet-one-color", ".tagSet-one-color-colpick");

    // 显示数值标签
    this.colorSelect(".tagSet-two-color", ".tagSet-two-color-colpick");

    // 显示中心标签
    this.colorSelect(".tagSet-three-color", ".tagSet-three-color-colpick");
  };
  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".tagSet-one-color") {
      return colorPrefix(this.state.class_color);
    } else if (val === ".tagSet-two-color") {
      return colorPrefix(this.state.number_color);
    } else {
      return colorPrefix(this.state.center_color);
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
        } else if (val === ".tagSet-one-color") {
          this.setState({
            class_color: "#" + hex,
            class_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else if (val === ".tagSet-two-color") {
          this.setState({
            number_color: "#" + hex,
            number_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        } else {
          this.setState({
            center_color: "#" + hex,
            center_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          });
        }
        $(el).colpickHide();
      }
    });
  };

  // 显示隐藏下载下拉
  downloadFn = e => {
    if (this.state.downloadState) {
      this.setState({
        downloadState: false
      });
    } else {
      this.setState({
        downloadState: true
      });
    }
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
    handleFetchGet(cloudApi.FlowerPlot).then(res => {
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
      case "tag":
        if (this.state.tagState) {
          this.setState({
            tagState: false
          });
        } else {
          this.setState({
            tagState: true
          });
        }
        break;
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState({
      color: value
    });
  };

  // 切换图表样式
  chartTypeFn = index => {
    this.setState(
      {
        type: this.state.typeList[index]
      },
      () => {}
    );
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

  // 显示类别设置
  classCheckFn = e => {
    this.setState({
      class_check: e.target.checked,
      show_class: e.target.checked ? "True" : "False"
    });
  };

  //类别字体
  classFontFn = value => {
    this.setState({
      class_font: value
    });
  };

  //类别字号
  classFontsizeFn = value => {
    this.setState({
      class_fontsize: value
    });
  };
  // 显示数值标签
  numberCheckFn = e => {
    this.setState({
      number_check: e.target.checked,
      show_number: e.target.checked ? "True" : "False"
    });
  };

  //数值字体
  numberFontFn = value => {
    this.setState({
      number_font: value
    });
  };

  //数值字体大小
  numberFontsizeFn = value => {
    this.setState({
      number_fontsize: value
    });
  };

  // 显示数值标签
  centerCheckFn = e => {
    this.setState({
      center_check: e.target.checked,
      show_center_number: e.target.checked ? "True" : "False"
    });
  };

  //中心标签字体
  centerFontFn = value => {
    this.setState({
      cente_font: value
    });
  };

  //中心标签字号
  centerFontsizeFn = value => {
    this.setState({
      center_fontsize: value
    });
  };

  // 花瓣图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      color: this.state.color,
      type: this.state.type,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_class: this.state.show_class,
      class_font: this.state.class_font,
      class_fontsize: this.state.class_fontsize,
      class_color: this.state.class_color,
      show_number: this.state.show_number,
      number_font: this.state.number_font,
      number_fontsize: this.state.number_fontsize,
      number_color: this.state.number_color,
      show_center_number: this.state.show_center_number,
      center_font: this.state.center_font,
      center_fontsize: this.state.center_fontsize,
      center_color: this.state.center_color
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
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        submitState: this.state.submitState,
        updateState: this.state.updateState,
        updateTxt: this.state.updateTxt,
        project_path: this.state.project_path,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        class_colorrgb: this.state.class_colorrgb,
        number_colorrgb: this.state.number_colorrgb,
        center_colorrgb: this.state.center_colorrgb
      }
    };
    setItem("FlowerPlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState({
      submitState: 2
    });

    handleFetchPostJson(cloudApi.FlowerPlot, this.paramsFn())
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
          storageFn("tab", 1);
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
    if (!this.state.updateState) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });

    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );

    handleFetchPut(cloudApi.FlowerPlot, params).then(res => {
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
      <div className="plot flower-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              title="花瓣图"
              helpBool={true}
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
                  isEPS={true}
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
                {/* 
                  图表设置与详情
                */}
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
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {this.state.colorList.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        <div
                          onClick={() => this.chartTypeFn(0)}
                          className={`tooltip-wrap chart-type-one${
                            this.state.type == 1 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`flower-round-gray${
                              this.state.type == 1 ? " flower-round" : ""
                            }`}
                          >
                            <div className="tooltip absolute-one">
                              <div className="tooltip-item1 absolute-one-item1">
                                圆形花瓣图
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
                            this.state.type == 2 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`flower-long-gray${
                              this.state.type == 2 ? " flower-long" : ""
                            }`}
                          >
                            <div className="tooltip absolute-two">
                              <div className="tooltip-item1 absolute-two-item1">
                                长椭圆花瓣图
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
                            this.state.type == 3 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`flower-short-gray${
                              this.state.type == 3 ? " flower-short" : ""
                            }`}
                          >
                            <div className="tooltip absolute-three">
                              <div className="tooltip-item1 absolute-three-item1">
                                短椭圆花瓣图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-three-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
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

                {/* 标签设置 */}
                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.tagState}>
                  {/* 显示类别设置 */}
                  <div className="third-title">
                    <label>
                      <span className="span-label">显示类别设置</span>
                      <Checkbox
                        onChange={this.classCheckFn}
                        checked={this.state.class_check}
                      ></Checkbox>
                    </label>
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.class_font}
                      onChange={this.classFontFn}
                      className="family-item2"
                      disabled={!this.state.class_check}
                    >
                      {this.state.classFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      disabled={!this.state.class_check}
                      value={this.state.class_fontsize}
                      onChange={this.classFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.classFontsize.map(val => (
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
                          style={{ background: this.state.class_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.class_colorrgb}
                        </div>
                        <div
                          className={`tagSet-one-color color-template-icon ${
                            this.state.class_check ? "" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon ${
                            this.state.class_check ? " hide" : ""
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move tagSet-one-color-colpick"></div>
                  </div>
                  {/* 显示数值标签 */}
                  <div className="third-title">
                    <label>
                      <span className="span-label">显示数值标签</span>
                      <Checkbox
                        onChange={this.numberCheckFn}
                        checked={this.state.number_check}
                      ></Checkbox>
                    </label>
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      disabled={!this.state.number_check}
                      value={this.state.number_font}
                      onChange={this.numberFontFn}
                      className="family-item2"
                    >
                      {this.state.classFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      disabled={!this.state.number_check}
                      value={this.state.number_fontsize}
                      onChange={this.numberFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.classFontsize.map(val => (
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
                          style={{ background: this.state.number_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.number_colorrgb}
                        </div>
                        <div
                          className={`tagSet-two-color color-template-icon ${
                            this.state.number_check ? "" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon ${
                            this.state.number_check ? " hide" : ""
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move tagSet-two-color-colpick"></div>
                  </div>
                  {/* 显示中心标签 */}
                  <div className="third-title">
                    <label>
                      <span className="span-label">显示中心标签</span>
                      <Checkbox
                        onChange={this.centerCheckFn}
                        checked={this.state.center_check}
                      ></Checkbox>
                    </label>
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      disabled={!this.state.center_check}
                      value={this.state.center_font}
                      onChange={this.centerFontFn}
                      className="family-item2"
                    >
                      {this.state.classFont.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      disabled={!this.state.center_check}
                      value={this.state.center_fontsize}
                      onChange={this.centerFontsizeFn}
                      className="size-item2"
                    >
                      {this.state.classFontsize.map(val => (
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
                          style={{ background: this.state.center_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.center_colorrgb}
                        </div>
                        <div
                          className={`tagSet-three-color color-template-icon ${
                            this.state.center_check ? "" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon ${
                            this.state.center_check ? " hide" : ""
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize tagSet-three-color-colpick"></div>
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
