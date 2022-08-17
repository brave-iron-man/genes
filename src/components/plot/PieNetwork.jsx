import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, Checkbox, Radio, Switch, message } from "antd";
import {
  columnsData,
  storageFn,
  urlPrefix,
  fontFamily,
  fontSize,
  plotColor,
  width,
  border
} from "../../utils/utils";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { ChartSet, ThemeSet } from "../common/plotCommon/SetComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import api from "../../fetch/fetch";
import cloudApi from "../../fetch/newCloudPlot";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import { setItem, getItem, removeItem } from "../../utils/tableMethods";
import $ from "jquery";
import "../../style/pca3d";

const { Option } = Select;
// 线条类型
const borderImg = [
  "plot_line",
  "plot_spacing",
  "plot_dot",
  "plot_dot_line",
  "plot_square"
];
// 图表类型
const typeArr = [
  {
    deactive: "pienetwork-random ",
    active: "pienetwork-random-active",
    txt: "随机分布"
  },
  {
    deactive: "pienetwork-tree ",
    active: "pienetwork-tree-active",
    txt: "树状分布"
  },
  {
    deactive: "pienetwork-ring ",
    active: "pienetwork-ring-active",
    txt: "环形分布"
  }
];
// 节点形状
const nodeArr = [
  {
    deactive: "circle ",
    active: "circle-active",
    txt: "圆形"
  },
  {
    deactive: "rectangle ",
    active: "rectangle-active",
    txt: "方形"
  },
  {
    deactive: "pie ",
    active: "pie-active",
    txt: "饼形"
  },
  {
    deactive: "ball ",
    active: "ball-active",
    txt: "球形"
  }
];

// 图注位置
const legendPos = [
  {
    deactive: "node-top  ",
    active: "node-top-active",
    txt: "左上"
  },
  {
    deactive: "node-left  ",
    active: "node-left-active",
    txt: "左下"
  },
  {
    deactive: "node-right   ",
    active: "node-right-active",
    txt: "右上"
  },
  {
    deactive: "node-bottom  ",
    active: "node-bottom-active",
    txt: "右下"
  }
];

//下载类型
const downloadArr = [
  {
    suffix: ".pdf",
    name: "PieNetWorkPlot.pdf",
    type: "application/pdf"
  },
  {
    suffix: ".png",
    name: "PieNetWorkPlot.png",
    type: "image/png"
  },
  {
    suffix: ".svg",
    name: "PieNetWorkPlot.svg",
    type: "image/svg+xml"
  }
];

