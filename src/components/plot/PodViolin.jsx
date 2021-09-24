import React, { Component, lazy, Suspense } from "react";
import { Tabs, Collapse, Icon, Tooltip, message, Checkbox, Spin } from "antd";

import $ from "jquery";
import Zmage from "react-zmage";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";

import { gradualColor, dispersedColor } from "./../../utils/tableMethods";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  CustomColorComponent,
  SelectInputComponent,
  TableSubmitComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent,
  PureFileUploadComponent,
  DiscreteGradientComponent,
  MultiCheckedIconComponent,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
  SlideSwitch,
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";

import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
const gRe = /^(0|[1-9][0-9]*)?$/;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;

const rotateArr = [0, 30, 45, 60, 90];

const dispersedGradual = [
  {
    name: "离散型",
    value: "离散型"
  },
  ...dispersedColor,
  {
    name: "渐变型",
    value: "渐变型"
  },
  ...gradualColor
];

const innerArr = [
  {
    icon: "icon-g_quartile",
    iconActive: "icon-quartile",
    value: "quartile",
    title: "四分位线"
  },
  {
    icon: "icon-g_cloud_box1",
    iconActive: "icon-cloud_box",
    value: "box",
    title: "盒状"
  },
  {
    icon: "icon-g_p_point",
    iconActive: "icon-p_point",
    value: "point",
    title: "点状"
  },
  {
    icon: "icon-g_p_string",
    iconActive: "icon-p_string",
    value: "stick",
    title: "线状"
  }
  // {
  //   icon: "icon-g_p_normal",
  //   iconActive: "icon-p_normal",
  //   value: null,
  //   title: "标准"
  // }
];

const scaleArr = [
  {
    name: "等宽度",
    value: "width"
  },
  {
    name: "等面积",
    value: "area"
  },
  {
    name: "按量归一",
    value: "count"
  }
];

const styleArr = ["ticks", "white", "dark", "whitegrid", "darkgrid"];

