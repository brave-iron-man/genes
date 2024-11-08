import React, { Component, useState, useEffect, useRef } from "react";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  CloudTitleComponent,
  NodeSizeInput,
  SelectInputComponent,
  MultiCheckedIconOtherComponent,
} from "../common/plotCommon/PlotComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from "../common/plotCommon/AdjustmentContainer";
import { IconFont } from "./../common/IconFontComponent";
import { getUrlParam } from "../../utils/commonMethod";
import { dispersedColorList, dispersedIconList } from "@/configs/colorMap";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import {
  ColorColpickComponent,
  ChartColorSelect,
  ChartSelectPlot,
  ChartInputPlot,
  ChartInputNumberPlot,
  ChartCheckBoxPlot,
  ChartRadioComponent,
  SlideSwitch,
} from "../common/analysisCommon/FormComponent";
import {
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
} from "../../utils/tableMethods";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import InterCloudRainChart from "./components/InterCloudRainChart";
import * as d3 from "d3";

const downloadArr = [
  {
    type: "svg",
    txt: "下载 SVG 文件",
  },
  {
    type: "png",
    txt: "下载 PNG 图片",
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件",
  },
];

const font_list = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" },
];

const correlation_arr = [
  10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
  29, 30,
];

const multipleArr = [
  {
    icon: "icon-g_cloud_rain_box",
    iconActive: "icon-cloud_rain_box",
    value: "cloud_rain_boxplot",
    title: "云雨箱线图",
  },
  {
    icon: "icon-g_cloud_box",
    iconActive: "icon-cloud_box1",
    value: "cloud_boxplot",
    title: "云箱线图",
  },
  {
    icon: "icon-g_yunyu",
    iconActive: "icon-yunyu",
    value: "cloud_rain",
    title: "云雨图",
  },
];

