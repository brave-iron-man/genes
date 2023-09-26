import React, { Component, memo } from "react";
import { Collapse, Icon, message, Spin, Input, Upload, Button } from "antd";
import $ from "jquery";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  InputAddComponent,
  discreteColorsCollection,
  ChartColorsComponent,
  FontSizeComponent,
  NodeSizeInput,
  SelectComponent,
  SingleCheckbox
} from "../common/plotCommon/PlotComponent";
import {
  InputAddonComponent,
  RadioWordwrap
} from "../common/analysisCommon/FormComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import {
  discreteColors_first,
  discreateColorIconSpecies,
  discreateColorSpecies
} from "../../utils/colorsSet";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import { setSessionStorage } from "@util/commonMethod";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import { font_list } from "../../utils/commonData";
import cloudApi from "../../fetch/newCloudPlot";
import Bubblecatter from "@/libs/custom/BubbleScatter";
import { history } from "../../App";
import "../../style/manhattanPlot.less";

const { Panel } = Collapse;

let timerInput = null;
const groupCountRe = /^(\d*)$/;
const widthRe = /^((0|[1-9]+[0-9]*)(\.[0-9]*)?)?$/;

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];
const chartColors = {
  ...discreteColorsCollection,
  ...discreateColorSpecies
};

// 失焦默认值
const blurDefault = {
  width: 100,
  height: 100
};
const collapseChangeArr = [
  {
    type: "themeParam",
    id: "#themeParam-main-title-color",
    classColor: "main_title_color"
  },
  {
    type: "xaxisParam",
    id: "#xaxisParam-x-title-color",
    classColor: "x_title_color"
  },
  {
    type: "xaxisParam",
    id: "#xaxisParam-xset-color",
    classColor: "x_text_color"
  },
  {
    type: "yaxisParam",
    id: "#yaxisParam-y-title-color",
    classColor: "y_title_color"
  },
  {
    type: "yaxisParam",
    id: "#yaxisParam-xset-color",
    classColor: "y_text_color"
  },
  {
    type: "legendSet",
    id: "#legend_title_color-color",
    classColor: "legend_title_color"
  },
  {
    type: "legendSet",
    id: "#legend_text_color-color",
    classColor: "legend_text_color"
  },
  {
    type: "legendSet",
    id: "#legend_title_color2-color",
    classColor: "legend_title_color2"
  },
  {
    type: "legendSet",
    id: "#legend_text_color2-color",
    classColor: "legend_text_color2"
  }
];

const classArr = ["phylum", "class", "order", "family", "genus", "species"];
let YArr = ["class", "order", "family", "genus", "species", "otu"];

const othersArr = [
  { name: "是", value: true },
  { name: "否", value: false }
];

const calculationArr = [
  { name: "无", value: "none" },
  { name: "组内均值", value: "sample" },
  { name: "总平均值", value: "group" }
];

export default class InterAbundBubble extends Component {
  state = {
    plots: [],
    tab: 0,
    columns: [],
    dataSource: [],
    columns2: [],
    dataSource2: [],

    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path2: "",
    activeKey: [],

    YclassArr: ["class", "order", "family", "genus", "species", "otu"],
    taxonomy_clade: "phylum",
    taxonomy: "family",
    abund_top: 10,
    show_others: false,
    calculation: "sample",

    chartParam: {
      width: 100,
      height: 100,
      color_name: "NPG",
      isDisperse: false,
      grid_enabled: false,
      border_enabled: false,
      maxRadius: 10,
      minRadius: 1,
      topPadding: 0.2,
      leftPadding: 0.2
    },

    themeParam: {
      main_title: "",
      main_title_color: "#333333",
      main_title_size: "12",
      main_title_font: "Arial"
    },

    xaxisParam: {
      x_title: "",
      x_title_font: "Arial",
      x_title_size: "12",
      x_text_size: "12",
      x_text_font: "Arial",
      x_text_rotate: 0,
      x_title_color: "#333333",
      x_text_color: "#000000"
    },

    yaxisParam: {
      y_title: "",
      y_title_font: "Arial",
      y_title_size: "12",
      y_text_size: "12",
      y_text_font: "Arial",
      y_title_color: "#333333",
      y_text_color: "#000000",
      y_text_rotate: 0,
      y_text_style: "normal"
    },

    legendSet: {
      legend_title: "Taxonomic clade",
      legend_title_font: "Arial",
      legend_title_size: 14,
      legend_title_color: "#000000",
      legend_text_size: 12,
      legend_text_font: "Arial",
      legend_text_color: "#000000",
      legend_text_style: "normal",

      legend_title2: "Relatlve abundance",
      legend_title_color2: "#000",
      legend_title_size2: 14,
      legend_title_font2: "Arial",
      legend_text_color2: "#000",
      legend_text_font2: "Arial",
      legend_text_size2: 12,
      legend_size2: 7
    }
  };

