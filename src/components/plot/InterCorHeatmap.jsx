import React, { useState, useEffect } from "react";
import { message, Collapse } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from "../common/plotCommon/AdjustmentContainer";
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
  ChartRadioComponent,
  ChartSelectIconPlot,
  ChartSliderInputPlot,
  getTokenFn,
  downloadImgTableOtherArr,
} from "../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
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
import * as d3 from "d3";
import InterCorHeatmapChart from "./components/InterCorHeatmapChart";

const colorsList = heatMapcoloArr;
const plot_arr = [
  { name: "circle", value: "circle", icon: "icon-circle1" },
  { name: "color", value: "color", icon: "icon-heatmap1" },
  { name: "ellipse", value: "ellipse", icon: "icon-oval" },
  { name: "number", value: "number", icon: "icon-number" },
  { name: "shade", value: "shade", icon: "icon-shadow" },
  { name: "square", value: "square", icon: "icon-Square" },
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
  {
    type: "table",
    txt: "结果表格",
  },
];

const RightComponent = (props) => {
  const {
    fetchData,
    setFetchData,
    chartParam,
    setChartParam,
    getFetchData,
    tableParam,
    setTableParam,
    args,
    projectId,
    setProjectId,
  } = props;
  const [tab, setTab] = useState(0);
  const [activeKey, setActiveKey] = useState([]);
  const [loadingData, setLoadingData] = useState({
    submitState: 0,
  });
  const [colorValue, setColorValue] = useState({
    key: "",
    value: "#000",
  });
  // 提示
  const [chartOpen, setChartOpen] = useState(false);
  // 禁止打开
  const [panelState, setPanelState] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [resetColor, setResetColor] = useState(true);
  const [old_obj1, setOld_obj1] = useState({});
  const [disabled, setDisabled] = useState(true);
  // tab切换
  const tabFnChange = (index) => {
    setTab(index);
  };

  // 图表切换
  const collapseChange = (value) => {
    setActiveKey(value);
  };

  // 图表调整设置
  const chartParamChange = (value, key) => {
    const colorList =
      key === "chart_color" ? heatMapColor[value] : chartParam.color_list;
    const param = {
      plot_param: {
        ...chartParam,
        ...fetchData,
        [key]: value,
        color_list: colorList,
      },
      project_id: projectId,
    };

    if (key === "chart_color") {
      setTimeout(() => {
        setResetColor(true);
      }, 500);
    }

    if (projectId) {
      updateImg(param);
    }

    setChartParam({
      ...chartParam,
      color_list: colorList,
      [key]: value,
    });
  };

  // 图表数据设置
  const tableParamChange = (value, key) => {
    const param = {
      ...tableParam,
      [key]: value,
    };
    if (!projectId) {
      setLoadingData({
        submitState: 0,
      });
    }
    setTableParam(param);
  };

  // 更新绘图
  const updateImg = (param) => {
    handleFetchPut(cloudApi.InterCorHeatmap, param)
      // .then(({ data }) => {
      //   console.log("put", data);
      // })
      .catch((err) => {
        console.log(err);
      });
  };

  // 上传文件回调
  const callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type === obj) {
      getFetchData();
      setProjectId("");
    } else {
      setFetchData({
        ...fetchData,
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
      setDisabled(false);
    }
    setLoadingData({
      submitState: 0,
    });
  };

  // 提交绘图
  const submitImg = () => {
    handleFetchPostJson(cloudApi.InterCorHeatmap, {
      data_file: fetchData.plot_file_path,
      factor_file: fetchData.plot_file_path2,
      plot_param: {
        cor_method: tableParam.cor_method,
        p_m: tableParam.p_m,
        r_m: tableParam.r_m,
        num_taxa: tableParam.num_taxa,
        rm_sp: tableParam.rm_sp,
        ...chartParam,
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          cloudPlotMsgSuccess(data.project_id);
          const loading = {
            ...loadingData,
            submitState: 1,
          };
          setLoadingData(loading);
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
        setColorValue({
          key,
          value: "#" + args[1],
        });
        $(val).colpickHide();
      },
    });
  };

  const bindColor = (chartParam) => {
    colorSelect(chartParam, "star_color", ".sign-color");
    colorSelect(chartParam, "x_title_color", ".x_title_color");
    colorSelect(chartParam, "x_text_color", ".x_text_color");
    colorSelect(chartParam, "y_title_color", ".y_title_color");
    colorSelect(chartParam, "y_text_color", ".y_text_color");
    colorSelect(chartParam, "main_title_color", ".main_title_color");
  };

  // 打开颜色编辑
  const showModal = () => {
    setResetColor(false);
    setModalVisible(true);
  };

  // 关闭颜色编辑
  const handleCancel = () => {
    setModalVisible(false);
  };

  // 颜色确定
  const handleOk = (colorValue) => {
    console.log(colorValue);
    const list = colorValue.category_color.map((item) => item.color);
    const param = {
      plot_param: {
        ...chartParam,
        ...fetchData,
        color_list: list,
        chart_color: colorValue.color_name,
      },
      project_id: projectId,
    };
    updateImg(param);
    setChartParam({
      ...chartParam,
      color_list: list,
      chart_color: colorValue.color_name,
    });
    setOld_obj1(colorValue);
    setModalVisible(false);
  };

  useEffect(() => {
    let backup_data = [...heatMapColor[chartParam.chart_color]];
    const category_color_arr = getCategoryMethod({}, backup_data, true);
    const old_data1 = getOldMethod(
      category_color_arr,
      old_obj1,
      backup_data,
      chartParam.chart_color
    );
    setOld_obj1(old_data1);
  }, [chartParam.chart_color]);

  useEffect(() => {
    bindColor(chartParam);
  }, [activeKey, chartParam]);

  useEffect(() => {
    setChartParam({
      ...chartParam,
      [colorValue.key]: colorValue.value,
    });
  }, [colorValue]);

  useEffect(() => {
    if (projectId) {
      setTab(1);
      setLoadingData({
        submitState: 1,
      });
      setChartOpen(true);
      setPanelState(false);
      setDisabled(true);
    } else {
      setLoadingData({
        submitState: 0,
      });
      setChartOpen(false);
      setPanelState(true);
      setTab(0);
      setDisabled(false);
    }
    setActiveKey([]);
    setResetColor(true);
  }, [projectId]);

  return (
    <div className="plot-content-item2">
      {/* tab切换 */}
      <ChartTitleComponent
        tabFn={tabFnChange}
        tab={tab}
      />
      <ReconstructionMultipleUploadComponent
        tab={tab}
        submitState={loadingData.submitState}
        uploadFileTile={["数据文件", "因子文件"]}
        args={args}
        submitImg={submitImg}
        callBackFile={callBackFile}
        plot_file_path={fetchData.plot_file_path}
        columns={fetchData.columns}
        data={fetchData.data}
        plot_file_path2={fetchData.plot_file_path2}
        columns2={fetchData.columns2}
        data2={fetchData.data2}
      >
        <div
          style={{
            fontSize: "14px",
            fontWeight: "bold",
            lineHeight: "20px",
            marginBottom: "16px",
            color: "#292423",
          }}
        >
          分析参数
        </div>
        <ChartSelectPlot
          {...{
            style: {
              display: "flex",
              alignItems: "center",
              marginBottom: "20px",
            },
            titleStyle: {
              fontSize: "14px",
            },
            disabled: disabled,
            param: tableParam,
            name: "cor_method",
            formValueChange: tableParamChange,
            element_name: "相关性算法",
            selectArr: ["pearson", "kendall", "spearman"],
          }}
        />
        <ChartSelectPlot
          {...{
            style: {
              display: "flex",
              alignItems: "center",
              marginBottom: "20px",
            },
            titleStyle: {
              fontSize: "14px",
            },
            disabled: disabled,
            param: tableParam,
            name: "p_m",
            formValueChange: tableParamChange,
            selectArr: [1, 0.05, 0.01, 0.001],
            element_name: "p值筛选",
          }}
        />
        <ChartInputNumberPlot
          {...{
            style: {
              display: "flex",
              alignItems: "center",
              marginBottom: "20px",
            },
            titleStyle: {
              fontSize: "14px",
            },
            disabled: disabled,
            name: "r_m",
            param: tableParam,
            element_name: "R值筛选",
            min: 0,
            max: 1,
            step: 0.1,
            formValueChange: tableParamChange,
            placeholder: "取值范围[0-1]，默认值0.6",
          }}
        />
        <ChartInputNumberPlot
          {...{
            style: {
              display: "flex",
              alignItems: "center",
              marginBottom: "20px",
            },
            titleStyle: {
              fontSize: "14px",
            },
            disabled: disabled,
            name: "num_taxa",
            param: tableParam,
            element_name: "物种数目",
            min: 3,
            step: 1,
            formValueChange: tableParamChange,
            placeholder: "取值范围≥3，默认值50，整数",
          }}
        />
        <ChartRadioComponent
          {...{
            style: { display: "flex", alignItems: "center" },
            titleStyle: {
              fontSize: "14px",
            },
            disabled: disabled,
            param: tableParam,
            name: "rm_sp",
            element_name: "未鉴定物种",
            formValueChange: tableParamChange,
            radioArr: [
              { name: "删除", value: true },
              { name: "不删除", value: false },
            ],
          }}
        />
      </ReconstructionMultipleUploadComponent>
      <ColorModalComponent
        {...{
          modalVisible: modalVisible,
          handleCancel: handleCancel,
          handleOk: handleOk,
          category_color: old_obj1.category_color || [],
          coloArr: heatMapcoloArr,
          valueArr: heatMapColor,
          color_name: chartParam.chart_color,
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
                  param: chartParam,
                  name: "chart_color",
                  formValueChange: chartParamChange,
                  selectList: colorsList,
                  isModal: true,
                  modalContent: showModal,
                }}
              />
              <ChartSelectIconPlot
                {...{
                  name: "chart_shape",
                  param: chartParam,
                  element_name: "图形样式",
                  selectIconList: plot_arr,
                  formValueChange: chartParamChange,
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "width_rate",
                  param: chartParam,
                  element_name: "宽度",
                  min: 0,
                  max: 10,
                  step: 1,
                  formValueChange: chartParamChange,
                  placeholder: "取值范围[0-10]，默认值1",
                }}
              />
              <ChartInputNumberPlot
                {...{
                  name: "height_rate",
                  param: chartParam,
                  element_name: "高度",
                  min: 0,
                  max: 10,
                  step: 1,
                  formValueChange: chartParamChange,
                  placeholder: "取值范围[0-10]，默认值1",
                }}
              />
            </PanelList>
          )}
          {PanelContainer(
            "星标设置",
            "parameterParam",
            panelState,
            chartOpen,
            <PanelList>
              <ChartSwitchPlot
                {...{
                  param: chartParam,
                  name: "show_star",
                  formValueChange: chartParamChange,
                  element_name: "显示星标",
                }}
              />
              {chartParam.show_star && (
                <ChartSelectPlot
                  {...{
                    param: chartParam,
                    name: "sig_level",
                    formValueChange: chartParamChange,
                    selectArr: [0.001, 0.01, 0.05],
                    element_name: "星标水平",
                  }}
                />
              )}
              {chartParam.show_star && (
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    name: "star_size",
                    element_name: "星标大小",
                    formValueChange: chartParamChange,
                    min: 0,
                    max: 16,
                    step: 4,
                    prevIcon: "icon-star_small",
                    nextIcon: "icon-star_big",
                  }}
                />
              )}
              {chartParam.show_star && (
                <ColorColpickComponent
                  {...{
                    classType: "sign-color",
                    colpick_color: chartParam.star_color,
                    title: "星标颜色",
                  }}
                />
              )}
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
                  param: chartParam,
                  element_name: "标题",
                  name: "main_title",
                  formValueChange: chartParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "main_title_font",
                  formValueChange: chartParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "main_title_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "main_title_color",
                  colpick_color: chartParam.main_title_color,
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
                  param: chartParam,
                  element_name: "标题",
                  name: "x_title",
                  formValueChange: chartParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "x_title_font",
                  formValueChange: chartParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "x_title_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "x_title_color",
                  colpick_color: chartParam.x_title_color,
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
                  param: chartParam,
                  name: "x_text_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "x_text_color",
                  colpick_color: chartParam.x_text_color,
                  isChart: true,
                }}
              />
              <ChartRadioComponent
                {...{
                  element_name: "是否斜体",
                  name: "x_text_italic",
                  param: chartParam,
                  radioArr: [
                    {
                      name: "是",
                      value: true,
                    },
                    {
                      name: "否",
                      value: false,
                    },
                  ],
                  value: chartParam.x_text_italic,
                  formValueChange: chartParamChange,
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
                  param: chartParam,
                  element_name: "标题",
                  name: "y_title",
                  formValueChange: chartParamChange,
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "y_title_font",
                  formValueChange: chartParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "y_title_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "y_title_color",
                  colpick_color: chartParam.y_title_color,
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
                  param: chartParam,
                  name: "y_text_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
              <ColorColpickComponent
                {...{
                  classType: "y_text_color",
                  colpick_color: chartParam.y_text_color,
                  isChart: true,
                }}
              />
              <ChartRadioComponent
                {...{
                  element_name: "是否斜体",
                  name: "y_text_italic",
                  param: chartParam,
                  radioArr: [
                    {
                      name: "是",
                      value: true,
                    },
                    {
                      name: "否",
                      value: false,
                    },
                  ],
                  value: chartParam.y_text_italic,
                  formValueChange: chartParamChange,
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
              <div className="third-title">标签设置</div>
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "legend_font",
                  formValueChange: chartParamChange,
                  selectArr: font_list,
                  element_name: "字体",
                  style: { paddingTop: 0 },
                }}
              />
              <ChartSelectPlot
                {...{
                  param: chartParam,
                  name: "legend_size",
                  formValueChange: chartParamChange,
                  selectArr: correlation_arr,
                  element_name: "字号",
                }}
              />
            </PanelList>
          )}
        </CollapseContainer>
      </AdjustmentContainer>
    </div>
  );
};