export default class PieNetwork extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      selectIndex: -1, //选择上传文件的索引
      tab: 0, //图表切换0：图表数据，1：图表调整
      tableIndex: 0, //表格索引
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      datumColumns: [], //数据文件头部
      datumData: [], //数据文件body
      groupColumns: [], //分组文件头部
      groupData: [], //分组文件body
      networkColumns: [], //网络文件头部
      networkData: [], //网络文件body
      network_file: "", //网络文件路径
      group_file: "", //分组文件路径
      data_file: "", //数据文件路径
      project_path: "", //项目路径
      imgUrl: "", //图片路径
      updateTxt: "更新绘图",
      color: "Accent", //图表默认
      type: "0", //图表类型
      style: false, //图表样式
      node_shape: "0", //节点形状
      edge_width: "1", //线条宽度
      edge_type: "1", //线条类型
      show_legend: "TRUE", //显示图注
      legend_pos: "1", //图注位置
      maintitle: "Pie network", //主标题
      maintitle_font: "serif", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#000000", //主标题颜色
      show_label: true, //显示标签
      label_font: "serif", ///标签字体
      label_fontsize: "10", ///标签字体大小
      label_color: "#000000", ///标签颜色
      label_pos: "1", //标签距离
      label_dist: "0", //标签距离
      label_colorrgb: "RGB(0, 0, 0)",
      maintitle_colorrgb: "RGB(0, 0, 0)"
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("PieNetWorkPlot")) {
      this.setState(
        {
          updateState: 2,
          ...getItem("PieNetWorkPlot").submit,
          ...getItem("PieNetWorkPlot").other
        },
        () => {
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn("data", true);
        this.sampleFn("group", true);
        this.sampleFn("network", true);
        this.colorSelectWrap();
      }
    }
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        // console.log(res.data);
        // let params = {},
        //   param_data = res.data.result_list[2].para_list;
        // let resource = res.data.result_list[1],
        //   table = dataReorganization(resource.show_data);
        // param_data.forEach(item => {
        //   params[item.en_name] = item.value;
        // });
        // this.setState(
        //   {
        //     project_path:
        //       res.data.result_list[0].png_file_path +
        //       "?random=" +
        //       new Date().toUTCString(),
        //     plot_file_path: resource.return_data_path,
        //     data: table.data,
        //     columns: table.columns,
        //     ...params,
        //     submitState: 1,
        //     updateState: 2,
        //     tab: 1
        //   },
        //   () => {
        //     this.saveArg();
        //   }
        // );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("PieNetwork");
  }

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(
      ".theme-color",
      ".theme-color-colpick",
      this.state.maintitle_color
    );
    // 标签颜色
    this.colorSelect(
      ".label-color",
      ".label-color-colpick",
      this.state.label_color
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
        if (val === ".theme-color") {
          this.setState(() => ({
            maintitle_color: "#" + hex,
            maintitle_colorrgb:
              "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          }));
        } else if (val === ".label-color") {
          this.setState(() => ({
            label_color: "#" + hex,
            label_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
          }));
        }
        $(el).colpickHide();
      }
    });
  };
  // 显示隐藏下载下拉
  downloadFn = () => {
    this.setState(() => ({
      downloadState: !this.state.downloadState
    }));
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState(() => ({
      fileIndex: index,
      downloadState: false
    }));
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
  sampleFn = (type, allow) => {
    handleFetchGet(cloudApi.PieNetWorkPlot + "?plot_type=" + type).then(res => {
      if (res.data.code === 2000) {
        if (allow) {
          this.setState(() => ({
            imgUrl: res.data.sample_png_path
          }));
        }
        this.setState(() => ({
          submitState: 0,
          project_path: res.data.sample_png_path
        }));
        var data = columnsData(res.data);
        if (type === "data") {
          this.setState(() => ({
            datumData: data.data,
            datumColumns: data.columns,
            data_file: res.data.sample_file_path
          }));
        } else if (type === "group") {
          this.setState(() => ({
            groupData: data.data,
            groupColumns: data.columns,
            group_file: res.data.sample_file_path
          }));
        } else {
          this.setState(() => ({
            networkData: data.data,
            networkColumns: data.columns,
            network_file: res.data.sample_file_path
          }));
        }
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
        this.setState(() => ({
          graphState: this.state.graphState ? false : true
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: this.state.themeState ? false : true
        }));
        break;
      case "label":
        this.setState(() => ({
          labelState: this.state.labelState ? false : true
        }));
    }
  };

  //选择图表颜色
  chartColorFn = value => {
    this.setState(() => ({
      color: value
    }));
  };

  //图表类型
  typeFn = index => {
    this.setState(() => ({
      type: JSON.stringify(index)
    }));
  };
  //图表样式
  plotStyleFn = e => {
    this.setState(() => ({
      style: e.target.checked
    }));
  };
  //节点形状
  nodeShapeFn = index => {
    this.setState(() => ({
      node_shape: JSON.stringify(index)
    }));
  };

  //形状宽度
  shapeWidthFn = val => {
    this.setState(() => ({
      edge_width: val
    }));
  };

  //形状类型
  shapeTypeFn = val => {
    this.setState(() => ({
      edge_type: val
    }));
  };

  //显示图注
  showLegendFn = e => {
    this.setState(() => ({
      show_legend: e.target.value
    }));
  };

  //图注位置
  legendPosFn = index => {
    if (this.state.show_legend === "FALSE") return;
    this.setState(() => ({
      legend_pos: JSON.stringify(index)
    }));
  };
  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(() => ({
        maintitle: e.target.value
      }));
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(() => ({
      maintitle_font: value
    }));
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(() => ({
      maintitle_fontsize: value
    }));
  };

  // 显示标签
  switchFn = val => {
    this.setState(() => ({
      show_label: val
    }));
  };

  //标签字体
  labelFontFn = val => {
    this.setState(() => ({
      label_font: val
    }));
  };

  //标签字号
  labelFontsizeFn = val => {
    this.setState(() => ({
      label_fontsize: val
    }));
  };

  //标签位置
  labelPosFn = e => {
    this.setState(() => ({
      label_pos: e.target.value
    }));
  };

  //标签距离
  labelDistFn = val => {
    this.setState(() => ({
      label_dist: val
    }));
  };

  // 盒型图参数
  paramsFn = () => {
    var params = {
      data_file: this.state.data_file,
      group_file: this.state.group_file,
      network_file: this.state.network_file,
      color: this.state.color,
      type: this.state.type,
      style: this.state.style ? "1" : "0",
      node_shape: this.state.node_shape,
      edge_width: this.state.edge_width,
      edge_type: this.state.edge_type,
      show_legend: this.state.show_legend,
      legend_pos: this.state.legend_pos,
      maintitle: this.state.maintitle,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_label: this.state.show_label ? "TRUE" : "FALSE",
      label_font: this.state.label_font,
      label_fontsize: this.state.label_fontsize,
      label_color: this.state.label_color,
      label_pos: this.state.label_pos,
      label_dist: this.state.label_dist
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        tab: this.state.tab,
        datumData: this.state.datumData,
        datumColumns: this.state.datumColumns,
        groupData: this.state.groupData,
        groupColumns: this.state.groupColumns,
        networkData: this.state.networkData,
        networkColumns: this.state.networkColumns,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        labelState: this.state.labelState,
        submitState: this.state.submitState,
        zoomInState: this.state.zoomInState,
        project_path: this.state.project_path,
        imgUrl: this.state.imgUrl,
        label_colorrgb: this.state.label_colorrgb,
        maintitle_colorrgb: this.state.maintitle_colorrgb
      }
    };
    setItem("PieNetWorkPlot", plotparams);
  };
  //提交绘图
  submitImg = () => {
    this.setState(() => ({
      submitState: 2
    }));
    handleFetchPostJson(cloudApi.PieNetWorkPlot, this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState(() => ({
            submitState: 0,
            updateState: 0
          }));
          if (res.data.code === 4011) {
            message.warning(res.data.message);
          } else {
            message.error(res.data.message);
          }
        } else {
          var d = new Date();
          this.setState(
            () => ({
              project_path: res.data.output_filepath,
              imgUrl: res.data.output_filepath + "?random=" + d.toUTCString(),
              submitState: 1,
              updateState: 2,
              tab: 1
            }),
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState(() => ({
          submitState: 0
        }));
      });
  };

  // 更新视图
  updateImg = () => {
    if (!this.state.updateState) return;
    this.setState(() => ({
      updateState: 1,
      updateTxt: "更新中..."
    }));
    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );
    handleFetchPut(cloudApi.PieNetWorkPlot, params).then(res => {
      if (res.data.code === 2000) {
        var d = new Date();
        this.setState(
          () => ({
            updateState: 2,
            updateTxt: "更新绘图",
            imgUrl: res.data.output_filepath + "?random=" + d.toUTCString(),
            project_path: res.data.output_filepath
          }),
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

  sampleDownload = () => {
    const {
      selectIndex,
      downloadUrl_data,
      downloadUrl_group,
      downloadUrl_net
    } = this.state;
    this.setState({
      select: false
    });
    if (!selectIndex && downloadUrl_data) {
      this.sampleDownloadApi(downloadUrl_data);
    } else if (selectIndex === 1 && downloadUrl_group) {
      this.sampleDownloadApi(downloadUrl_group);
    } else if (selectIndex === 2 && downloadUrl_net) {
      this.sampleDownloadApi(downloadUrl_net);
    } else {
      message.error("示例文件不存在！");
      return;
    }
  };
  sampleDownloadApi = url => {
    handleFetchPostJson(api.down_sample, {
      sample_file: url
    }).then(res => {
      if (res.data.code === 2000) {
        location.href = res.data.sample_url;
      } else {
        message.error(
          `${
            data.message
              ? data.message
              : localStorage.getItem("token")
              ? "示例文件不存在！"
              : "请先登入，然后点击下载！"
          }`
        );
      }
    });
  };

  callBackFile = (obj, type, index) => {
    if (type == obj) {
      this.sampleFn("data", true);
      this.sampleFn("group", true);
      this.sampleFn("network", true);
    } else {
      this.setState({
        submitState: 0
      });
      if (index == 0) {
        this.setState({
          datumData: obj.data,
          datumColumns: obj.columns,
          data_file: obj.file_save_path
        });
      }
      if (index == 1) {
        this.setState({
          groupData: obj.data,
          groupColumns: obj.columns,
          group_file: obj.file_save_path
        });
      }
      if (index == 2) {
        this.setState({
          networkData: obj.data,
          networkColumns: obj.columns,
          network_file: obj.file_save_path
        });
      }
    }
  };

  render() {
    return (
      <div className="plot three-dimensionpac">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="饼状网络图"
              helpTitle="查看帮助"
            />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <img
                  src={this.state.imgUrl}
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
            <ReconstructionMultipleUploadComponent
              tab={this.state.tab}
              submitState={this.state.submitState}
              uploadFileTile={["数据文件", "分组文件", "网络文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={this.state.data_file}
              columns={this.state.datumColumns}
              data={this.state.datumData}
              plot_file_path2={this.state.group_file}
              columns2={this.state.groupColumns}
              data2={this.state.groupData}
              plot_file_path3={this.state.network_file}
              columns3={this.state.networkColumns}
              data3={this.state.networkData}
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
                      onChange={this.chartColorFn}
                      className="chart-color-select"
                    >
                      {plotColor.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>

                  {/* 图表类型 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">图表类型</div>
                    <ul className="node-shape">
                      {typeArr.map((val, index) => (
                        <li
                          onClick={() => this.typeFn(index)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border default-border${
                              this.state.type == index ? " shape-active" : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.type == index
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt type-width">
                                {val.txt}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={this.state.style}
                        onChange={this.plotStyleFn}
                      >
                        <span className="check-val">显示箭头</span>
                      </Checkbox>
                    </div>
                  </div>

                  {/* 节点形状 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">节点形状</div>
                    <ul className="node-shape">
                      {nodeArr.map((val, index) => (
                        <li
                          onClick={() => this.nodeShapeFn(index)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border${
                              this.state.node_shape == index
                                ? " shape-active"
                                : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.node_shape == index
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt">{val.txt}</div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 形状宽度 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">线条宽度</div>
                    <Select
                      value={this.state.edge_width}
                      onChange={this.shapeWidthFn}
                      className="chart-color-select"
                    >
                      {width.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 形状类型 */}
                  <div className="chart-color">
                    <div className="chart-color-item1">线条类型</div>
                    <Select
                      value={this.state.edge_type}
                      onChange={this.shapeTypeFn}
                      className="chart-color-select"
                    >
                      {border.map((val, i) => (
                        <Option value={val} key={val}>
                          <img
                            alt=""
                            src={require("../../image/" +
                              borderImg[i] +
                              ".png")}
                          />
                        </Option>
                      ))}
                    </Select>
                  </div>

                  {/* 显示图注 */}
                  <div className="legend showlegend">
                    <div className="legend-item1">显示图注</div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.showLegendFn}
                        value={this.state.show_legend}
                      >
                        <Radio value={"TRUE"}>
                          <span className="span-right">是</span>
                        </Radio>
                        <Radio value={"FALSE"}>
                          <span className="span-right">否</span>
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  {/* 图注位置 */}
                  <div className="legend">
                    <div className="legend-item1">图注位置</div>
                    <ul className="node-shape">
                      {legendPos.map((val, index) => (
                        <li
                          onClick={() => this.legendPosFn(index + 1)}
                          className="node-shape-li"
                          key={val.deactive}
                        >
                          <div
                            className={`node-shape-border${
                              this.state.legend_pos == index + 1
                                ? " shape-active"
                                : ""
                            }${
                              this.state.show_legend === "FALSE"
                                ? " not-allowed"
                                : ""
                            }`}
                          >
                            <div
                              className={`${
                                this.state.legend_pos == index + 1
                                  ? val.deactive + val.active
                                  : val.deactive
                              }`}
                            ></div>
                            <div className="node-title">
                              <Icon type="caret-up" className="node-icon" />
                              <div className="node-txt">{val.txt}</div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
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

                {/* 标签设置 */}
                <li onClick={() => this.diagramFn("label")} className="tagSet">
                  <div
                    title={storageFn("token") ? "" : "您还未登录"}
                    className="tagSet-item1"
                  >
                    <Icon
                      type="caret-right"
                      className={`tagSet-icon${
                        this.state.labelState ? " icon-active" : ""
                      }`}
                    />
                    <div className="tagSet-txt">标签设置</div>
                  </div>
                </li>

                <li
                  className={`tagSet-content${
                    this.state.labelState ? " show" : " hide"
                  }`}
                >
                  {/* 显示标签 */}
                  <div className="third-title">
                    <span>显示标签</span>
                    <Switch
                      checked={this.state.show_label}
                      onChange={this.switchFn}
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.label_font}
                      disabled={this.state.show_label ? false : true}
                      onChange={this.labelFontFn}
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
                      value={this.state.label_fontsize}
                      disabled={this.state.show_label ? false : true}
                      onChange={this.labelFontsizeFn}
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
                          style={{ background: this.state.label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.label_colorrgb}
                        </div>
                        <div
                          className={`label-color color-template-icon${
                            this.state.show_label ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_label ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize label-color-colpick"></div>
                  </div>
                  {/* 位置 */}
                  <div className="size">
                    <div className="size-item1">位置</div>
                    <Radio.Group
                      value={this.state.label_pos}
                      onChange={this.labelPosFn}
                    >
                      <Radio value={"1"}>上</Radio>
                      <Radio value={"2"}>下</Radio>
                      <Radio value={"3"}>左</Radio>
                      <Radio value={"4"}>右</Radio>
                    </Radio.Group>
                  </div>
                  {/* 距离 */}
                  <div className="size">
                    <div className="size-item1">距离</div>
                    <Select
                      value={this.state.label_dist}
                      onChange={this.labelDistFn}
                      className="size-item2"
                    >
                      {width.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                </li>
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
