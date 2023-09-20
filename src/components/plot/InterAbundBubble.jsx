import React, { Component, memo } from "react";
import { Collapse, Icon, message, Spin, Input, Upload, Button } from "antd";
import $ from "jquery";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
  InputAddComponent,
  SelectInputComponent,
  SingleCheckbox,
  BlankComponent,
  SelectComponent,
  LineStyleComponent,
  ThemeSetComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  CheckboxGroupList,
  ChartColorsComponent,
  FontSizeComponent,
  NodeSizeInput
} from "../common/plotCommon/PlotComponent";
import {
  Transparency,
  CheckedGroup,
  RadioWordwrap,
  ShowGroupName,
  InputAddonComponent,
  SelectIconColumnStyle,
  MultiSelectComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import {
  discreteColors_first,
  discreateColorIconSpecies,
  gradientColor_second,
  heatMapGradientColors,
  discreateColorSpecies
} from "../../utils/colorsSet";
import { font_list_image, fontRange_list } from "../../utils/commonData";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import {
  setSessionStorage,
  removeSessionStorage,
  getSessionStorage
} from "@util/commonMethod";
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

export default class InterAbundBubble extends Component {
  state = {
    plots: [],
    tab: 0,
    columns: [],
    dataSource: [],

    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    updateTxt: "更新绘图",
    activeKey: [],
    chartParam: {
      width: 100,
      height: 100,
      color_name: "NPG",
      isDisperse: true,
      maxRadius: 10,
      minRadius: 1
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
      y_text_rotate: 0
    },

    legendSet: {
      legend_title: "Group",
      legend_title_font: "Arial",
      legend_title_size: 14,
      legend_title_color: "#000000",
      legend_text_size: 12,
      legend_text_font: "Arial",
      legend_text_color: "#000000",

      legend_title2: "Size",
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
      this.sampleFn();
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
            plots: data.plot_data.plots,
            columns: tableObj.columns,
            dataSource: tableObj.data,
            columns: tableObj2.columns,
            dataSource: tableObj2.data,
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
    const { loading, plot_file_path, plot_file_path2 } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!plot_file_path2) {
      message.warning("请上传分组文件！");
      return;
    }
    let params = this.saveArg();
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InterAbundBubble, {
      data_file: plot_file_path,
      group_file: plot_file_path2,
      plot_param: params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          let obj = {};
          obj = {
            updateState: 2,
            submitState: 1,
            tab: 1,
            project_id: data.project_id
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
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(cloudApi.InterAbundBubble, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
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
          const tableObj = columnsData(data.data_file);
          const tableObj2 = columnsData(data.group_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              ...data.param_data,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              columns2: tableObj2.columns,
              dataSource2: tableObj2.data,
              ...this.speciesFactor(data.plot_data.plots),
              plot_file_path: data.data_file.data_path,
              plot_file_path2: data.group_file.data_path
            },
            () => {
              this.storageSetItem();
              this.drawFlower();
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
    let { plots, chartParam, themeParam, xaxisParam, yaxisParam, legendSet } =
      this.state;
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
      ...legendSet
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
    let state = {};
    if (type === "change") {
      state = value ? { project_id: value } : { project_id: "" };
    } else {
      state = value ? { project_id: "" } : {};
    }

    this.setState(state, () => {
      if (!this.state.project_id) {
        setSessionStorage("InterAbundBubble", this.state);
      }
      if (!(type === "delete" && !value)) {
        this.resultPreview(this.state.project_id);
      }
    });
  };

  // 下载
  downloadButton = (type, filename = "InterAbundBubble") => {
    const { plot_data } = this.state;
    if (!plot_data.plots.groups || !plot_data.plots.groups.length) return;
    if (type === "result_zip") {
      window.location.href = plot_data.result_zip;
      return;
    }
    let svg = document.querySelector("#rda-svg-container");
    let xml = new XMLSerializer().serializeToString(svg);

    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: filename,
      type: type,
      size: [svg.clientWidth, svg.clientHeight]
    })
      .then((res) => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabChange = (tab) => {
    this.setState({
      tab
    });
  };

  // 上传文件回调
  callBackFile = (complex, type, index) => {
    if (type === complex) {
      this.getResultFn();
    } else {
      this.setState({
        submitState: 0,
        [tableDataKeys[index].data]: complex.data,
        [tableDataKeys[index].columns]: complex.columns,
        [tableDataKeys[index].path]: complex.file_save_path
      });
    }
  };

  // 图表数据事件
  dataChange = (value, key) => {
    this.setState({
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
        state
      },
      () => {
        this.draw();
      }
    );
  };

  // 输入框
  inputChange = (value, name, key) => {
    let state = this.state;
    state[key][name] = value;

    this.setState({
      state,
      update: true
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.draw();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  sliderChange = (value, name, key) => {
    let state = this.state;
    state[key][name] = value;

    this.setState(state, () => {
      this.draw();
    });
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
      project_id,
      updateTxt,
      activeKey,
      plot_data,
      barCircle,
      barSample,

      ...other
    } = this.state;
    return other;
  };
  render() {
    const {
      tab,
      data,
      groupData,
      updateState,
      submitState,
      columns,
      groupColumns,
      plot_file_path,
      plot_file_path2,
      activeKey,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendSet,
      modalVisible,
      project_id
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
              data={data}
              data2={groupData}
              columns={columns}
              columns2={groupColumns}
              plot_file_path={plot_file_path}
              plot_file_path2={plot_file_path2}
            />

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
                    value={themeParam.main_title}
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
                    value={xaxisParam.x_title}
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
                    value={yaxisParam.y_title}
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
                  {/* <SelectComponent
                    labelName="旋转角度"
                    value={yaxisParam.y_text_rotate}
                    selectArr={[-30, -60, -90, 0, 30, 60, 90]}
                    selectChange={(value) =>
                      this.selectChange(value, "y_text_rotate", "yaxisParam")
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
                  <InputAddonComponent
                    labelName="标题"
                    value={legendSet.legend_title}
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
                    value={legendSet.legend_title2}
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
