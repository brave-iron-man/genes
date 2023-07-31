import React, { Component, useState, useEffect, useRef } from "react";
import { message, Collapse } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  CloudTitleComponent,
  NodeSizeInput,
} from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from "../common/plotCommon/AdjustmentContainer";
import { dispersedColorList, dispersedIconList } from "@/configs/colorMap";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import {
  heatMapColor,
  heatMapcoloArr,
  ColorColpickComponent,
  ChartColorSelect,
  ChartSwitchPlot,
  ChartSelectPlot,
  ChartInputPlot,
  ChartInputNumberPlot,
  ChartCheckBoxPlot,
  ChartCheckComponent,
  ChartRadioComponent,
  ChartSelectIconPlot,
  ChartSliderInputPlot,
  getTokenFn,
  downloadImgTableOtherArr,
} from "../common/analysisCommon/FormComponent";
import {
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
} from "../../utils/tableMethods";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import InterROCPlotChart from "./components/InterROCPlotChart";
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

const correlation_arr = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const RightComponent = (props) => {
  const { state, updateState, getFetchData, args } = props;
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
      getFetchData();
    } else {
      updateState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };

  // 提交绘图
  const submitImg = () => {
    console.log("提交绘图");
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

  const plotParamChange = (value, key) => {
    console.log(value, key);
    const colorList =
      key === "chart_color" ? dispersedColorList[value] : plot_param.color_list;

    const plotParam = {
      ...plot_param,
      color_list: colorList,
      [key]: value,
    };

    updateState(
      {
        ...state,
        plot_param: plotParam,
      },
      (data) => {
        stateRef.current = data;
      }
    );
  };

  useEffect(() => {
    bindColor(plot_param);
  }, [activeKey]);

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
                  // isModal: true,
                  // modalContent: showModal,
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "width_rate",
                  param: plot_param,
                  element_name: "宽度/高度",
                  min: 0,
                  max: 20,
                  step: 1,
                  formValueChange: plotParamChange,
                  placeholder: "取值范围[0-20]，默认值1",
                }}
              />
              <ChartCheckBoxPlot
                {...{
                  param: plot_param,
                  element_name: "图形样式",
                  checkArr: [
                    {
                      name: "guideLine",
                      check_name: "显示参考线",
                      checked: plot_param.guideLine,
                    },
                    {
                      name: "gridLine",
                      check_name: "显示网格线",
                      checked: plot_param.gridLine,
                    },
                  ],
                  formValueChange: plotParamChange,
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "ROC曲线设置",
            "rocParam",
            panelState,
            chartOpen,
            <PanelList>
              <NodeSizeInput
                endMax={4}
                step={0.1}
                sliderMax={4}
                labelName="线条粗细"
                sliderValue={plot_param.strokeWidth}
                // sliderChange={}
                inputValue={plot_param.strokeWidth}
                // inputBlur={(e) => {
                //   this.inputBlur(e.target.value, "alpha");
                // }}
                // inputChange={(e) =>
                //   this.inputChange(e.target.value, "alpha")
                // }
                radioStyle={{
                  display: "none",
                }}
                iconStyle={{
                  display: "none",
                }}
                nodeSizeStyle={{
                  marginTop: 25,
                  paddingLeft: 25,
                }}
                nodeSizeWrap={{
                  marginTop: -7,
                  marginLeft: -10,
                }}
                labelNameStyle={{
                  marginRight: 7,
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
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "x_title_size",
                  formValueChange: plotParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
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
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "x_text_size",
                  formValueChange: plotParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "x_text_color",
                  colpick_color: plot_param.x_text_color,
                  isChart: true,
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
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "y_title_size",
                  formValueChange: plotParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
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
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "y_text_size",
                  formValueChange: plotParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "y_text_color",
                  colpick_color: plot_param.y_text_color,
                  isChart: true,
                }}
              />
            </PanelList>
          )}
        </CollapseContainer>
      </AdjustmentContainer>
    </div>
  );
};

class InterROCPlot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      tab: 0,
      submitState: 0,
      data: [],
      columns: [],
      plot_file_path: "",
      panelState: false,
      chartOpen: false,
      plot_param: {
        width: 0,
        height: 0,
        modalVisible: false,
        // 图表颜色
        chart_color: "NPG",
        color_list: dispersedColorList.NPG,
        // 线条粗细
        strokeWidth: 2,
        // 参考线
        guideLine: true,
        // 网格线:
        gridLine: false,
        width_rate: 1,
        // 绘制数据
        chartData: [],
        // 主标题
        main_title: "",
        main_title_font: "Arial",
        main_title_color: "#000000",
        main_title_size: 12,
        // x轴设置
        x_title: "1-Specificity (False positive rate)",
        x_title_size: 12,
        x_title_font: "Arial",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        // y轴设置
        y_title: "Sensitivity (True positive rate)",
        y_title_size: 12,
        y_title_font: "Arial",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000",
      },
    };
  }

  // 下载
  downloadButton = (type) => {
    const svg = document.querySelector("#interCorHeatmap-svg");
    const { width, height } = svg.getBoundingClientRect();
    const xml = new XMLSerializer().serializeToString(svg);
    if (!svg) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "热图",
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
    handleFetchGet(`${cloudApi.InterROCPlot}`)
      .then((res) => {
        if (res.data.code === 2000) {
          const { data_file, plot_data } = res.data;
          const { plot_param } = this.state;
          const table = dataReorganization(data_file.show_data);
          this.setState({
            ...this.state,
            data: table.data,
            columns: table.columns,
            plot_file_path: data_file.data_path,
            plot_param: {
              ...plot_param,
              chartData: plot_data.plots,
            },
          });
          console.log("get", res.data);
        }
      })
      .catch((err) => {
        console.log(err);
      });
  };

  getCurrentSize = () => {
    const width = d3.select("#chartBox").style("width");
    const height = d3.select("#chartBox").style("height");
    this.setState({
      plot_param: {
        ...this.state.plot_param,
        width: `${parseInt(width) - 10}px`,
        height: `${parseInt(height) * 0.88}px`,
      },
    });
  };

  componentDidMount() {
    this.getCurrentSize();
    this.getFetchData();
    window.addEventListener("resize", this.getCurrentSize);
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
            {/* 绘图组件 */}
            <InterROCPlotChart chartParam={this.state.plot_param} />
          </div>
          <RightComponent
            state={this.state}
            args={this.props.args}
            updateState={this.updateState}
            getFetchData={this.getFetchData}
          />
        </div>
      </div>
    );
  }
}

export default InterROCPlot;
