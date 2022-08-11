import React, { Component, Fragment } from "react";
import { Collapse, Icon, message, Spin, Select } from "antd";
import Zmage from "react-zmage";
import $ from "jquery";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";


import { IconFont } from "../common/IconFontComponent";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  VerticalMultiChecked,
  TooltipComponent,
  SwitchComponnet,
  CustomColorComponent,
  LineStyleComponent,
  NodeSizeInput,
  SelectComponent,
  CloudTitleComponent,
  TableSubmitComponent,
  PureFileUploadComponent,
  MultiCheckedSvgIconComponent
} from "../common/plotCommon/PlotComponent";

import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { chrCircosChartType } from "./../../utils/arraySet";
import {
  chrCircosType,
  barplotWidthDisplay,
  trackColorDisplay,
  chrMarginDisplay
} from "./../../utils/jsonSet";
import { history } from "../../App";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";

import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";

const { Panel } = Collapse;

const scatterSizeRe = /^([1-9]|10)?$/;
const barplotWidthRe = /^((0(\.[0-9]?)?)|1)?$/;

let timer = null;

const scatterLine = ["scatter", "line"];

const viewModel = [
  {
    name: "显示",
    value: "TRUE"
  },
  {
    name: "不显示",
    value: "FALSE"
  }
];

const barplotwidth = [
  {
    name: "宽度系数",
    value: "width"
  },
  {
    name: "自定义宽度",
    value: "custom"
  }
];

const colorWayModel = [
  {
    name: "环形",
    value: "1"
  },
  {
    name: "扇形",
    value: "0"
  }
];
const spaceModel = [
  {
    name: "轨道",
    value: "track_margin"
  },
  {
    name: "染色体",
    value: "chr_margin"
  }
];

const showText = {
  TRUE: true,
  FALSE: false
};

const showTextReverse = {
  true: "TRUE",
  false: "FALSE"
};

const colorIcon = {
  AAAS: "first_color",
  NPG: "seventh_color",
  NEJM: "third_color",
  JAMA: "fourth_color",
  report: "fifth_color",
  DEF: "sixth_color",
  Lancet: "second_color",
  BrBG: "eighth_color",
  PiYG: "ninth_color",
  RdBu: "tenth_color",
  bl2rd: "eleventh_color",
  gnbu: "twelfth_color",
  Gwr: "thirteenth_color",
  matlablike: "fourteenth_color",
  Bwr: "fifteenth_color"
};
const colorValue = {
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
  fifteenth_color: "Bwr"
};

const markersArr = [
  {
    name: <IconFont icon="icon-o" style={{ color: "#aaa" }} />,
    value: "scatter"
  },
  {
    name: <IconFont icon="icon-T" style={{ color: "#aaa" }} />,
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-S" style={{ color: "#aaa" }} />,
    value: "square"
  },
  {
    name: <IconFont icon="icon-Wireframe_square" style={{ color: "#aaa" }} />,
    value: "square1"
  },
  {
    name: <IconFont icon="icon-wireframe_circle" style={{ color: "#aaa" }} />,
    value: "scatter1"
  },
  {
    name: <IconFont icon="icon-plus" style={{ color: "#aaa" }} />,
    value: "cross"
  },
  {
    name: <IconFont icon="icon-Wireframe_triangle" style={{ color: "#aaa" }} />,
    value: "triangle1"
  },
  {
    name: (
      <IconFont icon="icon-multiplication_sign" style={{ color: "#aaa" }} />
    ),
    value: "cross1"
  },
  {
    name: <IconFont icon="icon-asterisk" style={{ color: "#aaa" }} />,
    value: "rice"
  }
];
const dirArr = [
  {
    name: "顺时针",
    value: "clockwise"
  },
  {
    name: "环绕",
    value: "inside"
  },
  {
    name: "水平",
    value: "downward"
  }
];
const imageArr = [
  { img: "straigh_line", value: "solid" },
  { img: "short_straight_line", value: "dashed" },
  { img: "point", value: "dotted" },
  { img: "dash_dot", value: "dotdash" },
  { img: "long_dash", value: "longdash" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
  let obj = {};
  obj.img = require(`../../image/${item.img}.png`)
  obj.value = item.value;
  lineShapeArr.push(obj);
});