const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round_shape"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "circle",
  },
  {
    name: (
      <IconFont
        icon="icon-square1"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "square",
  },
  {
    name: (
      <IconFont
        icon="icon-triangle3"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "triangle",
  },
  {
    name: (
      <IconFont
        icon="icon-Wireframe_square"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "empty-square",
  },
  {
    name: (
      <IconFont
        icon="icon-wireframe_circle"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "empty-circle",
  },
  {
    name: (
      <IconFont
        icon="icon-Wireframe_triangle"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "empty-triangle",
  },
];

const RightComponent = (props) => {
  const { state, updateState, args } = props;
  const {
    tab,
    plot_file_path,
    columns,
    data,
    submitState,
    panelState,
    chartOpen,
    plot_param,
  } = state;
  const [activeKey, setActiveKey] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [resetColor, setResetColor] = useState(true);
  const [old_obj1, setOld_obj1] = useState({});
  const stateRef = useRef(state);

  const tabFnChange = (value) => {
    updateState({
      tab: value,
    });
  };

  const collapseChange = (value) => {
    setActiveKey(value);
  };

  const callBackFile = (obj, type) => {
    if (type === obj) {
      const defaultCloudRain = getItem("defaultCloudRain");
      updateState(defaultCloudRain);
    } else {
      updateState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };

  const showModal = () => {
    setResetColor(false);
    setModalVisible(true);
  };

  // 提交绘图
  const submitImg = () => {
    updateState({
      submitState: 1,
    });
    handleFetchPostJson(cloudApi.InterCloudRain, {
      data_file: state.plot_file_path,
      plot_param: {},
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          cloudPlotMsgSuccess(data.project_id);
          if (plot_param.project_id) {
            setTimeout(() => {
              updateState({
                tab: 1,
              });
            }, 500);
          }
        }
      })
      .catch((err) => {
        message.error("提交绘图失败！");
      });
  };

  // 颜色选择绑定
  const colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        updateState({
          ...stateRef.current,
          plot_param: {
            ...stateRef.current.plot_param,
            [key]: "#" + args[1],
          },
        });
        $(val).colpickHide();
      },
    });
  };

  const bindColor = (param) => {
    colorSelect(param, "main_title_color", ".main_title_color");
    colorSelect(param, "x_title_color", ".x_title_color");
    colorSelect(param, "x_text_color", ".x_text_color");
    colorSelect(param, "y_title_color", ".y_title_color");
    colorSelect(param, "y_text_color", ".y_text_color");
  };

  // 更新绘图
  const updateImg = (param) => {
    handleFetchPut(cloudApi.InterCloudRain, {
      plot_param: param,
      project_id: state.project_id,
    }).catch((err) => {});
  };

  const plotParamChange = (value, key) => {
    let colorList = plot_param.color_list;
    const rangeKeys = ["width_rate", "height_rate", "cloud_offset"];
    let show_rain = plot_param.showRain;
    let show_boxplot = plot_param.showBoxplot;
    if (key === "chart_color") {
      colorList = dispersedColorList[value];
    }
    if (key === "multiple" && value === "cloud_boxplot") {
      show_rain = false;
    }
    if (key === "multiple" && value === "cloud_rain") {
      show_boxplot = false;
    }
    if (rangeKeys.includes(key) && value > 20) {
      return;
    }
    if (key === "rain_spread" && value > 50) {
      return;
    }
    if (key === "rain_size" && value > 4) {
      return;
    }
    if (key === "plotWidth" && value > 60) {
      return;
    }
    const plotParam = {
      ...plot_param,
      color_list: colorList,
      showRain: show_rain,
      showBoxplot: show_boxplot,
      [key]: value,
    };
    updateImg(plotParam);
    updateState(
      {
        ...state,
        plot_param: plotParam,
      },
      (data) => {
        stateRef.current = data;
        setItem("InterCloudRain", { cacheState: data });
        setResetColor(true);
      }
    );
  };

  const handleOk = (colorValue) => {
    const list = colorValue.category_color.map((item) => item.color);
    updateState(
      {
        ...state,
        plot_param: {
          ...state.plot_param,
          color_list: list,
          chart_color: colorValue.color_name,
        },
      },
      (data) => {
        updateImg(data.plot_param);
      }
    );
    setOld_obj1(colorValue);
    setModalVisible(false);
  };

  const handleCancel = (value) => {
    setModalVisible(value);
  };

  useEffect(() => {
    let backup_data = [...dispersedColorList[plot_param.chart_color]];
    const types = [...new Set(plot_param.chartData.map((item) => item.type))];
    const category_color_arr = types.map((item, index) => {
      return {
        name: item.split(" ")[0],
        selected: !index,
        color: plot_param.color_list[index],
      };
    });
    const old_data1 = getOldMethod(
      category_color_arr,
      old_obj1,
      backup_data,
      plot_param.chart_color
    );
    setOld_obj1(old_data1);
  }, [plot_param.chart_color, plot_param.chartData]);

  useEffect(() => {
    bindColor(plot_param);
  }, [activeKey]);

  useEffect(() => {
    setActiveKey([]);
  }, [state.project_id]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  return (
    <div className="plot-content-item2">
      {/* 图表切换 */}
      <ChartTitleComponent
        tabFn={tabFnChange}
        tab={tab}
      />
      {/* 图表数据 */}
      <ReconstructionUploadComponent
        tab={tab}
        plot_file_path={plot_file_path}
        callBackFile={callBackFile}
        columns={columns}
        data={data}
        submitState={submitState}
        submitImg={submitImg}
        args={args}
      />
      <ColorModalComponent
        {...{
          modalVisible: modalVisible,
          handleCancel: handleCancel,
          handleOk: handleOk,
          category_color: old_obj1.category_color || [],
          coloArr: dispersedIconList,
          valueArr: dispersedColorList,
          color_name: plot_param.chart_color,
          reset: resetColor,
          old_obj: old_obj1,
        }}
      />
      <AdjustmentContainer tab={tab}>
        <CollapseContainer
          {...{
            collapseChange: collapseChange,
            activeKey: activeKey,
          }}
        >
          {PanelContainer(
            "图表设置",
            "chartParam",
            panelState,
            chartOpen,
            <PanelList>
              <ChartColorSelect
                {...{
                  param: plot_param,
                  name: "chart_color",
                  formValueChange: plotParamChange,
                  selectList: dispersedIconList,
                  isModal: true,
                  modalContent: showModal,
                }}
              />
              <MultiCheckedIconOtherComponent
                labelName="图形样式"
                iconArr={multipleArr}
                checkedValue={plot_param.multiple}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  minWidth: 86,
                  marginRight: 10,
                }}
                iconStyle={{
                  fontSize: 35,
                }}
                iconContainerStyle={{
                  marginBottom: 0,
                  marginRight: 24,
                }}
                multiCheckedIconStyle={{
                  paddingLeft: 0,
                  marginTop: 25,
                  marginRight: -30,
                  marginBottom: 0,
                  alignItems: "center",
                }}
                multiChange={(value) => plotParamChange(value, "multiple")}
              />
              <ChartRadioComponent
                {...{
                  element_name: "图表方向",
                  name: "direction",
                  param: plot_param,
                  radioArr: [
                    {
                      name: "水平",
                      value: "level",
                    },
                    {
                      name: "垂直",
                      value: "vertical",
                    },
                  ],
                  value: plot_param.direction,
                  formValueChange: plotParamChange,
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "width_rate",
                  param: plot_param,
                  element_name: "宽度",
                  min: 0,
                  max: 20,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-20]，默认值1",
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "height_rate",
                  param: plot_param,
                  element_name: "高度",
                  min: 0,
                  max: 20,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-20]，默认值1",
                }}
              />
              <SlideSwitch
                labelName="云朵设置"
                checked={plot_param.showCloud}
                switchContainer={{
                  marginTop: 25,
                  justifyContent: "inherit",
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 20,
                }}
                switchChange={(value) => plotParamChange(value, "showCloud")}
              />
              {plot_param.showCloud && (
                <>
                  <ChartInputNumberPlot
                    {...{
                      name: "cloud_offset",
                      param: plot_param,
                      element_name: "偏移量",
                      min: 0,
                      max: 20,
                      step: 1,
                      titleStyle: {
                        paddingLeft: 0,
                      },
                      formValueChange: plotParamChange,
                      placeholder: "取值范围[0-20]，默认值18",
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={plot_param.cloud_opacity}
                    sliderChange={(value) => {
                      plotParamChange(value, "cloud_opacity");
                    }}
                    inputValue={plot_param.cloud_opacity}
                    inputChange={(e) =>
                      plotParamChange(e.target.value, "cloud_opacity")
                    }
                    radioStyle={{
                      display: "none",
                    }}
                    iconStyle={{
                      display: "none",
                    }}
                    nodeSizeStyle={{
                      marginTop: 30,
                      paddingLeft: 0,
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    labelNameStyle={{
                      marginRight: -3,
                      marginTop: -6,
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230,
                    }}
                    inputWrapStyle={{
                      width: 230,
                    }}
                  />
                </>
              )}
              {plot_param.multiple !== "cloud_boxplot" && (
                <SlideSwitch
                  labelName="雨点设置"
                  checked={plot_param.showRain}
                  switchContainer={{
                    marginTop: 20,
                    justifyContent: "inherit",
                  }}
                  labelNameStyle={{
                    display: "block",
                    width: 86,
                    marginRight: 20,
                  }}
                  switchChange={(value) => plotParamChange(value, "showRain")}
                />
              )}
              {plot_param.showRain && (
                <>
                  <ChartInputNumberPlot
                    {...{
                      name: "rain_spread",
                      param: plot_param,
                      element_name: "分布范围",
                      min: 0,
                      max: 50,
                      step: 1,
                      titleStyle: {
                        paddingLeft: 0,
                      },
                      formValueChange: plotParamChange,
                      placeholder: "取值范围[0-50]，默认值30",
                    }}
                  />
                  <SelectInputComponent
                    selectValue={plot_param.rain_shape}
                    inputValue={plot_param.rain_size}
                    labelName="形状设置"
                    placeholder="取值范围[0,4]"
                    selectArr={symbolArr}
                    selectInputBox={{
                      paddingTop: 25,
                      paddingLeft: 0,
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                    }}
                    selectStyle={{
                      width: 80,
                    }}
                    inputStyle={{
                      width: 135,
                    }}
                    selectChange={(value) =>
                      plotParamChange(value, "rain_shape")
                    }
                    inputChange={(e) =>
                      plotParamChange(e.target.value, "rain_size")
                    }
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={plot_param.rain_opacity}
                    sliderChange={(value) => {
                      plotParamChange(value, "rain_opacity");
                    }}
                    inputValue={plot_param.rain_opacity}
                    inputChange={(e) =>
                      plotParamChange(e.target.value, "rain_opacity")
                    }
                    radioStyle={{
                      display: "none",
                    }}
                    iconStyle={{
                      display: "none",
                    }}
                    nodeSizeStyle={{
                      marginTop: 30,
                      paddingLeft: 0,
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    labelNameStyle={{
                      marginRight: -3,
                      marginTop: -6,
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230,
                    }}
                    inputWrapStyle={{
                      width: 230,
                    }}
                  />
                </>
              )}
              {plot_param.multiple !== "cloud_rain" && (
                <SlideSwitch
                  labelName="箱线图设置"
                  checked={plot_param.showBoxplot}
                  switchContainer={{
                    marginTop: 20,
                    justifyContent: "inherit",
                  }}
                  labelNameStyle={{
                    display: "block",
                    width: 86,
                    marginRight: 20,
                  }}
                  switchChange={(value) =>
                    plotParamChange(value, "showBoxplot")
                  }
                />
              )}
              {plot_param.showBoxplot && (
                <>
                  <ChartInputNumberPlot
                    {...{
                      name: "boxplot_offset",
                      param: plot_param,
                      element_name: "偏移量",
                      min: -50,
                      max: 50,
                      step: 1,
                      titleStyle: {
                        paddingLeft: 0,
                      },
                      formValueChange: plotParamChange,
                      placeholder: "取值范围[-50,50]，默认值0",
                    }}
                  />
                  <ChartInputNumberPlot
                    {...{
                      name: "plotWidth",
                      param: plot_param,
                      element_name: "箱体大小",
                      min: 0,
                      max: 60,
                      step: 1,
                      titleStyle: {
                        paddingLeft: 0,
                      },
                      formValueChange: plotParamChange,
                      placeholder: "取值范围[0-60]，默认值30",
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={plot_param.boxplot_opacity}
                    sliderChange={(value) => {
                      plotParamChange(value, "boxplot_opacity");
                    }}
                    inputValue={plot_param.boxplot_opacity}
                    inputChange={(e) =>
                      plotParamChange(e.target.value, "boxplot_opacity")
                    }
                    radioStyle={{
                      display: "none",
                    }}
                    iconStyle={{
                      display: "none",
                    }}
                    nodeSizeStyle={{
                      marginTop: 30,
                      paddingLeft: 0,
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                    }}
                    labelNameStyle={{
                      marginRight: -3,
                      marginTop: -6,
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230,
                    }}
                    inputWrapStyle={{
                      width: 230,
                    }}
                  />
                </>
              )}
              <ChartCheckBoxPlot
                {...{
                  param: plot_param,
                  element_name: "图形样式",
                  checkArr: [
                    {
                      name: "gridLine",
                      check_name: "显示网格线",
                      checked: plot_param.gridLine,
                    },
                  ],
                  formValueChange: plotParamChange,
                }}
              />
              <ChartRadioComponent
                {...{
                  element_name: "异常值",
                  name: "abnormal",
                  param: plot_param,
                  radioArr: [
                    {
                      name: "不显示",
                      value: false,
                    },
                    {
                      name: "显示",
                      value: true,
                    },
                  ],
                  value: plot_param.abnormal,
                  formValueChange: plotParamChange,
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "主标题设置",
            "mainParam",
            panelState,
            chartOpen,
            <PanelList>
              <div
                style={{
                  marginTop: "20px",
                  color: "#333333",
                  fontWeight: "bold",
                }}
              >
                标题设置
              </div>
              <ChartInputPlot
                {...{
                  param: plot_param,
                  element_name: "标题",
                  name: "main_title",
                  formValueChange: plotParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "main_title_font",
                  formValueChange: plotParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "main_title_size",
                  formValueChange: plotParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "main_title_color",
                  colpick_color: plot_param.main_title_color,
                  isChart: true,
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "X轴设置",
            "xaxisParam",
            panelState,
            chartOpen,
            <PanelList>
              <div
                style={{
                  marginTop: "20px",
                  color: "#333333",
                  fontWeight: "bold",
                }}
              >
                标题设置
              </div>
              <ChartInputPlot
                {...{
                  param: plot_param,
                  element_name: "标题",
                  name: "x_title",
                  formValueChange: plotParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "x_title_font",
                  formValueChange: plotParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "x_title_size",
                  param: plot_param,
                  element_name: "字号",
                  min: 0,
                  max: 50,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-50]，默认值1",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "x_title_color",
                  colpick_color: plot_param.x_title_color,
                  isChart: true,
                }}
              />
              <div
                style={{
                  marginTop: "20px",
                  color: "#333333",
                  fontWeight: "bold",
                }}
              >
                标签设置
              </div>
              <ChartInputNumberPlot
                {...{
                  name: "x_text_size",
                  param: plot_param,
                  element_name: "字号",
                  min: 0,
                  max: 50,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-50]，默认值1",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "x_text_color",
                  colpick_color: plot_param.x_text_color,
                  isChart: true,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "x_text_rotate",
                  formValueChange: plotParamChange,
                  selectArr: ["-90", "0", "90"],
                  element_name: "旋转角度",
                  style: { paddingTop: 0 },
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "Y轴设置",
            "yaxisParam",
            panelState,
            chartOpen,
            <PanelList>
              <div
                style={{
                  marginTop: "20px",
                  color: "#333333",
                  fontWeight: "bold",
                }}
              >
                标题设置
              </div>
              <ChartInputPlot
                {...{
                  param: plot_param,
                  element_name: "标题",
                  name: "y_title",
                  formValueChange: plotParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "y_title_font",
                  formValueChange: plotParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "y_title_size",
                  param: plot_param,
                  element_name: "字号",
                  min: 0,
                  max: 50,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-50]，默认值12",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "y_title_color",
                  colpick_color: plot_param.y_title_color,
                  isChart: true,
                }}
              />
              <div
                style={{
                  marginTop: "20px",
                  color: "#333333",
                  fontWeight: "bold",
                }}
              >
                标签设置
              </div>
              <ChartInputNumberPlot
                {...{
                  name: "y_text_size",
                  param: plot_param,
                  element_name: "字号",
                  min: 0,
                  max: 50,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-50]，默认值12",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "y_text_color",
                  colpick_color: plot_param.y_text_color,
                  isChart: true,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "y_text_rotate",
                  formValueChange: plotParamChange,
                  selectArr: ["-90", "0", "90"],
                  element_name: "旋转角度",
                  style: { paddingTop: 0 },
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "图例设置",
            "legendParam",
            panelState,
            chartOpen,
            <PanelList>
              <ChartInputNumberPlot
                {...{
                  name: "legendSpace",
                  param: plot_param,
                  element_name: "图例间距",
                  min: 0,
                  max: 100,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-100]，默认值30",
                }}
              />
            </PanelList>
          )}
        </CollapseContainer>
      </AdjustmentContainer>
    </div>
  );
};
class InterCloudRain extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      tab: 0,
      submitState: 0,
      data: [],
      columns: [],
      plot_file_path: "",
      // 关闭
      panelState: true,
      // 提示语
      chartOpen: false,
      width: 0,
      height: 0,
      plot_param: {
        modalVisible: false,
        // 图表颜色
        chart_color: "Classic",
        color_list: dispersedColorList.Classic,
        category_color: [],
        // 线条粗细
        strokeWidth: 2,
        // 网格线:
        gridLine: false,
        width_rate: 3,
        height_rate: 6,
        // 图形样式
        multiple: "cloud_rain_boxplot",
        // 图表方向
        direction: "level",
        // 云朵设置
        showCloud: true,
        // 云朵透明度
        cloud_opacity: 0.6,
        // 云朵偏移量
        cloud_offset: 30,
        // 雨点设置
        showRain: true,
        // 散点透明度
        rain_opacity: 1,
        // 散点分布高度
        rain_spread: 30,
        // 雨点形状
        rain_shape: "circle",
        // 雨点大小
        rain_size: 2,
        // 箱线设置
        showBoxplot: true,
        // 箱线偏移量
        boxplot_offset: 0,
        // 箱线透明度
        boxplot_opacity: 0.5,
        // 箱体大小
        plotWidth: 30,
        // 异常值
        abnormal: false,
        // 绘制数据
        chartData: [],
        // 线条样式
        line_style: "solid",
        // 主标题
        main_title: "",
        main_title_font: "Arial",
        main_title_color: "#000000",
        main_title_size: 12,
        // x轴设置
        x_title: "Variable",
        x_title_size: 12,
        x_title_font: "Arial",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        x_text_rotate: 0,
        // y轴设置
        y_title: "Value",
        y_title_size: 12,
        y_title_font: "Arial",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000",
        y_text_rotate: 0,
        // 图例设置
        legendSpace: 30,
      },
    };
  }

  // 下载
  downloadButton = (type) => {
    const svg = document.querySelector("#InterCloudRain-svg");
    const { width, height } = svg.getBoundingClientRect();
    const xml = new XMLSerializer().serializeToString(svg);
    if (!svg) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互云雨图",
      type: type,
      size: [width, height],
    })
      .then((res) => {
        if (res.data.errMsg === "ok") {
          window.location.href = window.location.origin + res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  // 更新state --利用类组件局部更新和方便同步操作
  updateState = (param, callBack) => {
    this.setState(param, () => {
      if (typeof callBack === "function") {
        callBack(this.state);
      }
    });
  };

  // get接口调用
  getFetchData = (id) => {
    const url = !id
      ? `${cloudApi.InterCloudRain}`
      : `${cloudApi.InterCloudRain}/${id}`;
    handleFetchGet(url)
      .then((res) => {
        if (res.data.code === 2000) {
          const { data_file, plot_data, param_data, project_id } = res.data;
          const { plot_param } = this.state;
          const table = dataReorganization(data_file.show_data);
          const types = [...new Set(plot_data.map((item) => item.type))];
          const category_color = types.map((item, index) => {
            return {
              name: item.split(" ")[0],
              selected: !index,
              color: plot_param.color_list[index],
            };
          });

          const isExample = !id;

          const defaultCloudRain = getItem("defaultCloudRain");
          const paramData =
            param_data && Object.keys(param_data).length > 0
              ? param_data
              : defaultCloudRain.plot_param;
          this.setState(
            {
              ...this.state,
              data: table.data,
              columns: table.columns,
              plot_file_path: data_file.data_path,
              tab: isExample ? 0 : 1,
              panelState: isExample,
              chartOpen: !isExample,
              submitState: isExample ? 0 : 1,
              project_id: project_id || "",
              plot_param: {
                ...plot_param,
                ...paramData,
                chartData: plot_data,
                category_color: category_color,
              },
            },
            () => {
              if (isExample) {
                setItem("defaultCloudRain", this.state);
              }
              setItem("InterCloudRain", { cacheState: this.state });
            }
          );
        }
      })
      .catch((err) => {});
  };

  getCurrentSize = () => {
    const width = d3.select("#chartBox").style("width");
    const height = d3.select("#chartBox").style("height");
    this.setState({
      width: `${parseInt(width) * 0.97}px`,
      height: `${parseInt(height) * 0.8 - 10}px`,
    });
  };

  projectCallBack = (value) => {
    const id = typeof value === "boolean" ? "" : value;
    removeItem("InterCloudRain");
    this.setState(
      {
        project_id: id,
      },
      () => {
        if (value) {
          this.getFetchData(this.state.project_id);
        } else {
          const defaultRainCloud = getItem("defaultCloudRain");
          this.setState(defaultRainCloud);
        }
        this.getCurrentSize();
      }
    );
  };

  componentDidMount() {
    this.getCurrentSize();
    const cache = getItem("InterCloudRain");
    if (cache) {
      this.setState(cache.cacheState);
    } else {
      const id = getUrlParam("project_id") || "";
      this.getFetchData(id);
    }
    window.addEventListener("resize", this.getCurrentSize);
  }

  componentWillUnmount() {
    removeItem("InterCloudRain");
    removeItem("defaultCloudRain");
  }

  render() {
    return (
      <div className="plot">
        <div className="plot-content">
          <div
            className="plot-content-item1"
            id="chartBox"
          >
            {/* 绘图标题  */}
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id: this.state.project_id,
                projectCallBack: this.projectCallBack,
              }}
            />
            {/* 绘图组件 */}
            <InterCloudRainChart
              plot_param={this.state.plot_param}
              chartSize={{ width: this.state.width, height: this.state.height }}
            />
          </div>
          <RightComponent
            state={this.state}
            args={this.props.args}
            updateState={this.updateState}
          />
        </div>
      </div>
    );
  }
}

export default InterCloudRain;