  componentDidMount() {
    const { state } = this.props.location;

    let storageState = sessionStorage.getItem("InterAbundBubble");

    if (state && state.project_id) {
      this.resultPreview(state.project_id);
    } else if (storageState) {
      this.setState(
        {
          ...JSON.parse(storageState)
        },
        () => {
          this.draw();
          this.collapseChange(this.state.activeKey);
        }
      );
    } else {
      this.sampleFn();
    }
    $(window).bind("resize", this.resizeFn);
  }

  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("InterAbundBubble");
  }

  // 示例接口
  sampleFn = () => {
    handleFetchGet(cloudApi.InterAbundBubble)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          const tableObj = columnsData(data.data_file);
          const tableObj2 = columnsData(data.group_file);
          obj = {
            tab: 0,
            plots: data.plot_data.plots,
            columns: tableObj.columns,
            dataSource: tableObj.data,
            columns2: tableObj2.columns,
            dataSource2: tableObj2.data,
            ...this.speciesFactor(data.plot_data.plots),
            plot_file_path: data.data_file.data_path,
            plot_file_path2: data.group_file.data_path
          };

          obj.submitState = 0;
          this.setState(obj, () => {
            if (data.code === 2000) {
              this.draw();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const {
      loading,
      plot_file_path,
      plot_file_path2,
      taxonomy_clade,
      taxonomy,
      abund_top,
      show_others,
      calculation
    } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!plot_file_path2) {
      message.warning("请上传分组文件！");
      return;
    }

    if (abund_top < 1 || abund_top > 200) {
      message.warning("丰度topN物种取值范围是[1,200]！");
      return;
    }

    let params = this.saveArg();
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InterAbundBubble, {
      data_file: plot_file_path,
      group_file: plot_file_path2,
      plot_param: {
        taxonomy_clade,
        taxonomy,
        abund_top: Number(abund_top),
        show_others,
        calculation,
        params
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          let obj = {};
          obj = {
            updateState: 2,
            submitState: 1
          };
          this.setState(obj);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false
          },
          () => {
            if (data.code === 2000) {
              this.draw();
              this.storageSetItem();
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  // 更新
  updateFn = () => {
    const {
      project_id,
      taxonomy_clade,
      taxonomy,
      abund_top,
      show_others,
      calculation
    } = this.state;
    if (!project_id) return;
    let params = this.saveArg();
    handleFetchPut(cloudApi.InterAbundBubble, {
      project_id: project_id,
      plot_param: {
        taxonomy_clade,
        taxonomy,
        abund_top: Number(abund_top),
        show_others,
        calculation,
        params
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.storageSetItem();
          history.replace(location.pathname);
          this.storageSetItem();
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.InterAbundBubble}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const {
            params,
            abund_top,
            calculation,
            show_others,
            taxonomy,
            taxonomy_clade
          } = data.param_data;
          const tableObj = columnsData(data.data_file);
          const tableObj2 = columnsData(data.group_file);

          this.setState(
            {
              ...params,

              abund_top,
              calculation,
              show_others,
              taxonomy,
              taxonomy_clade,

              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              columns2: tableObj2.columns,
              dataSource2: tableObj2.data,
              plots: data.plot_data.plots,
              plot_file_path: data.data_file.data_path,
              plot_file_path2: data.group_file.data_path
            },
            () => {
              this.storageSetItem();
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取失败！");
      });
  };

  speciesFactor = (data) => {
    let { chartParam } = this.state;

    let colors = chartColors[chartParam.color_name];
    chartParam.category_color = [];
    data.forEach((item, index) => {
      chartParam.category_color.push({
        name: item.group,
        selected: !index,
        color: colors[index % colors.length]
      });
    });

    return {
      chartParam
    };
  };

  draw = () => {
    let {
      plots,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendSet,
      taxonomy,
      taxonomy_clade
    } = this.state;
    let colors = [];
    chartParam.category_color.forEach((item) => {
      colors.push(item.color);
    });
    Bubblecatter({
      container: "#bubble-scatter",
      data: plots,
      colors,
      ...chartParam,
      ...themeParam,
      ...xaxisParam,
      ...yaxisParam,
      ...legendSet,
      taxonomy,
      taxonomy_clade
    });
  };

  resizeChange = (event) => {
    let isSaveArg = event ? false : !!this.state.project_id;
    if (event) {
      clearTimeout(timerInput);
      timerInput = setTimeout(() => {
        this.draw(isSaveArg);
        clearTimeout(timerInput);
      }, 500);
    } else {
      this.draw(isSaveArg);
    }
  };

  // 项目id回调
  projectCallBack = (value, type) => {
    history.replace(location.pathname);
    if (type == "change") {
      this.setState({
        project_id: value
      });
      if (value == "") {
        this.stateChange();
      } else {
        this.resultPreview(value);
      }
    } else {
      if (value) {
        this.setState({
          project_id: ""
        });
        this.stateChange();
      }
    }
  };
  stateChange = () => {
    this.setState({
      updateState: 0,
      activeKey: []
    });
    this.sampleFn("default");
  };

  // 下载
  downloadButton = (value) => {
    const svg = document.querySelector("#bubble-scatter svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "InterAbundBubble",
      type: value,
      size: [svg.clientWidth, svg.clientHeight]
    }).then((res) => {
      window.location.href = res.data.file_url;
    });
  };

  // 右侧图表数据、图表调整
  tabChange = (tab) => {
    this.setState({
      tab
    });
  };

  // 上传文件回调
  callBackFile = (obj, type, index, originData) => {
    let number = index >= 1 ? index : "";
    if (type == obj) {
      this.sampleFn("default");
    } else {
      let states = {};

      if (index == 0) {
        states = {
          dataSource: obj.data,
          columns: obj.columns
        };
      }
      if (index == 1) {
        states = {
          dataSource2: obj.data,
          columns2: obj.columns
        };
      }

      this.setState({
        ...states,
        submitState: 0,
        [`plot_file_path${number}`]: obj.file_save_path
      });
    }
  };

  // 图表数据事件
  dataChange = (value, key) => {
    let { YclassArr } = this.state;

    if (key == "taxonomy_clade") {
      if (value == "phylum") {
        YclassArr = ["class", "order", "family", "genus", "species", "otu"];
      } else if (value == "class") {
        YclassArr = ["order", "family", "genus", "species", "otu"];
      } else if (value == "order") {
        YclassArr = ["family", "genus", "species", "otu"];
      } else if (value == "family") {
        YclassArr = ["genus", "species", "otu"];
      } else if (value == "genus") {
        YclassArr = ["species", "otu"];
      } else if (value == "species") {
        YclassArr = ["otu"];
      }
    }

    this.setState({
      YclassArr,
      [key]: value,
      submitState: 0
    });
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key
    });

    collapseChangeArr.forEach((item) => {
      if (key.includes(item.type)) {
        this.setState({}, () => {
          this.bindColpickMethods(item.id, item.type, item.classColor);
        });
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        obj[obj_name][name] = "#" + hex;
        this.setState(
          {
            ...obj
          },
          () => {
            this.draw();
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  storageSetItem = () => {
    sessionStorage.setItem("InterAbundBubble", JSON.stringify(this.state));
  };

  // 选择类
  selectChange = (value, name, key) => {
    let state = this.state;
    let obj = {};
    if (name === "color_name") {
      let colors = chartColors[value];
      state.chartParam.category_color.forEach((item, index) => {
        item.color = colors[index % colors.length];
      });
    }
    state[key][name] = value;

    this.setState(
      {
        ...obj,
        ...state
      },
      () => {
        this.draw();
        this.updateFn();
      }
    );
  };

  // 输入框
  inputChange = (value, name, key) => {
    let state = this.state;
    state[key][name] = value;

    this.setState({
      ...state,
      update: true
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.draw();
        this.updateFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  subInputChange = (value, name) => {
    let state = this.state;
    state[name] = value;

    this.setState({
      ...state,
      update: true,
      submitState: 0
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);

      this.setState({
        update: false
      });
    }, 1000);
  };

  sliderChange = (value, name, key) => {
    let state = this.state;
    state[key][name] = value;

    this.setState(state);

    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);

      this.setState(
        {
          update: false
        },
        () => {
          this.draw();
          this.updateFn();
        }
      );
    }, 800);
  };

  // 窗口变化
  resizeFn = () => {
    this.setState({
      update: true
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.draw();
        this.updateFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 图表颜色弹框事件
  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  // 图表颜色回调事件
  colorsCallback = (type, category_color, color_name) => {
    let { chartParam } = this.state;
    chartParam.color_name = color_name;
    chartParam.category_color = category_color;
    this.setState(
      {
        chartParam,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.resizeChange();
        }
      }
    );
  };

  dataFn = (color_name, chartParam) => {
    let arr = [];
    let plot_colors = [];
    let { linearArr } = this.state;
    let colors = discreateColorSpecies[color_name];
    chartParam.forEach((item, i) => {
      plot_colors.push(colors[i % colors.length]);
      arr.push({
        name: item.sample,
        color: colors[i % colors.length],
        selected: linearArr[i] ? linearArr[i].selected : !i
      });
    });
    return {
      plot_colors,
      linearArr: arr
    };
  };

  // 输入框失焦
  blurChange = (value, key, name) => {
    if (value) return;
    let state = this.state;
    state[name][key] = blurDefault[key];
    this.setState(state, () => {
      this.resizeChange();
    });
  };
  subBlurChange = (value, key) => {
    if (value) return;
    let state = this.state;
    state[key] = 10;
    this.setState(state, () => {
      this.resizeChange();
    });
  };
  // 选择类
  subSelectChange = (value, name) => {
    this.setState({
      [name]: value,
      submitState: 0
    });
  };

  commonChange = (value, key, name) => {
    let state = this.state;
    state[name][key] = value;
    this.setState(state, () => {
      this.draw();
      this.updateFn();
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      plot_file_path,
      plot_file_path2,
      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      columns2,
      dataSource2,
      project_id,
      activeKey,
      plots,
      taxonomy_clade,
      taxonomy,
      abund_top,
      show_others,
      calculation,
      update,

      ...other
    } = this.state;

    return other;
  };
  render() {
    const {
      tab,
      dataSource,
      dataSource2,
      updateState,
      submitState,
      columns,
      columns2,
      plot_file_path,
      plot_file_path2,
      activeKey,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendSet,
      modalVisible,
      project_id,
      taxonomy_clade,
      taxonomy,
      abund_top,
      show_others,
      calculation,
      YclassArr
    } = this.state;

    return (
      <div className="plot">
        <ColorModalOtherComponent
          {...{
            color_name: chartParam.color_name,
            modalVisible: modalVisible,
            category_color: chartParam.category_color,
            colorIconArr: chartColorsArr,
            colorValueObj: chartColors,
            selectColorCallback: this.colorsCallback
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadButton={this.downloadButton}
            />

            <ProjectSelectComponent
              {...{
                project_id,
                projectCallBack: this.projectCallBack
              }}
            />
            <div
              className="pc-item1-img"
              style={{
                minHeight: 300,
                minWidth: 300,
                height: "calc(100% - 105px)"
              }}
            >
              <div
                id="bubble-scatter"
                style={{
                  overflow: "hidden",
                  width: `${chartParam.width || 0}%`,
                  height: `${chartParam.height || 0}%`
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabChange} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "分组文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              data={dataSource}
              data2={dataSource2}
              columns={columns}
              columns2={columns2}
              plot_file_path={plot_file_path}
              plot_file_path2={plot_file_path2}
            >
              <div
                style={{
                  marginBottom: 16,
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "#292423"
                }}
              >
                分析参数
              </div>
              <SelectComponent
                labelName="颜色分类水平"
                value={taxonomy_clade}
                selectArr={classArr}
                selectChange={(name) => this.dataChange(name, "taxonomy_clade")}
                selectStyle={{
                  width: 210
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25
                }}
                labelNameStyle={{
                  marginRight: 41
                }}
              />
              <SelectComponent
                labelName="Y轴分类水平"
                value={YclassArr[0]}
                selectArr={YclassArr}
                selectChange={(name) => this.dataChange(name, "taxonomy")}
                selectStyle={{
                  width: 210
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25
                }}
                labelNameStyle={{
                  marginRight: 46
                }}
              />
              <InputAddComponent
                labelName="丰度topN物种"
                addonBefore="top"
                placeholder="取值范围1-200"
                inputValue={abund_top}
                inputStyle={{ width: 215 }}
                labelNameStyle={{ marginLeft: 5, marginRight: 38 }}
                inputAddonStyle={{
                  marginBottom: 30
                }}
                onBlur={(e) => this.subBlurChange(e.target.value, "abund_top")}
                onChange={(e) =>
                  this.subInputChange(e.target.value, "abund_top")
                }
              />
              <RadioWordwrap
                value={show_others}
                labelName="显示others"
                radioArr={othersArr}
                radioStyle={{
                  paddingLeft: 5,
                  marginTop: 15,
                  marginBottom: 10
                }}
                radioGroupSubStyle={{
                  marginBottom: 10
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 35
                }}
                radioChange={(value) =>
                  this.subSelectChange(value, "show_others")
                }
              />
              <SelectComponent
                labelName="数据处理"
                value={calculation}
                selectArr={calculationArr}
                selectChange={(value) => this.dataChange(value, "calculation")}
                selectStyle={{
                  width: 210
                }}
                selectBox={{
                  paddingLeft: 5,
                  marginBottom: 25
                }}
                labelNameStyle={{
                  marginRight: 66
                }}
              />
            </ReconstructionMultipleUploadComponent>

            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartParam"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <InputAddComponent
                    addonAfter="%"
                    labelName="图表宽度"
                    inputValue={chartParam.width}
                    inputStyle={{ width: 215 }}
                    labelNameStyle={{ marginLeft: 5, marginRight: 25 }}
                    inputAddonStyle={{
                      marginBottom: 30
                    }}
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "width", "chartParam")
                    }
                    onChange={(e) =>
                      this.inputChange(e.target.value, "width", "chartParam")
                    }
                  />
                  <InputAddComponent
                    addonAfter="%"
                    labelName="图表高度"
                    inputValue={chartParam.height}
                    inputStyle={{ width: 215 }}
                    labelNameStyle={{ marginLeft: 5, marginRight: 25 }}
                    inputAddonStyle={{
                      marginTop: 30,
                      marginBottom: 30
                    }}
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "height", "chartParam")
                    }
                    onChange={(e) =>
                      this.inputChange(e.target.value, "height", "chartParam")
                    }
                  />
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={chartParam.color_name}
                    colorArrIcon={chartColorsArr}
                    selectChange={(value) =>
                      this.selectChange(value, "color_name", "chartParam")
                    }
                    customColorChange={this.customColorChange}
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 5,
                      marginLeft: 2
                    }}
                    chartColorsBox={{
                      paddingLeft: 25,
                      marginBottom: 24
                    }}
                  />
                  <NodeSizeInput
                    iconType="none"
                    labelName="最小半径比例"
                    inputDisabled={true}
                    startMin={1}
                    sliderMin={1}
                    sliderMax={7}
                    endMax={7}
                    sliderValue={Number(chartParam.minRadius)}
                    sliderChange={(value) =>
                      this.sliderChange(value, "minRadius", "chartParam")
                    }
                    inputValue={chartParam.minRadius}
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "minRadius", "input")
                    }
                    iconStyle={{
                      display: "none"
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    nodeSizeStyle={{
                      marginTop: 20
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: 3
                    }}
                  />
                  <NodeSizeInput
                    iconType="none"
                    labelName="最大半径比例"
                    inputDisabled={true}
                    startMin={8}
                    sliderMin={8}
                    sliderMax={20}
                    endMax={20}
                    sliderValue={Number(chartParam.maxRadius)}
                    sliderChange={(value) =>
                      this.sliderChange(value, "maxRadius", "chartParam")
                    }
                    inputValue={chartParam.maxRadius}
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "maxRadius", "input")
                    }
                    iconStyle={{
                      display: "none"
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    nodeSizeStyle={{
                      marginTop: 20
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: 3
                    }}
                  />
                  <NodeSizeInput
                    iconType="none"
                    labelName="上下样本边距"
                    inputDisabled={true}
                    startMin={0}
                    sliderMin={0}
                    sliderMax={5}
                    endMax={5}
                    step={0.1}
                    sliderValue={Number(chartParam.topPadding)}
                    sliderChange={(value) =>
                      this.sliderChange(value, "topPadding", "chartParam")
                    }
                    inputValue={chartParam.topPadding}
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "topPadding", "input")
                    }
                    iconStyle={{
                      display: "none"
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    nodeSizeStyle={{
                      marginTop: 20
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: 3
                    }}
                  />
                  <NodeSizeInput
                    iconType="none"
                    labelName="左右样本边距"
                    inputDisabled={true}
                    startMin={0}
                    sliderMin={0}
                    sliderMax={5}
                    endMax={5}
                    step={0.1}
                    sliderValue={Number(chartParam.leftPadding)}
                    sliderChange={(value) =>
                      this.sliderChange(value, "leftPadding", "chartParam")
                    }
                    inputValue={chartParam.leftPadding}
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "leftPadding", "input")
                    }
                    iconStyle={{
                      display: "none"
                    }}
                    labelNameStyle={{
                      marginRight: 0
                    }}
                    nodeSizeStyle={{
                      marginTop: 20
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: 3
                    }}
                  />
                  <RadioWordwrap
                    value={chartParam.isDisperse}
                    labelName="显示分类前缀"
                    radioArr={othersArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 10
                    }}
                    radioGroupSubStyle={{
                      marginBottom: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "isDisperse", "chartParam")
                    }
                  />
                  <SingleCheckbox
                    labelName="是否显示边框"
                    checkedName="显示"
                    checked={chartParam.border_enabled}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        "border_enabled",
                        "chartParam"
                      )
                    }
                    singleBoxStyle={{
                      marginTop: 24,
                      marginLeft: -5
                    }}
                    labelNameStyle={{ marginRight: 18, marginLeft: 5 }}
                  />
                  <SingleCheckbox
                    labelName="网格线"
                    checkedName="显示"
                    checked={chartParam.grid_enabled}
                    checkedChange={(e) =>
                      this.commonChange(
                        e.target.checked,
                        "grid_enabled",
                        "chartParam"
                      )
                    }
                    singleBoxStyle={{
                      marginTop: 24,
                      marginLeft: -5
                    }}
                    labelNameStyle={{ marginRight: 18, marginLeft: 5 }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="themeParam"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <InputAddonComponent
                    labelName="标题"
                    inputValue={themeParam.main_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 5,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "main_title",
                        "themeParam"
                      )
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={themeParam.main_title_size}
                    familyValue={themeParam.main_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeParam");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={themeParam.main_title_color}
                    labelName="颜色"
                    colorClass="themeParam-main-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 5,
                      marginBottom: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="xaxisParam"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    inputValue={xaxisParam.x_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title", "xaxisParam")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={xaxisParam.x_title_size}
                    familyValue={xaxisParam.x_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xaxisParam");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={xaxisParam.x_title_color}
                    labelName="颜色"
                    colorClass="xaxisParam-x-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={xaxisParam.x_text_size}
                    familyValue={xaxisParam.x_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
                      this.selectChange(value, font, "xaxisParam");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  {/* <SelectComponent
                    labelName="旋转角度"
                    value={xaxisParam.x_text_rotate}
                    selectArr={[-30, -60, -90, 0, 30, 60, 90]}
                    selectChange={(value) =>
                      this.selectChange(value, "x_text_rotate", "xaxisParam")
                    }
                    selectStyle={{
                      marginLeft: 0,
                      marginTop: 24,
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 10,
                      marginBottom: 24
                    }}
                    labelNameStyle={{
                      marginRight: 35
                    }}
                  /> */}
                  <CustomColorComponent
                    colorBg={xaxisParam.x_text_color}
                    labelName="颜色"
                    colorClass="xaxisParam-xset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="yaxisParam"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    inputValue={yaxisParam.y_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "y_title", "yaxisParam")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={yaxisParam.y_title_size}
                    familyValue={yaxisParam.y_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yaxisParam");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={yaxisParam.y_title_color}
                    labelName="颜色"
                    colorClass="yaxisParam-y-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <RadioWordwrap
                    value={yaxisParam.y_text_style}
                    labelName="文字样式"
                    radioArr={[
                      { name: "正常", value: "normal" },
                      { name: "倾斜", value: "italic" }
                    ]}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 7,
                      marginLeft: 5
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "y_text_style", "yaxisParam")
                    }
                  />
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={yaxisParam.y_text_size}
                    familyValue={yaxisParam.y_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "yaxisParam");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <SelectComponent
                    labelName="旋转角度"
                    value={yaxisParam.y_text_rotate}
                    selectArr={[0, -20, -10, 10, 20]}
                    selectChange={(value) =>
                      this.selectChange(value, "y_text_rotate", "yaxisParam")
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 5,
                      marginBottom: 25,
                      marginTop: 24
                    }}
                    labelNameStyle={{
                      marginLeft: 5,
                      marginRight: 35
                    }}
                  />
                  <CustomColorComponent
                    colorBg={yaxisParam.y_text_color}
                    labelName="颜色"
                    colorClass="yaxisParam-xset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="legendSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图例设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5
                    }}
                  >
                    分组图例
                  </div>
                  <RadioWordwrap
                    value={legendSet.legend_text_style}
                    labelName="文字样式"
                    radioArr={[
                      { name: "正常", value: "normal" },
                      { name: "倾斜", value: "italic" }
                    ]}
                    radioStyle={{
                      marginTop: 15,
                      marginBottom: 10
                    }}
                    radioGroupSubStyle={{
                      marginBottom: 10
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                      marginLeft: 5
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "legend_text_style", "legendSet")
                    }
                  />
                  <InputAddonComponent
                    labelName="标题"
                    inputValue={legendSet.legend_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86
                    }}
                    onChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "legend_title",
                        "legendSet"
                      )
                    }
                  />
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legendSet.legend_title_size}
                    familyValue={legendSet.legend_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_title_size"
                          : "legend_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5
                    }}
                    labelNameOtherStyle={{
                      paddingTop: 4,
                      display: "block",
                      width: 80,
                      marginRight: 22,
                      marginLeft: 0
                    }}
                    selectFontStyle={{
                      marginLeft: 0,
                      width: 130,
                      marginRight: 10,
                      marginBottom: 20
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legendSet.legend_title_color}
                    labelName="颜色"
                    colorClass="legend_title_color-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5
                    }}
                  >
                    标签样式
                  </div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legendSet.legend_text_size}
                    familyValue={legendSet.legend_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_text_size"
                          : "legend_text_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5
                    }}
                    labelNameOtherStyle={{
                      paddingTop: 4,
                      display: "block",
                      width: 80,
                      marginRight: 22,
                      marginLeft: 0
                    }}
                    selectFontStyle={{
                      marginLeft: 0,
                      width: 130,
                      marginRight: 10,
                      marginBottom: 20
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legendSet.legend_text_color}
                    labelName="颜色"
                    colorClass="legend_text_color-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />

                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5
                    }}
                  >
                    大小图例
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    inputValue={legendSet.legend_title2}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86
                    }}
                    onChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "legend_title2",
                        "legendSet"
                      )
                    }
                  />
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legendSet.legend_title_size2}
                    familyValue={legendSet.legend_title_font2}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_title_size2"
                          : "legend_title_font2";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5
                    }}
                    labelNameOtherStyle={{
                      paddingTop: 4,
                      display: "block",
                      width: 80,
                      marginRight: 22,
                      marginLeft: 0
                    }}
                    selectFontStyle={{
                      marginLeft: 0,
                      width: 130,
                      marginRight: 10,
                      marginBottom: 20
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legendSet.legend_title_color2}
                    labelName="颜色"
                    colorClass="legend_title_color2-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5
                    }}
                  >
                    标签样式
                  </div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legendSet.legend_text_size2}
                    familyValue={legendSet.legend_text_font2}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_text_size2"
                          : "legend_text_font2";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5
                    }}
                    labelNameOtherStyle={{
                      paddingTop: 4,
                      display: "block",
                      width: 80,
                      marginRight: 22,
                      marginLeft: 0
                    }}
                    selectFontStyle={{
                      marginLeft: 0,
                      width: 130,
                      marginRight: 10,
                      marginBottom: 20
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legendSet.legend_text_color2}
                    labelName="颜色"
                    colorClass="legend_text_color2-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
