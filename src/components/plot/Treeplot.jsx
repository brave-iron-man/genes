import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, message } from "antd";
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
import { ChartSet, ThemeSet } from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../style/treeplot";
import Zmage from "react-zmage";

const { Option } = Select;

export default class Treeplot extends Component {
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
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      updateTxt: "更新绘图",
      maintitle: "Tree plot", //主标题
      color: "Accent", //图表颜色
      type: "1", //图表样式
      line_width: "1", //线条宽度
      cluster_method: "ward.D", //聚类方式
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      typeList: ["1", "2", "3", "4"], //图表样式，默认值'1'
      lineWidth: ["0.2", "0.5", "1", "1.2", "1.5", "1.8", "2"], //线条宽度，默认是'1'
      clusterMethod: ["ward.D", "ward.D2", "single", "complete", "average"], //聚类方式，默认ward.D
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
      maintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      maintitle_color: "#666666", //支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "treeplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "treeplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "treeplot.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "treeplot.eps",
          type: "application/postscript"
        }
      ]
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("TreePlot")) {
      this.setState(
        {
          updateState: 2,
          ...getItem("TreePlot").submit,
          ...getItem("TreePlot").other
        },
        () => {
          this.colorSelect(".theme-color", ".theme-color-colpick");
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
        // 主题颜色
        this.colorSelect(".theme-color", ".theme-color-colpick");
      }
    }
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
    removeItem("TreePlot");
  }

  //每次选择后颜色固定
  fixColor = () => {
    return colorPrefix(this.state.maintitle_color);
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
        this.setState({
          maintitle_color: "#" + hex,
          maintitle_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
        });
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
    handleFetchGet(cloudApi.TreePlot).then(res => {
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

  // 图标数据、图标调整切换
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
    this.setState({
      type: this.state.typeList[index]
    });
  };

  // 线条宽度
  lineWidthFn = val => {
    this.setState({
      line_width: val
    });
  };

  // 聚类方法
  clusterMethodFn = val => {
    this.setState({
      cluster_method: val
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

  // 提交绘图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      color: this.state.color,
      type: this.state.type,
      line_width: this.state.line_width,
      cluster_method: this.state.cluster_method,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color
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
        zoomInState: this.state.zoomInState,
        submitState: this.state.submitState,
        project_path: this.state.project_path,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        tab: this.state.tab
      }
    };
    setItem("TreePlot", plotparams);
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
    handleFetchPostJson(cloudApi.TreePlot, this.paramsFn())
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
          submitState: 0,
          submitTxt: "提交绘图"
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

    handleFetchPut(cloudApi.TreePlot, params).then(res => {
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
      <div className="plot tree-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              title="树状图"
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
                            className={`tree-level-gray${
                              this.state.type == 1 ? " tree-level" : ""
                            }`}
                          >
                            <div className="tooltip absolute-one">
                              <div className="tooltip-item1 absolute-one-item1">
                                水平树状图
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
                            className={`tree-vertical-gray${
                              this.state.type == 2 ? " tree-vertical" : ""
                            }`}
                          >
                            <div className="tooltip absolute-two">
                              <div className="tooltip-item1 absolute-two-item1">
                                垂直树状图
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
                            className={`tree-growing-gray${
                              this.state.type == 3 ? " tree-growing" : ""
                            }`}
                          >
                            <div className="tooltip absolute-three">
                              <div className="tooltip-item1 absolute-three-item1">
                                环形树状图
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
                            this.state.type == 4 ? " chart-active" : ""
                          }`}
                        >
                          <div
                            className={`tree-branch-gray${
                              this.state.type == 4 ? " tree-branch" : ""
                            }`}
                          >
                            <div className="tooltip absolute-four">
                              <div className="tooltip-item1 absolute-four-item1">
                                分支树状图
                              </div>
                              <Icon
                                type="caret-up"
                                className="tooltip-item2 absolute-four-item2"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* 线条宽度 */}
                  <div className="cluster">
                    <div className="cluster-item1">线条宽度</div>
                    <Select
                      value={this.state.line_width}
                      onChange={this.lineWidthFn}
                      className="family-item2"
                    >
                      {this.state.lineWidth.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 聚类方法 */}
                  <div className="cluster tree-cluster">
                    <div className="cluster-item1">聚类方法</div>
                    <Select
                      value={this.state.cluster_method}
                      onChange={this.clusterMethodFn}
                      className="family-item2"
                    >
                      {this.state.clusterMethod.map((val, index) => (
                        <Option key={index} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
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
                  {/* 字体 */}
                  <div className="family">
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
                    <div className="colpick-move colpick-move-resize theme-color-colpick"></div>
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