const blurObj = {
  bw: 0.9,
  gridsize: 20,
  saturation: 0.9
};
export default class PodViolin extends Component {
  state = {
    tab: 0,
    error: "",
    updateState: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    tableVisible: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",

    columns: [],
    dataSource: [],
    plotImg: "",
    downloadUrl: {},

    bw: 0.9,
    scale: "area",
    gridsize: 20,
    palette: "tab20",
    saturation: 0.9,
    inner: "quartile",
    style: "ticks",
    inner_color: "#ffffff",

    title: "",
    title_font: "Arial",
    title_fontsize: 14,
    title_color: "#000000",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 12,
    x_title_color: "#000000",
    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotation: 0,

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_title_color: "#000000",
    y_label_font: "Arial",
    y_label_size: 14,
    y_label_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("PodViolin")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("PodViolin"))
      });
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
    sessionStorage.removeItem("PodViolin");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.pods_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input_demo);
            obj = {
              submitState: 0,
              downloadUrl: {
                ...data.output_demo
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input_demo.path,
              plotImg:
                data.output_demo.png.preview + "?random=" + new Date().getTime()
            };
          }
          obj.sample_path = data.input_demo.path;
          this.setState(obj);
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
            submitState: 0,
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

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.pods_preveiw, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 2,
              downloadUrl: {
                ...data.plot_data
              },
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              sessionStorage.setItem("PodViolin", JSON.stringify(this.state));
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

  // 提交分析
  submitImg = () => {
    const { loading, submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState || loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.pods, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            downloadUrl: {
              ...data.plot_data
            },
            project_id: data.project_id,
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("PodViolin", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, loading, saturation, gridsize, bw } = this.state;
    if (!project_id || loading) return;
    if (!saturation) {
      message.warning("请输入颜色饱和度！");
      return;
    } else if (!bw) {
      message.warning("请输入核密度带宽！");
      return;
    } else if (!gridsize) {
      message.warning("请输入统计点数！");
      return;
    } else if (gridsize && gridsize < 2) {
      message.warning("请输入正确的统计点数！");
      return;
    }
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中.."
    });
    handleFetchPut(api.pods, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            downloadUrl: {
              ...data.plot_data
            },
            plotImg:
              data.plot_data.png.preview + "?random=" + new Date().getTime()
          });
          message.success("更新成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
            updateState: 2,
            updateTxt: "更新绘图"
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("PodViolin", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          loading: false
        });
        message.error("更新失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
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
    if (name === "gridsize") {
      if (!gRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputChange = (value, name) => {
    if (name === "bw" || name === "saturation") {
      if (!opacityRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputBlur = (value, type) => {
    if (!this.state[type]) {
      this.setState({
        [type]: blurObj[type]
      });
    }
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-inner-color",
          "chartSet",
          "inner_color"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_title_color"
        );
        // this.bindColpickMethods(
        //   "#xAxisSet-text-color",
        //   "xAxisSet",
        //   "x_label_color"
        // );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_title_color"
        );
        // this.bindColpickMethods(
        //   "#yAxisSet-text-color",
        //   "yAxisSet",
        //   "y_label_color"
        // );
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
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }
        this.setState({
          [name]: "#" + hex
        });
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    let { downloadUrl } = this.state;
    if (!downloadUrl[type]) {
      message.warning("暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      loading,
      columns,
      plotImg,
      cloudFile,
      updateTxt,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      updateState,
      tableVisible,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      downloadUrl,

      ...other
    } = this.state;
    return {
      ...other,
      bw: Number(other.bw),
      gridsize: Number(other.gridsize),
      saturation: Number(other.saturation),
      title_fontsize: Number(other.title_fontsize),
      x_title_size: Number(other.x_title_size),
      x_label_size: Number(other.x_label_size),
      x_label_rotation: Number(other.x_label_rotation),
      y_title_size: Number(other.y_title_size),
      y_label_size: Number(other.y_label_size)
    };
  };

  render() {
    const {
      tab,
      error,
      loading,
      submitTxt,
      updateTxt,
      sample_path,
      uploadState,
      updateState,
      submitState,
      tableVisible,
      isFontweight,
      plot_file_path,

      plotImg,
      columns,
      dataSource,

      inner,
      bw,
      style,
      scale,
      inner_color,
      gridsize,
      palette,
      saturation,

      title,
      title_font,
      title_fontsize,
      title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      // x_label_font,
      // x_label_size,
      // x_label_color,
      // x_label_rotation,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color
      // y_label_font,
      // y_label_size,
      // y_label_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="豆荚小提琴图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div className="pc-item1-img">
              <div
                id="pci-img-diagram"
                className="pci-img-diagram"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  textAlign: "center"
                }}
              >
                <Spin
                  tip="正在加载中..."
                  spinning={loading}
                  wrapperClassName="spin-loading-lollipop"
                >
                  <Zmage
                    src={plotImg}
                    style={{
                      width: "75%"
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin>
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              fileTab={this.fileTab}
              uploadState={uploadState}
              sample_path={sample_path}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
            />

            <TableSubmitComponent
              tab={tab}
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              submitState={submitState}
              onCancelBtn={false}
              tooltipStyle={{
                marginBottom: 10
              }}
              tableBoxStyle={{
                marginTop: 0
              }}
              tooltipTxt="下框仅展示部分上传数据"
            />
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              visible={tableVisible}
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
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectIconColumnStyle
                    colorsArr={dispersedGradual}
                    value={palette}
                    labelName="图表颜色"
                    selectChartChange={value =>
                      this.selectChange(value, "palette")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210
                    }}
                  />

                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="颜色饱和度"
                    sliderValue={Number(saturation)}
                    sliderChange={value =>
                      this.selectChange(value, "saturation", "slider")
                    }
                    inputValue={saturation.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "saturation");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "saturation", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                      marginTop: -6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                  <SelectComponent
                    labelName="图表风格"
                    value={style}
                    selectArr={styleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "style")}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    内部图形设置
                  </div>
                  <MultiCheckedIconOtherComponent
                    labelName="类型"
                    iconArr={innerArr}
                    checkedValue={inner}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 0
                    }}
                    iconStyle={{
                      fontSize: 40
                    }}
                    iconContainerStyle={{
                      // marginBottom: 15,
                      marginRight: 15
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 35,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "inner")
                    }
                  />
                  <CustomColorComponent
                    colorBg={inner_color}
                    labelName="颜色"
                    colorClass="chartSet-inner-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />

                  <SelectComponent
                    labelName="数据处理"
                    value={scale}
                    selectArr={scaleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    selectChange={value => this.selectChange(value, "scale")}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="核密度带宽"
                    sliderValue={Number(bw)}
                    sliderChange={value =>
                      this.selectChange(value, "bw", "slider")
                    }
                    inputValue={bw.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "bw");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "bw", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconType="symbol"
                    iconLeft="icon-p_sharp"
                    iconRight="icon-p_smooth"
                    // iconStyle={{
                    //   display: "none"
                    // }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 20,
                      marginTop: -6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 210
                    }}
                    inputWrapStyle={{
                      width: 210
                    }}
                  />
                  <InputAddonComponent
                    inputValue={gridsize}
                    labelName="统计点数"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "gridsize")}
                    onChange={e =>
                      this.selectChange(e.target.value, "gridsize")
                    }
                    placeholder="默认值为20，最小值为2"
                  />
                </Panel>

                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={title}
                    colorBg={title_color}
                    sizeValue={title_fontsize}
                    familyValue={title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "title_fontsize" : "title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyArr={familyStaticArr}
                    familyValue={x_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  {/* <ThemeSetRotateComponent
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyArr={familyStaticArr}
                    familyValue={x_label_font}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotation}
                    rotateArr={rotateArr}
                    colorClass="xAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "family"
                          ? "x_label_font"
                          : "x_label_rotation";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
                    }}
                  /> */}
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  {/* <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyArr={familyStaticArr}
                    familyValue={y_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="yAxisSet-text-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "y_label_size"
                          : type === "family"
                          ? "y_label_font"
                          : "y_label_rotation";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20
                    }}
                    rotateBox={{
                      paddingLeft: 10
                    }}
                  /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateFn}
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