const init_param = {
  width_rate: 1,
  height_rate: 1,
  // 绘图数据
  chart_data: [],
  // 颜色
  chart_color: "third_color",
  // 颜色值
  color_list: heatMapColor.third_color,
  // 图形样式
  chart_shape: "color",
  // 显示星标
  show_star: true,
  // 星标水平
  sig_level: 0.01,
  // 星标大小
  star_size: 4,
  // 星标颜色
  star_color: "#000",
  main_title: "",
  main_title_color: "#000",
  main_title_size: 12,
  main_title_font: "Arial",
  // x轴标题
  x_title: "",
  // x轴标题颜色
  x_title_color: "#000",
  // x轴标题字号
  x_title_size: 12,
  // x轴标题字体
  x_title_font: "Arial",
  // x轴标签颜色
  x_text_color: "#000",
  // 字号
  x_text_size: 12,
  // 字体
  x_text_font: "Arial",
  x_text_italic: false,
  // y轴标题
  y_title: "",
  // y轴标题颜色
  y_title_color: "#000",
  // y轴标题字号
  y_title_size: 12,
  // y轴标题字体
  y_title_font: "Arial",
  // y轴标签颜色
  y_text_color: "#000",
  // 字号
  y_text_size: 12,
  // 字体
  y_text_font: "Arial",
  y_text_italic: false,
  legend_font: "Arial",
  legend_size: 12,
};

