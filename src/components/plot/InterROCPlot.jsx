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

const imageArr = [
  { img: "plot_line", value: "solid" },
  { img: "plot_spacing", value: "dashed" },
  { img: "plot_dot", value: "dotted" },
  { img: "plot_dot_line", value: "dashdot" },
];

const lineShapeArr = imageArr.map((item) => {
  return {
    name: (
      <img
        src={require(`../../image/svgFile/${item.img}.svg`)}
        style={{ width: 180 }}
      />
    ),
    value: item.value,
  };
});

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

  const showModal = () => {
    setResetColor(false);
    setModalVisible(true);
  };

  // 提交绘图
  const submitImg = () => {
    updateState({
      submitState: 1,
    });
    handleFetchPostJson(cloudApi.InterROCPlot, {
      data_file: state.plot_file_path,
      plot_param: plot_param,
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
    handleFetchPut(cloudApi.InterROCPlot, {
      plot_param: param,
      project_id: state.project_id,
    })
      // .then(({ data }) => {
      //   console.log(data);
      // })
      .catch((err) => {
        console.log(err);
      });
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
    updateImg(plotParam);
    updateState(
      {
        ...state,
        plot_param: plotParam,
      },
      (data) => {
        stateRef.current = data;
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
    if (!state.project_id) {
      setActiveKey([]);
    }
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
                sliderChange={(value) => {
                  plotParamChange(value, "strokeWidth");
                }}
                inputValue={plot_param.strokeWidth}
                inputChange={(e) =>
                  plotParamChange(e.target.value, "strokeWidth")
                }
                radioStyle={{
                  display: "none",
                }}
                iconStyle={{
                  display: "none",
                }}
                nodeSizeStyle={{
                  marginTop: 25,
                  paddingLeft: 0,
                }}
                nodeSizeWrap={{
                  marginTop: -7,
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
              <ChartSelectPlot
                {...{
                  param: plot_param,
                  name: "line_style",
                  element_name: "线条样式",
                  selectArr: lineShapeArr,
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
      // 关闭
      panelState: true,
      // 提示语
      chartOpen: false,
      width: 0,
      height: 0,
      plot_param: {
        modalVisible: false,
        // 图表颜色
        chart_color: "NPG",
        color_list: dispersedColorList.NPG,
        category_color: [],
        // 线条粗细
        strokeWidth: 2,
        // 参考线
        guideLine: true,
        // 网格线:
        gridLine: false,
        width_rate: 1,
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
    const svg = document.querySelector("#interROCPlot-svg");
    const { width, height } = svg.getBoundingClientRect();
    const xml = new XMLSerializer().serializeToString(svg);
    if (!svg) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "折线图",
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
      ? `${cloudApi.InterROCPlot}`
      : `${cloudApi.InterROCPlot}/${id}`;
    handleFetchGet(url)
      .then((res) => {
        if (res.data.code === 2000) {
          const { data_file, plot_data, param_data, project_id } = res.data;
          const { plot_param } = this.state;
          const table = dataReorganization(data_file.show_data);
          const types = [...new Set(plot_data.plots.map((item) => item.type))];
          const category_color = types.map((item, index) => {
            return {
              name: item.split(" ")[0],
              selected: !index,
              color: plot_param.color_list[index],
            };
          });

          const isExample = !this.state.project_id;
          this.setState(
            {
              ...this.state,
              data: table.data,
              columns: table.columns,
              plot_file_path: data_file.data_path,
              project_id: project_id || "",
              plot_param: param_data
                ? {
                    ...plot_param,
                    ...param_data,
                  }
                : {
                    ...plot_param,
                    chartData: plot_data.plots,
                    category_color: category_color,
                  },
            },
            () => {
              this.setState(
                {
                  tab: isExample ? 0 : 1,
                  panelState: isExample,
                  chartOpen: !isExample,
                  submitState: isExample ? 0 : 1,
                },
                () => {
                  if (isExample) {
                    setItem("defaultROCPlot", this.state);
                  }
                  setItem("InterROCPlot", { cacheState: this.state });
                }
              );
            }
          );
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
      width: `${parseInt(width) - 10}px`,
      height: `${parseInt(height) * 0.8}px`,
    });
  };

  projectCallBack = (value) => {
    const id = typeof value === "boolean" ? "" : value;
    removeItem("InterROCPlot");
    this.setState(
      {
        project_id: id,
      },
      () => {
        if (value) {
          this.getFetchData(this.state.project_id);
        } else {
          const defaultROCPlot = getItem("defaultROCPlot");
          this.setState(defaultROCPlot);
        }
        this.getCurrentSize();
      }
    );
  };

  componentDidMount() {
    this.getCurrentSize();
    const cache = getItem("InterROCPlot");
    if (cache) {
      this.setState(cache.cacheState);
    } else {
      const { location } = this.props;
      const id = location.state ? location.state.project_id : "";
      this.getFetchData(id);
    }
    window.addEventListener("resize", this.getCurrentSize);
  }

  componentWillUnmount() {
    removeItem("InterROCPlot");
    removeItem("defaultROCPlot");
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
            <InterROCPlotChart
              chartParam={this.state.plot_param}
              width={this.state.width}
              height={this.state.height}
              project_id={this.state.project_id}
            />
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