const switchTitle = [
  "第一层",
  "第二层",
  "第三层",
  "第四层",
  "第五层",
  "第六层"
];

const blurValueObj = {
  point_size: 5,
  barplot_width: 0.5
};
export default class ChrCircos extends Component {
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
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",

    columns: [],
    dataSource: [],
    plotImg: "",
    downloadUrl: {},
    submitStatus: true,

    show_axis: "TRUE", //刻度线
    show_text: "TRUE", //标签
    chr_color: "#000000", //标签颜色
    chr_facing: "clockwise", //标签朝向

    track: 4,
    track_margin: "10", //轨道间距
    chr_margin: "5", //染色体间距
    track_margin: "10", //轨道间距
    track_color: "#91abff", //轨道背景色 环形
    // track_color_sector: "seventh_color",//轨道背景色 扇形

    shading_model: "1",
    space_model: "track_margin",
    barplot_width_type: "width",
    switchStatusList: [true, true, true, true, false, false],
    plotData: [
      { ...JSON.parse(JSON.stringify(chrCircosType.heatmap)) },
      { ...chrCircosType.scatter },
      { ...chrCircosType.line },
      { ...chrCircosType.barplot },
      { ...chrCircosType.scatter },
      { ...chrCircosType.barplot }
    ],
    activeKey: [], //控制图表调整分组的开关
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("ChrCircos")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("ChrCircos"))
      });
    } else {
      this.sampleFn("default");
    }

    // this.collapseChange(["1", "2"]);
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
    sessionStorage.removeItem("ChrCircos");
  }

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    this.setState({
      activeKey: key
    })
    let { plotData } = this.state;
    if (key.includes("1")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-map-chr-color", "1", "chr_color");
      });
    }
    if (key.includes("2")) {
      this.setState({}, () => {
        plotData.forEach((item, index) => {
          this.bindColpickMethods(
            `#chartSet-heatmap-border-color${index}`,
            "2",
            "heatmap_border",
            index,
            "heatmap"
          );
          this.bindColpickMethods(
            `#chartSet-scatter-color${index}`,
            "2",
            "color_name",
            index,
            "scatter"
          );
          this.bindColpickMethods(
            `#chartSet-line-color${index}`,
            "2",
            "color_name",
            index,
            "line"
          );
        });
      });
    }
    if (key.includes("3")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-track-color", "3", "track_color");
      });
    }
  };

  bindColpickMethods = (type, obj_name, name, index, chartType) => {
    let obj = this.state;
    let color = chartType ? obj.plotData[index][name] : obj[name];
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: color,
      onBeforeShow: () => {
        $(type).colpickSetColor(color, true);
      },
      onSubmit: (hsb, hex, rgb, el) => {
        let stateObj = {};
        if (chartType) {
          stateObj.plotData = JSON.parse(JSON.stringify(this.state.plotData));
          stateObj.plotData[index][name] = "#" + hex;
        } else {
          stateObj[name] = "#" + hex;
        }
        this.setState(stateObj);
        $(el).colpickHide();
      }
    });
  };

  // 示例接口
  sampleFn = type => {
    handleFetchGet(cloudApi.CircosPlot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            this.plotDataFn(data.data_colnames);
            obj = {
              downloadUrl: {
                ...data.sample_data
              },
              dataValue: data.data_colnames,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              plotImg:
                data.sample_data.png.preview + "?random=" + new Date().getTime()
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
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
          this.plotDataFn(data.show_data[0].slice(3));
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
        this.plotDataFn(data.show_data[0].slice(3));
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
    handleFetchGet(`${cloudApi.CircosPlot}/${id}`)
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
              dataValue: data.data_colnames,
              plot_file_path: data.data_file.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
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
      // loading: true,
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(cloudApi.CircosPlot, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);

          obj = {
            // tab: 1,
            updateState: 0,
            submitState: 0,
            // downloadUrl: {
            //   ...data.plot_data
            // },
            // project_id: data.project_id,  
            // plotImg:
            //   data.plot_data.png.preview + "?random=" + new Date().getTime()
            // submitStatus:
            //   plot_data.length && plot_data[0].length !== 2 ? true : false
          };
          // message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
            submitTxt: "提交绘图",
            // submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false,
          submitTxt: "提交绘图"
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id, loading } = this.state;
    if (!project_id || loading) return;
    let params = this.saveArg();
    this.setState({
      // loading: true,
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.CircosPlot, {
      project_id: project_id,
      plot_param: params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            // downloadUrl: {
            //   ...data.plot_data
            // },
            // plotImg:
            //   data.plot_data.png.preview + "?random=" + new Date().getTime()
          });
          // message.success("更新成功！");
          cloudPlotMsgSuccess(data.project_id);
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
              sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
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

  plotDataFn = data => {
    let { plotData } = this.state;
    plotData.forEach((item, index) => {
      plotData[index].value = index ? data[0] : [...data];
    });
    this.setState({
      plotData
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
  onChange = e => {
    console.log("radio checked", e.target.value);
    this.setState({
      value: e.target.value
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    console.log(value);
    console.log(name);
    let obj = {};
    if (name === "shading_model") {
      obj[name] = value;
      obj.track_color = value === "1" ? "#4CBAD4" : "NPG";
    } else if (name === "show_text") {
      obj[name] = showTextReverse[value];
    } else if (name === "track_color") {
      obj[name] = colorValue[value];
    } else {
      obj[name] = value;
    }
    // obj[name] = name === 'show_text' ? showTextReverse[value] : name === 'track_color' ? colorValue[value] : value;
    this.setState(obj);
  };

  multiSelectChange = (value, index, data, key, type) => {
    let { dataValue } = this.state;
    console.log(value, index, data, key);
    let obj = {};
    obj[data] = [...this.state[data]];

    if (key === 'point_size') {
      if (!scatterSizeRe.test(value)) return;
    } else if (this.state.barplot_width_type === 'width' && key === 'barplot_width') {
      if (!barplotWidthRe.test(value)) return;
    }

    // 图层设置开关
    if (data === "switchStatusList") {
      obj[data][index] = value;
      if (value) {
        // 开关打开组件重新渲染时重新调取颜色方法
        this.collapseChange(["2"]);
      }
    } else if (type === "chartType") {
      // 图表类型
      let chartObj = JSON.parse(JSON.stringify(chrCircosType[value]));
      chartObj.value = value === "heatmap" ? [...dataValue] : dataValue[0];
      obj[data][index] = chartObj;
    } else {
      if (key === "color_name") {
        // 热图颜色
        obj[data][index][key] = colorValue[value];
      } else if (key === "barplot_width_type") {
        // 宽度系数
        obj[key] = value;
        obj[data][index].barplot_width = value === "width" ? 0.5 : dataValue[0];
      } else {
        // 其他选项
        obj[data][index][key] = value;
      }
    }
    console.log(obj);
    this.setState(obj, () => {
      if (type === "chartType") {
        // 组件重新渲染时调取颜色范方法
        this.collapseChange(["2"]);
      }
    });
  };

  multiSelectBlurChange = (value, index, data, key, type) => {
    console.log(value, index, data, key);
    let obj = {};
    obj[data] = [...this.state[data]];
    if (key === 'point_size' && !(value && scatterSizeRe.test(value))) {
      obj[data][index][key] = blurValueObj[key]
    } else if (key === 'barplot_width' && !(value && barplotWidthRe.test(value))) {
      obj[data][index][key] = blurValueObj[key]
    }

    this.setState(obj)
  };

  inputChange = (value, name) => {
    console.log(value, name)
    if (name === "point_size") {
      if (!scatterSizeRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  inputBlur = (value, type) => {
    // if (type === "x_bins" && value < 2) {
    //   this.setState({
    //     [type]: blurObj[type]
    //   });
    // } else
    if (!this.state[type]) {
      this.setState({
        [type]: blurObj[type]
      });
    }
  };
  stateChange = () => {
    this.sampleFn("default");
    this.setState({
      updateState: 0,
      activeKey: []
    })
  }

  projectCallBack = (value, type) => {
    if (type == "change") {
      this.setState({
        project_id: value
      });
      if (value == "") {
        this.stateChange()
      } else {
        this.resultPreview(value);
      }
    } else {
      if (value) {
        this.setState({
          project_id: ""
        });
        this.stateChange()

      }
    }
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
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      downloadUrl,
      submitStatus,
      dataValue,

      ...other
    } = this.state;

    let plot_data = [];
    this.state.switchStatusList.forEach((checked, index) => {
      if (checked) {
        plot_data.push(this.state.plotData[index]);
      }
    });
    let obj = {};
    if (this.state.show_text === "FALSE") {
      obj = {
        chr_facing: "clockwise",
        chr_color: "#000000"
      };
    }

    return {
      ...other,
      ...obj,
      plot_data,
      track: plot_data.length
    };
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      uploadState,
      sample_path,
      isFontweight,
      plot_file_path,
      plotImg,
      submitStatus,
      updateTxt,

      plotData,
      switchStatusList,
      barplot_width_type,
      space_model,
      shading_model,
      dataValue,

      show_axis,
      show_text,
      chr_facing,
      chr_color,
      chr_margin,
      track_color,
      track_margin,

      error,
      submitState,
      columns,
      submitTxt,
      dataSource,
      project_id,
      activeKey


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
              title="染色体Circos图"
              helpTitle="查看帮助"
              resultBool={true}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack
              }}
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
                      width: "65%"
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin>
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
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
            {/* 表格数据 */}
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
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                defaultActiveKey={["chartSet"]}
                className="chart-adjust-collapse-style chr-circos-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
              >
                <Panel
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <Collapse
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={key => this.collapseChange(key)}
                    bordered={false}
                    activeKey={activeKey}
                  >
                    <Panel
                      forceRender={true}
                      className="collapse2"
                      header={
                        <TooltipComponent content="外圈设置" status={updateState} />
                      }
                      key="1"
                      disabled={storageFn("token") && updateState ? false : true}
                    >
                      <RadioWordwrap
                        value={show_axis}
                        labelName="刻度线"
                        radioArr={viewModel}
                        radioStyle={{
                          // display: group_status ? "flex" : "none",
                          paddingLeft: 25,
                          marginBottom: 25
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "show_axis")
                        }
                      />
                      {/* 标签设置 */}
                      <SwitchComponnet
                        checked={showText[show_text]}
                        labelName="标签设置"
                        switchChange={checked =>
                          this.selectChange(checked, "show_text")
                        }
                        switchBoxStyle={{
                          marginTop: 24,
                          marginBottom: 20
                        }}
                        labelNameStyle={{
                          fontWeight: 600,
                          marginRight: 0
                        }}
                      />
                      <div className={`${showText[show_text] ? "" : " hide"}`}>
                        {/* 图表颜色 */}
                        <CustomColorComponent
                          colorBg={chr_color}
                          labelName="颜色"
                          colorClass="chartSet-map-chr-color"
                          customColorStyle={{
                            marginTop: 25,
                            paddingLeft: 25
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
                        <RadioWordwrap
                          value={chr_facing}
                          labelName="方向"
                          radioArr={dirArr}
                          radioStyle={{
                            paddingLeft: 25,
                            marginTop: 25,
                            marginBottom: 25
                          }}
                          labelNameStyle={{
                            display: "block",
                            width: 86,
                            marginRight: 0
                          }}
                          radioChange={value =>
                            this.selectChange(value, "chr_facing")
                          }
                        />
                      </div>
                    </Panel>
                    <Panel
                      forceRender={true}
                      className="collapse2"
                      header={
                        <TooltipComponent content="图层设置" status={updateState} />
                      }
                      key="2"
                      disabled={storageFn("token") && updateState ? false : true}
                    >
                      {plotData.map((item, index) => (
                        <Fragment key={index}>
                          <SwitchComponnet
                            checked={switchStatusList[index]}
                            labelName={switchTitle[index]}
                            switchChange={checked =>
                              this.multiSelectChange(
                                checked,
                                index,
                                "switchStatusList"
                              )
                            }
                            switchBoxStyle={{
                              paddingTop: 15,
                              paddingBottom: 15,
                              borderTop: "1px solid #d9d9d9"
                            }}
                            labelNameStyle={{
                              fontWeight: 600,
                              marginRight: 0
                            }}
                          />
                          <MultiCheckedSvgIconComponent
                            iconType="image"
                            iconName="plotData"
                            labelName="图表类型"
                            iconValue={item.type}
                            multiChange={(value, name) =>
                              this.multiSelectChange(
                                value,
                                index,
                                name,
                                item.type,
                                "chartType"
                              )
                            }
                            iconContainerStyle={{
                              marginRight: 14
                            }}
                            iconArr={chrCircosChartType}
                            multiCheckedIconStyle={{
                              display: switchStatusList[index]
                                ? "flex"
                                : "none",
                              marginTop: 25,
                              paddingLeft: 25
                            }}
                          />

                          {/* 第一层 */}
                          {switchStatusList[index] &&
                            item.type === "heatmap" ? (
                            <Fragment>
                              <VerticalMultiChecked
                                labelName="数据"
                                checkboxList={item.value}
                                plainOptions={dataValue}
                                checkboxChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "value"
                                  )
                                }
                              />
                              <SelectIconColumnStyle
                                value={colorIcon[item.color_name]}
                                labelName="热图颜色"
                                colorBool={true}
                                selectChartChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "color_name"
                                  )
                                }
                                selectBoxStyle={{
                                  marginTop: 25,
                                  paddingLeft: 25
                                }}
                                selectStyle={{
                                  width: 190
                                }}
                                labelNameStyle={{
                                  marginRight: 30
                                }}
                              />
                              <CustomColorComponent
                                labelName="边框颜色"
                                colorBg={item.heatmap_border}
                                colorClass={`chartSet-heatmap-border-color${index}`}
                                customColorStyle={{
                                  marginTop: 25,
                                  paddingLeft: 25,
                                  marginBottom: 25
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
                            </Fragment>
                          ) : null}

                          {/* 第二、三、四层公共部分 */}
                          {switchStatusList[index] &&
                            item.type !== "heatmap" ? (
                            <SelectComponent
                              labelName="数据"
                              value={item.value}
                              selectArr={dataValue}
                              selectBox={{
                                paddingLeft: 25,
                                marginTop: 25
                              }}
                              selectStyle={{
                                width: 230,
                                height: 32
                              }}
                              labelNameStyle={{
                                display: "block",
                                width: 86,
                                marginRight: 0
                              }}
                              selectChange={value =>
                                this.multiSelectChange(
                                  value,
                                  index,
                                  "plotData",
                                  "value"
                                )
                              }
                            />
                          ) : (
                            ""
                          )}

                          {/* 第二、三层公共部分 */}
                          {switchStatusList[index] &&
                            scatterLine.indexOf(item.type) !== -1 ? (
                            <CustomColorComponent
                              labelName="颜色"
                              colorBg={item.color_name}
                              colorClass={`chartSet-${item.type}-color${index}`}
                              customColorStyle={{
                                marginTop: 25,
                                paddingLeft: 25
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
                          ) : (
                            ""
                          )}

                          {/* 第二层 */}
                          {switchStatusList[index] &&
                            item.type === "scatter" ? (
                            <Fragment>
                              <SelectComponent
                                labelName="形状"
                                value={item.point_shape}
                                selectArr={markersArr}
                                labelNameStyle={{
                                  display: "inline-block",
                                  width: 86,
                                  marginRight: 0
                                }}
                                selectStyle={{
                                  width: 210
                                }}
                                selectBox={{
                                  marginTop: 25,
                                  paddingLeft: 25
                                }}
                                selectChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "point_shape"
                                  )
                                }
                              />
                              <InputAddonComponent
                                labelName="大小"
                                value={item.point_size}
                                inputAddonStyle={{
                                  paddingLeft: 25,
                                  marginTop: 25,
                                  marginBottom: 25
                                }}
                                inputStyle={{
                                  width: 210,
                                  marginLeft: 0
                                }}
                                labelNameStyle={{
                                  display: "block",
                                  width: 86
                                }}
                                placeholder="取值范围[1-10]，默认值5"
                                onChange={e =>
                                  this.multiSelectChange(
                                    e.target.value,
                                    index,
                                    "plotData",
                                    "point_size"
                                  )
                                }
                                onBlur={e => this.multiSelectBlurChange(
                                  e.target.value,
                                  index,
                                  "plotData",
                                  "point_size"
                                )}
                              />
                            </Fragment>
                          ) : (
                            ""
                          )}

                          {/* 第三层 */}
                          {switchStatusList[index] && item.type === "line" ? (
                            <Fragment>
                              <LineStyleComponent
                                lineShapeArr={lineShapeArr}
                                value={item.line_dash}
                                selectChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "line_dash"
                                  )
                                }
                                labelNameStyle={{
                                  marginRight: 30
                                }}
                                selectStyle={{
                                  width: 210
                                }}
                                selectImgStyle={{ width: 180 }}
                              />
                              <NodeSizeInput
                                endMax={10}
                                step={1}
                                sliderMax={10}
                                labelName="线条粗细"
                                sliderValue={Number(item.line_width)}
                                sliderChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "line_width",
                                    "slider"
                                  )
                                }
                                inputValue={item.line_width.toString()}
                                radioStyle={{
                                  display: "none",
                                }}
                                iconStyle={{
                                  display: "none"
                                }}
                                nodeSizeStyle={{
                                  marginTop: 30,
                                  paddingLeft: 25
                                }}
                                nodeSizeWrap={{
                                  marginTop: -7,
                                  marginLeft: -10
                                }}
                                labelNameStyle={{
                                  marginRight: 0
                                }}
                                inputStyle={{
                                  width: 62,
                                  marginBottom: 25
                                }}
                                sliderStyle={{
                                  width: 225
                                }}
                                inputWrapStyle={{
                                  width: 225
                                }}
                              />
                            </Fragment>
                          ) : (
                            ""
                          )}

                          {/* 第四层 */}
                          {switchStatusList[index] &&
                            item.type === "barplot" ? (
                            <Fragment>
                              <SelectIconColumnStyle
                                value={colorIcon[item.color_name]}
                                labelName="柱形颜色"
                                colorBool={true}
                                selectChartChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "color_name"
                                  )
                                }
                                selectBoxStyle={{
                                  marginTop: 25,
                                  paddingLeft: 25
                                }}
                                selectStyle={{
                                  width: 190
                                }}
                                labelNameStyle={{
                                  marginRight: 30
                                }}
                              />
                              <RadioWordwrap
                                value={barplot_width_type}
                                labelName="宽度"
                                radioArr={barplotwidth}
                                radioStyle={{
                                  // display: group_status ? "flex" : "none",
                                  paddingLeft: 25,
                                  marginBottom: 25,
                                  paddingTop: 25,
                                }}
                                labelNameStyle={{
                                  display: "block",
                                  width: 86,
                                  marginRight: 0
                                }}
                                radioChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "barplot_width_type"
                                  )
                                }
                              />
                              <InputAddonComponent
                                labelName=""
                                value={item.barplot_width}
                                inputAddonStyle={{
                                  display:
                                    barplotWidthDisplay[barplot_width_type][0],
                                  paddingLeft: 25,
                                  marginTop: 25,
                                  marginBottom: 25
                                }}
                                inputStyle={{
                                  width: 210,
                                  marginLeft: 0
                                }}
                                labelNameStyle={{
                                  display: "block",
                                  width: 86
                                }}
                                placeholder="取值范围[0-1]，默认值0.5"
                                onChange={e =>
                                  this.multiSelectChange(
                                    e.target.value,
                                    index,
                                    "plotData",
                                    "barplot_width"
                                  )
                                }
                                onBlur={e => this.multiSelectBlurChange(
                                  e.target.value,
                                  index,
                                  "plotData",
                                  "barplot_width")}
                              />

                              <SelectComponent
                                labelName=""
                                selectArr={dataValue}
                                value={item.barplot_width}
                                selectBox={{
                                  display:
                                    barplotWidthDisplay[barplot_width_type][1],
                                  paddingLeft: 25,
                                  marginTop: 25,
                                  marginBottom: 25
                                }}
                                selectStyle={{
                                  width: 230,
                                  height: 32
                                }}
                                labelNameStyle={{
                                  display: "block",
                                  width: 86,
                                  marginRight: 0
                                }}
                                selectChange={value =>
                                  this.multiSelectChange(
                                    value,
                                    index,
                                    "plotData",
                                    "barplot_width"
                                  )
                                }
                              />
                            </Fragment>
                          ) : (
                            ""
                          )}
                        </Fragment>
                      ))}
                    </Panel>
                    <Panel className="collapse2" key="3"
                      header={
                        <TooltipComponent content="背景设置" status={updateState} />
                      }
                      disabled={storageFn("token") && updateState ? false : true}
                    >
                      <RadioWordwrap
                        value={shading_model}
                        labelName="着色方式"
                        radioArr={colorWayModel}
                        radioStyle={{
                          paddingLeft: 25,
                          marginBottom: 25
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "shading_model")
                        }
                      />
                      <CustomColorComponent
                        colorBg={track_color}
                        labelName=" "
                        colorClass="chartSet-track-color"
                        customColorStyle={{
                          display: trackColorDisplay[shading_model][0],
                          marginTop: 25,
                          paddingLeft: 25,
                          marginBottom: 25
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
                      <SelectIconColumnStyle
                        value={colorIcon[track_color]}
                        labelName=" "
                        colorBool={true}
                        selectChartChange={value =>
                          this.selectChange(value, "track_color")
                        }
                        selectBoxStyle={{
                          display: trackColorDisplay[shading_model][1],
                          marginTop: 25,
                          marginBottom: 25,
                          paddingLeft: 84
                        }}
                        selectStyle={{
                          width: 190
                        }}
                        labelNameStyle={{
                          marginRight: 30
                        }}
                      />
                    </Panel>
                    <Panel
                      className="collapse2"
                      header={
                        <TooltipComponent content="间距设置" status={updateState} />
                      }
                      style={{ border: "none" }}
                      key="4"
                      disabled={storageFn("token") && updateState ? false : true}
                    >
                      <RadioWordwrap
                        value={space_model}
                        labelName="间距"
                        radioArr={spaceModel}
                        radioStyle={{
                          // display: group_status ? "flex" : "none",
                          paddingLeft: 25,
                          marginBottom: 25
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0
                        }}
                        radioChange={value =>
                          this.selectChange(value, "space_model")
                        }
                      />
                      {/* 轨道间距 */}
                      <NodeSizeInput
                        endMax={20}
                        step={1}
                        sliderMax={20}
                        labelName="   "
                        inputDisabled={true}
                        sliderValue={Number(track_margin)}
                        sliderChange={value =>
                          this.selectChange(value, "track_margin", "slider")
                        }
                        inputValue={track_margin.toString()}
                        radioStyle={{
                          display: "none"
                        }}
                        iconStyle={{
                          display: "none"
                        }}
                        nodeSizeStyle={{
                          display: chrMarginDisplay[space_model][0],
                          marginTop: 30,
                          paddingLeft: 25,
                          marginBottom: 25
                        }}
                        nodeSizeWrap={{
                          marginTop: -7,
                          marginLeft: -10
                        }}
                        labelNameStyle={{
                          marginRight: 0
                        }}
                        inputStyle={{ width: 62 }}
                        sliderStyle={{
                          width: 225
                        }}
                        inputWrapStyle={{
                          width: 225
                        }}
                      />
                      {/* 染色体间距 */}
                      <NodeSizeInput
                        startMin={5}
                        endMax={50}
                        step={1}
                        sliderMin={5}
                        sliderMax={50}
                        labelName="   "
                        inputDisabled={true}
                        sliderValue={Number(chr_margin)}
                        sliderChange={value =>
                          this.selectChange(value, "chr_margin", "slider")
                        }
                        inputValue={chr_margin.toString()}
                        radioStyle={{
                          display: "none"
                        }}
                        iconStyle={{
                          display: "none"
                        }}
                        nodeSizeStyle={{
                          display: chrMarginDisplay[space_model][1],
                          marginTop: 30,
                          marginBottom: 25,
                          paddingLeft: 25
                        }}
                        nodeSizeWrap={{
                          marginTop: -7,
                          marginLeft: -10
                        }}
                        labelNameStyle={{
                          marginRight: 0
                        }}
                        inputStyle={{ width: 62 }}
                        sliderStyle={{
                          width: 225
                        }}
                        inputWrapStyle={{
                          width: 225
                        }}
                      />
                    </Panel>
                  </Collapse>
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