const InterCorHeatmap = (props) => {
  const cacheContent = getItem("InterCorHeatmap");
  const { args, location } = props;
  // 图表调整参数
  const [chartParam, setChartParam] = useState(() => {
    return cacheContent ? cacheContent.chartParam : init_param;
  });

  // 图表数据参数
  const [tableParam, setTableParam] = useState(() => {
    const param = {
      // 相关性算法
      cor_method: "pearson",
      // p值筛选
      p_m: 0.05,
      // r值筛选
      r_m: 0.6,
      // 物种数目
      num_taxa: 50,
      //未鉴定物种
      rm_sp: true,
    };
    return cacheContent ? cacheContent.tableParam : param;
  });

  const [fetchData, setFetchData] = useState(() => {
    const param = {
      plot_file_path: "",
      plot_file_path2: "",
      columns: [],
      columns2: [],
      data: [],
      data2: [],
      result_zip: "",
    };
    return cacheContent ? cacheContent.fetchData : param;
  });

  const [projectId, setProjectId] = useState(() => {
    return cacheContent ? cacheContent.projectId || "" : "";
  });

  const [chartSize, setChartSize] = useState({
    chartWidth: "",
    chartHeight: "",
  });

  // 图片下载
  const downloadButton = (type) => {
    if (type === "table") {
      window.location.href = fetchData.result_zip;
      return;
    }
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

  // get接口
  const getFetchData = (id) => {
    const url = !id
      ? `${cloudApi.InterCorHeatmap}`
      : `${cloudApi.InterCorHeatmap}/${id}`;
    handleFetchGet(url)
      .then((res) => {
        if (res.data.code === 2000) {
          console.log("get", res.data);
          const { data_file, factor_file, plot_data, param_data, project_id } =
            res.data;
          const table = dataReorganization(data_file.show_data);
          const table2 = dataReorganization(factor_file.show_data);
          const fetch_data = {
            ...fetchData,
            plot_file_path: data_file.path,
            plot_file_path2: factor_file.path,
            data: table.data,
            columns: table.columns,
            data2: table2.data,
            columns2: table2.columns,
            result_zip: plot_data.result_zip,
          };
          setFetchData(fetch_data);

          const chart_param = id
            ? {}
            : cacheContent
            ? cacheContent.chartParam
            : init_param;

          const result = {
            ...chart_param,
            ...param_data,
            chart_data: plot_data.plots,
          };

          setChartParam(result);

          const cacheContent = {
            chartParam: {
              ...chart_param,
              ...param_data,
              chart_data: plot_data.plots,
            },
            tableParam: param_data
              ? {
                  cor_method: param_data.cor_method,
                  p_m: param_data.p_m,
                  r_m: param_data.r_m,
                  num_taxa: param_data.num_taxa,
                  rm_sp: param_data.rm_sp,
                }
              : tableParam,
            fetchData: fetch_data,
            projectId: project_id,
          };

          window.addEventListener("beforeunload", () => {
            setItem("InterCorHeatmap", cacheContent);
          });
        }
      })
      .catch((err) => {
        console.log(err);
      });
  };

  // 尺寸变化
  const getCurrentSize = () => {
    const width = d3.select("#chartBox").style("width");
    const height = d3.select("#chartBox").style("height");
    setChartSize({
      chartWidth: `${parseInt(width) - 10}px`,
      chartHeight: `${parseInt(height) * 0.8}px`,
    });
  };

  // 项目编号回调
  const projectCallBack = (value) => {
    setProjectId(typeof value === "boolean" ? "" : value);
    getFetchData(typeof value === "boolean" ? "" : value);
  };

  useEffect(() => {
    if (!cacheContent) {
      const id = location.state ? location.state.project_id : "";
      getFetchData(id);
    }
    getCurrentSize();
    window.addEventListener("resize", getCurrentSize);
    return () => {
      removeItem("InterCorHeatmap");
      window.removeEventListener("resize", getCurrentSize);
    };
  }, []);

  useEffect(() => {
    if (location.state && location.state.project_id) {
      setProjectId(location.state.project_id);
    }
  }, []);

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
            downloadButton={downloadButton}
          />
          <ProjectSelectComponent
            {...{
              project_id: projectId,
              projectCallBack: projectCallBack,
            }}
          />
          {/* 绘图组件 */}
          <InterCorHeatmapChart
            chartParam={chartParam}
            chartSize={chartSize}
          />
        </div>
        <RightComponent
          args={args}
          fetchData={fetchData}
          setFetchData={setFetchData}
          chartParam={chartParam}
          setChartParam={setChartParam}
          tableParam={tableParam}
          setTableParam={setTableParam}
          getFetchData={getFetchData}
          projectId={projectId}
          setProjectId={setProjectId}
        />
      </div>
    </div>
  );
};

export default InterCorHeatmap;
