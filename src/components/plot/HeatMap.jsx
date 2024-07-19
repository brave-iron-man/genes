import React, { Component } from "react";
import { Input, Select, Radio, Checkbox, message } from "antd";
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
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import {
  setItem,
  getItem,
  removeItem,
  dataReorganization
} from "../../utils/tableMethods";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { getUrlParam } from "../../utils/commonMethod";
import { SelectIconStyleComponent } from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import Zmage from "react-zmage";
import $ from "jquery";
import { history } from "../../App";
import { RadioWordwrap } from "../common/analysisCommon/FormComponent";

const { Option } = Select;
const hpColor = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};

const legendArr = [
  {
    name: "上",
    value: "top"
  },
  {
    name: "下",
    value: "bottom"
  },
  {
    name: "左",
    value: "left"
  },
  {
    name: "右",
    value: "right"
  }
];
export default class Heatmap extends Component {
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
      hp_color1: "first_color", //图表默认brgb
      hp_style: "0", //图表样式
      hp_styleleft: false, //显示数值
      hp_styleright: false, //添加网格线
      hp_scale: "none", //归一化
      hp_cluster: "both", //聚类方式
      hp_legend_pos: "right", //图注位置;默认right;
      hp_maintitle_font: "serif", //主标题字体;默认arial
      hp_maintitle_fontsize: "14", //主标题字体大小;默认12
      x_axis_font: "serif", //X轴字体;默认arial
      x_axis_fontsize: "13", //X轴字体大小;默认12
      x_axis_rotate: "0", //X轴文字旋转角度;默认0
      y_axis_font: "serif", //Y轴字体;默认arial
      y_axis_fontsize: "13", //Y轴字体大小;默认12
      y_axis_transform: "raw", //Y轴数值转换;默认raw
      hpColor: [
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
      hpScale: ["row", "column", "none"], //归一化列表，默认值row
      hpCluster: ["row", "column", "both", "none"], //聚类方式，默认值是both
      hp_maintitle: "heatmap", //主标题
      hpMaintitleFont: ["serif", "sans", "mono"], //主标题字体;默认arial
      hpMaintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认12
      hp_maintitle_color: "#666666", //支持hex、rgba
      hp_maintitle_colorrgb: "RGB(102, 102, 102)",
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
          name: "heatmap.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "heatmap.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "heatmap.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "heatmap.eps",
          type: "application/postscript"
        }
      ]
    };
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("HeatMap")) {
      this.setState({
        updateState: 2,
        ...getItem("HeatMap").submit,
        ...getItem("HeatMap").other
      });
    } else {
      let project_id = getUrlParam("project_id");
      if (project_id) {
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
    this.colorSelectWrap();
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

        for (let key in hpColor) {
          if (hpColor[key] == params.hp_color) {
            params.hp_color1 = key;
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
    removeItem("HeatMap");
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
      return colorPrefix(this.state.hp_maintitle_color);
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
          this.setState(
            {
              hp_maintitle_color: "#" + hex,
              hp_maintitle_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {}
          );
        } else if (val === ".xaxis-color") {
          this.setState(
            {
              x_axis_color: "#" + hex,
              x_axis_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {}
          );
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
  downloadFile = (index) => {
    this.setState({
      fileIndex: index,
      downloadState: false
    });
    window.location.href =
      urlPrefix(this.state.project_path) + this.state.downloadArr[index].suffix;
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.HeatMap).then((res) => {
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
  tabFn = (index) => {
    this.setState({
      tab: index
    });
  };

  // 图表调整切换
  diagramFn = (name) => {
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
  chartColorFn = (value) => {
    this.setState({
      hp_color1: value
    });
  };
  selectChartChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  //图表样式转换
  hpStyleState = () => {
    if (this.state.hp_styleleft && this.state.hp_styleright) {
      this.setState({
        hp_style: "3"
      });
    } else if (!this.state.hp_styleleft && this.state.hp_styleright) {
      this.setState({
        hp_style: "2"
      });
    } else if (this.state.hp_styleleft && !this.state.hp_styleright) {
      this.setState({
        hp_style: "1"
      });
    } else {
      this.setState({
        hp_style: "0"
      });
    }
  };

  //图表样式
  hpStyle = (e, index) => {
    if (index === 1) {
      this.setState(
        {
          hp_styleleft: e.target.checked
        },
        () => {
          this.hpStyleState();
        }
      );
    } else {
      this.setState(
        {
          hp_styleright: e.target.checked
        },
        () => {
          this.hpStyleState();
        }
      );
    }
  };

  // 归一化
  hpScaleFn = (value) => {
    this.setState({
      hp_scale: value
    });
  };

  //聚类方式
  hpClusterFn = (value) => {
    this.setState({
      hp_cluster: value
    });
  };

  // 图注位置
  hpLegendPos = (e) => {
    this.setState({
      hp_legend_pos: e.target.value
    });
  };

  //主题标题
  themeFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        hp_maintitle: e.target.value
      });
    }
  };

  //选择主题字体family
  themeFontFn = (value) => {
    this.setState({
      hp_maintitle_font: value
    });
  };

  //选择主题字体大小
  themeFontsizeFn = (value) => {
    this.setState({
      hp_maintitle_fontsize: value
    });
  };

  //X轴标题
  xaxisFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        x_axis_title: e.target.value
      });
    }
  };

  //X轴字体family
  xaxisFontFn = (value) => {
    this.setState({
      x_axis_font: value
    });
  };

  //X轴字体大小
  xaxisFontsizeFn = (value) => {
    this.setState({
      x_axis_fontsize: value
    });
  };

  //X轴文字旋转角度
  xaxisRotateFn = (value) => {
    this.setState({
      x_axis_rotate: value
    });
  };

  //Y轴数值转换
  yaxisTransformFn = (e) => {
    this.setState({
      y_axis_transform: e.target.value
    });
  };

  //Y轴标题
  yaxisFn = (e) => {
    if (e.target.value.length <= 12) {
      this.setState({
        y_axis_title: e.target.value
      });
    }
  };

  //Y轴字体family
  yaxisFontFn = (value) => {
    this.setState({
      y_axis_font: value
    });
  };

  //Y轴字体大小
  yaxisFontsizeFn = (value) => {
    this.setState({
      y_axis_fontsize: value
    });
  };

  // 盒型图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path,
      hp_color1: this.state.hp_color1,
      hp_style: this.state.hp_style,
      hp_scale: this.state.hp_scale,
      hp_cluster: this.state.hp_cluster,
      hp_legend_pos: this.state.hp_legend_pos,
      hp_maintitle: this.state.hp_maintitle,
      hp_maintitle_font: this.state.hp_maintitle_font,
      hp_maintitle_fontsize: this.state.hp_maintitle_fontsize,
      hp_maintitle_color: this.state.hp_maintitle_color,
      x_axis_title: this.state.x_axis_title,
      x_axis_rotate: this.state.x_axis_rotate,
      x_axis_font: this.state.x_axis_font,
      x_axis_fontsize: this.state.x_axis_fontsize,
      x_axis_color: this.state.x_axis_color,
      y_axis_title: this.state.y_axis_title,
      y_axis_font: this.state.y_axis_font,
      y_axis_fontsize: this.state.y_axis_fontsize,
      y_axis_color: this.state.y_axis_color,
      y_axis_transform: this.state.y_axis_transform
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
        chartState: this.state.chartState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        xaxisState: this.state.xaxisState,
        yaxisState: this.state.yaxisState,
        submitState: this.state.submitState,
        updateState: this.state.updateState,
        updateTxt: this.state.updateTxt,
        project_path: this.state.project_path,
        hp_styleleft: this.state.hp_styleleft,
        hp_styleright: this.state.hp_styleright,
        x_axis_colorrgb: this.state.x_axis_colorrgb,
        y_axis_colorrgb: this.state.y_axis_colorrgb,
        hp_maintitle_colorrgb: this.state.hp_maintitle_colorrgb
      }
    };
    setItem("HeatMap", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.HeatMap, {
      ...this.paramsFn(),
      hp_color: hpColor[this.state.hp_color1]
    })
      .then((res) => {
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
          this.setState(
            {
              project_path:
                res.data.output_filepath +
                "?random=" +
                new Date().toUTCString(),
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
      this.paramsFn(),
      {
        hp_color: hpColor[this.state.hp_color1]
      }
    );

    handleFetchPut(cloudApi.HeatMap, params).then((res) => {
      if (res.data.code === 2000) {
        var d = new Date();
        this.setState(
          {
            updateState: 2,
            updateTxt: "更新绘图",
            project_path:
              res.data.output_filepath + "?random=" + new Date().toUTCString()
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

  linkBtn = () => {
    history.push("/chart/InteHeatMap");
  };

  selectChange = (value, name, type) => {
    let obj = {};
    obj[name] = value;

    this.setState({
      ...obj
    });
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
      hp_color1,
      hp_styleleft,
      hp_styleright,
      hp_scale,
      hpScale,
      hp_cluster,
      hpCluster,
      themeState,
      hp_maintitle,
      hp_maintitle_font,
      hpMaintitleFont,
      hp_maintitle_fontsize,
      hpMaintitleFontsize,
      hp_maintitle_color,
      hp_maintitle_colorrgb,
      xaxisState,
      x_axis_title,
      x_axis_font,
      xaxisFont,
      x_axis_fontsize,
      x_axis_rotate,
      xaxisRotate,
      x_axis_color,
      x_axis_colorrgb,
      yaxisState,
      y_axis_transform,
      y_axis_title,
      y_axis_font,
      y_axis_fontsize,
      y_axis_color,
      y_axis_colorrgb,
      hp_legend_pos
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          {/* 左侧内容 */}
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              linkStatus={true}
              linkBtn={this.linkBtn}
              lintTxt={"体验交互热图"}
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
                {/* 
                  图表设置与详情
                */}
                <ChartSet graphState={graphState} diagramFn={this.diagramFn} />
                <ItemListContainer tips={graphState}>
                  {/* 图表颜色 */}
                  <SelectIconStyleComponent
                    value={hp_color1}
                    labelName="图表颜色"
                    selectChartChange={(value) =>
                      this.selectChartChange(value, "hp_color1")
                    }
                  />
                  {/* 图表样式 */}
                  <div className="chart-style">
                    <div className="chart-style-item1">图表样式</div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={hp_styleleft}
                        onChange={(e) => this.hpStyle(e, 1)}
                      >
                        <span className="check-val">显示数值</span>
                      </Checkbox>
                      <Checkbox
                        checked={hp_styleright}
                        onChange={(e) => this.hpStyle(e, 2)}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>
                  {/* 归一化 */}
                  <div className="normalize">
                    <div className="normalize-item1">标准化</div>
                    <Select
                      value={hp_scale}
                      onChange={this.hpScaleFn}
                      className="family-item2"
                    >
                      {hpScale.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 聚类方式 */}
                  <div className="cluster">
                    <div className="cluster-item1">聚类方式</div>
                    <Select
                      value={hp_cluster}
                      onChange={this.hpClusterFn}
                      className="family-item2"
                    >
                      {hpCluster.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend">
                    {/* <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group>
                        <Radio disabled={true} value="top">
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio disabled={true} value="bottom">
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio disabled={true} value="left">
                          <span className="span-right">左</span>
                        </Radio>
                        <Radio checked={true} value="right">
                          <span>右</span>
                        </Radio>
                      </Radio.Group>
                    </div> */}
                    <div className="legend-item1">图注位置</div>
                    <RadioWordwrap
                      value={hp_legend_pos}
                      labelName=""
                      radioArr={legendArr}
                      radioStyle={{
                        marginTop: 25,
                        marginBottom: 25
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 0,
                        marginRight: 0
                      }}
                      radioChange={(value) =>
                        this.selectChange(value, "hp_legend_pos")
                      }
                    />
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet themeState={themeState} diagramFn={this.diagramFn} />
                <ItemListContainer tips={themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={hp_maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={hp_maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {hpMaintitleFont.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={hp_maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {hpMaintitleFontsize.map((val) => (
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
                          style={{ background: hp_maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {hp_maintitle_colorrgb}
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

                {/* X轴设置 */}
                <XaxisSet xaxisState={xaxisState} diagramFn={this.diagramFn} />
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
                      {hpMaintitleFontsize.map((val) => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="angle">
                    {/* 文字旋转角度 */}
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

                {/* Y轴设置 */}
                <YaxisSet yaxisState={yaxisState} diagramFn={this.diagramFn} />
                <ItemListContainer tips={yaxisState}>
                  {/* 数值转换 */}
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
                      {hpMaintitleFontsize.map((val) => (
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
                    <div className="colpick-move colpick-move-resize yaxis-color-colpick"></div>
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
