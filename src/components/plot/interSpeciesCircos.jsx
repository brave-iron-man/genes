import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import { dispersedColorList, dispersedIconList } from "@/configs/colorMap";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, columnsData } from "../../utils/utils";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";

import {
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  ChartColorsOtherComponent,
} from "../common/plotCommon/PlotComponent";
import { setItem, getItem, removeItem } from "@/utils/tableMethods";
import {
  RadioWordwrap,
  InputAddonComponent,
  ChartInputNumberPlot,
  ChartColorSelect,
} from "../common/analysisCommon/FormComponent";
import { getOldMethod } from "../../utils/tableMethods";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import InterSpeciesCircosChart from "./components/InterSpeciesCircosChart";
import { history } from "../../App"; //忘记这个会导致提交失败
import $ from "jquery";
import * as d3 from "d3";

const { Panel } = Collapse;

const axisFontsizeRe = /^(?:[5-9]|1[0-9]|20)$/;
const fontSizeRe = /^(?:[5-9]|1[0-9]|20)$/;
const abundTopRe = /^([1-9]|[1-9]\d|1\d{2}|200)?$/;

let timerInput = null;

const blurValueObj = {
  axis_fontsize: 10,
  label_fontsize: 10,
  abund_top: 10,
};

const caculationSample = [
  {
    name: "按样本",
    value: "sample",
  },
];

const caculationSampleGroup = [
  {
    name: "按样本",
    value: "sample",
  },
  {
    name: "按分组",
    value: "group",
  },
];

const showothersArr = [
  {
    name: "all",
    value: true,
  },
  {
    name: "去除others",
    value: false,
  },
];

const defaultState = {
  width: 0,
  height: 0,
  tab: 0,
  updateState: 0,
  loading: false,
  project_id: "",
  submitState: 0,
  plot_file_path: "",
  plot_file_path1: "",
  columns: [],
  groupColumns: [],
  dataSource: [],
  groupDataSource: [],
  activeKey: [], //控制图表调整分组的开关
  modalVisible: false,
  resetColor: true,
  old_obj1: {},
  modalVisible2: false,
  resetColor2: true,
  old_obj2: {},
  chart_param: {
    chart_data: [],
    tax_color: "Classic", //物种主题配色
    sample_color: "Vitality", //样本主题配色
    tax_color_list: dispersedColorList.Classic,
    sample_color_list: dispersedColorList.Vitality,
    width_rate: 1,
    link_opacity: 0.5, //透明度
    show_percent_axis: true, //相对丰度
    axis_fontsize: 10, //刻度标签字号

    show_tax_label: true, //外圈标签
    label_fontcolor: "#000000", //标签颜色
    label_fontsize: 10, //字号
  },
  plot_param: {
    taxonomyArr: [],
    taxonomy: "", //分类水平
    abund_top: 10, //丰度数目
    show_others: false, //数据过滤
    caculation: "sample", //均值计算
    caculationStatus: true,
  },
};
export default class InterSpeciesCircos extends Component {
  state = defaultState;

  getCurrentSize = () => {
    const width = d3.select("#chartBox").style("width");
    const height = d3.select("#chartBox").style("height");
    this.setState({
      width: parseInt(width),
      height: parseInt(height) * 0.9,
    });
  };

  componentDidMount() {
    this.getCurrentSize();
    const { state } = this.props.location;
    const IPC_defaultState = getItem("IPC_defaultState");
    const IPC_state = getItem("IPC_state");
    const init_state = IPC_state ? IPC_state : IPC_defaultState;
    if (init_state) {
      this.setState(init_state);
    } else {
      this.sampleFn(state?.project_id || this.state.project_id);
    }
    window.addEventListener("resize", this.getCurrentSize);
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    removeItem("IPC_state");
    removeItem("IPC_defaultState");
  }

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });
    if (key.includes("dataSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#header-new-location-set", "dataSet");
      });
    }
    if (key.includes("colorSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#header-new-location-set", "colorSet");
      });
    }
    if (key.includes("spaceSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#header-new-location-set", "spaceSet");
      });
    }
    if (key.includes("lineSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#cluster-tree-color",
          "lineSet",
          "rowtree_color"
        );
      });
    }
    if (key.includes("scaleSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#glabelSet-title-color",
          "labelSet",
          "group_fontcolor"
        );
        this.bindColpickMethods(
          "#rlabelSet-title-color",
          "scaleSet",
          "rownames_fontcolor"
        );
        this.bindColpickMethods(
          "#clabelSet-title-color",
          "scaleSet",
          "colnames_fontcolor" //行列的class不可相同 会影响
        );
      });
    }
    if (key.includes("outlabelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#speciesSet-label-color",
          "outlabelSet",
          "label_fontcolor"
        );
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
          ...this.state,
          chart_param: {
            ...this.state.chart_param,
            [name]: "#" + hex,
          },
        });
        $(el).colpickHide();
      },
    });
  };

  // get接口
  sampleFn = async (id) => {
    const url = id
      ? `${cloudApi.InterSpeciesCircos}/${id}`
      : cloudApi.InterSpeciesCircos;
    try {
      const { data } = await handleFetchGet(url);
      if (data.code === 2000) {
        const tableObj1 = columnsData(data.data_file);
        const tableObj2 = columnsData(data.group_file);
        const taxData = await this.getTax(data.data_file.data_path);

        const cacheState = getItem("IPC_defaultState");
        const cacheParams = cacheState ? cacheState : defaultState;

        const plotParam = id
          ? {
              taxonomyArr: data.param_data.taxonomyArr,
              taxonomy: data.param_data.taxonomy,
              abund_top: data.param_data.abund_top,
              show_others: data.param_data.show_others,
              caculation: data.param_data.caculation,
              caculationStatus: data.param_data.caculationStatus,
            }
          : {
              ...cacheParams.plot_param,
              taxonomyArr: taxData.taxonomyArr,
              taxonomy: taxData.taxonomy,
            };

        const chartParam = id
          ? {
              chart_data: data.plot_data,
              tax_color: data.param_data.tax_color,
              sample_color: data.param_data.sample_color,
              width_rate: data.param_data.width_rate,
              tax_color_list: data.param_data.tax_color_list,
              sample_color_list: data.param_data.sample_color_list,
              link_opacity: data.param_data.link_opacity,
              show_percent_axis: data.param_data.show_percent_axis,
              axis_fontsize: data.param_data.axis_fontsize,
              show_tax_label: data.param_data.show_tax_label,
              label_fontcolor: data.param_data.label_fontcolor,
              label_fontsize: data.param_data.label_fontsize,
            }
          : {
              ...cacheParams.chart_param,
              chart_data: data.plot_data,
            };

        const tax_list = chartParam.chart_data.classification.filter(
          (item) => item.type === "species"
        );

        const sample_list = chartParam.chart_data.classification.filter(
          (item) => item.type === "sample"
        );

        const category_tax = tax_list.map((item, index) => {
          return {
            name: item.name,
            selected: !index,
            color: chartParam.tax_color_list[index],
          };
        });

        const category_sample = sample_list.map((item, index) => {
          return {
            name: item.name,
            selected: !index,
            color: chartParam.tax_color_list[index],
          };
        });

        const old_data1 = getOldMethod(
          category_tax,
          this.state.old_obj1,
          chartParam.tax_color_list,
          chartParam.tax_color
        );

        const old_data2 = getOldMethod(
          category_sample,
          this.state.old_obj2,
          chartParam.sample_color_list,
          chartParam.sample_color
        );

        this.setState(
          {
            ...this.state,
            project_id: id,
            submitState: id ? 1 : 0,
            updateState: id ? 1 : 0,
            old_obj1: old_data1,
            old_obj2: old_data2,
            columns: tableObj1.columns,
            dataSource: tableObj1.data,
            groupColumns: tableObj2.columns,
            groupDataSource: tableObj2.data,
            plot_file_path: data.data_file.data_path,
            plot_file_path1: data.group_file.data_path,
            chart_param: chartParam,
            plot_param: plotParam,
          },
          () => {
            if (this.state.project_id) {
              setItem("IPC_state", this.state);
            } else {
              setItem("IPC_defaultState", this.state);
            }
          }
        );
      } else {
        message.error(data.message);
      }
    } catch (err) {
      console.log(err);
      message.error("获取数据失败！");
    }
  };

  // 获取分类水平
  getTax = (data_file) => {
    return new Promise((resolve, reject) => {
      handleFetchPostJson(cloudApi.GetTax, {
        data_file,
      }).then(({ data }) => {
        if (data.code === 2000) {
          resolve({
            taxonomyArr: data.tax_list,
            taxonomy: data.tax_list.length > 0 ? data.tax_list[0] : "",
          });
        } else {
          reject("获取分类水平失败");
        }
      });
    });
  };

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path, plot_file_path1 } = this.state;
    const { taxonomy } = this.state.plot_param;

    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!taxonomy) {
      message.warning("上传文件数据有误，请重新上传!");
      return;
    }

    this.setState({
      loading: true,
      submitState: 2,
    });

    handleFetchPostJson(cloudApi.InterSpeciesCircos, {
      data_file: plot_file_path,
      group_data_file: plot_file_path1,
      plot_param: {
        ...this.state.plot_param,
        ...this.state.chart_param,
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          this.setState({
            ...this.state,
            updateState: 1,
            submitState: 1,
            loading: false,
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false,
        });
      });
  };

  // 更新
  updateFn = (params) => {
    const { project_id } = this.state;
    if (!project_id) return;

    handleFetchPut(cloudApi.InterSpeciesCircos, {
      project_id: project_id,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("更新失败！");
      });
  };

  // 下载
  downloadButton = (type) => {
    const svg = document.querySelector("#ipc-svg");
    const { width, height } = svg.getBoundingClientRect();
    const xml = new XMLSerializer().serializeToString(svg);
    if (!svg) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互物种关系Circos图",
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

  // 选择类
  selectChange = (value, name, type) => {
    // console.log(value, name, type);
    if (name === "tax_color") {
      this.setState(
        {
          ...this.state,
          chart_param: {
            ...this.state.chart_param,
            tax_color: value,
            tax_color_list: dispersedColorList[value],
          },
        },
        () => {
          this.updateFn({
            ...this.state.chart_param,
            ...this.state.plot_param,
          });
        }
      );
      return;
    }

    if (name === "sample_color") {
      this.setState(
        {
          ...this.state,
          chart_param: {
            ...this.state.chart_param,
            sample_color: value,
            sample_color_list: dispersedColorList[value],
          },
        },
        () => {
          this.updateFn({
            ...this.state.chart_param,
            ...this.state.plot_param,
          });
        }
      );
      return;
    }

    if (name === "width_rate" && value > 20) {
      return;
    }

    this.setState(
      {
        ...this.state,
        [type]: {
          ...this.state[type],
          [name]: value,
        },
      },
      () => {
        this.updateFn({
          ...this.state.chart_param,
          ...this.state.plot_param,
        });
      }
    );
  };

  inputChange = (value, name, type) => {
    if (name === "axis_fontsize") {
      if (!axisFontsizeRe.test(value)) return;
    } else if (name === "label_fontsize") {
      if (!fontSizeRe.test(value)) return;
    } else if (name === "abund_top") {
      if (!abundTopRe.test(value)) return;
    }
    this.setState({
      ...this.state,
      [type]: {
        ...this.state[type],
        [name]: parseInt(value),
      },
    });
  };

  blurChange = (value, key, type) => {
    if (key === "axis_fontsize") {
      if (!axisFontsizeRe.test(value)) {
        value = this.state.chart_param.axis_fontsize;
      }
    } else if (key === "label_fontsize" && !(value && fontSizeRe.test(value))) {
      value = this.state.chart_param.label_fontsize;
    } else if (key === "abund_top" && !(value && abundTopRe.test(value))) {
      value = blurValueObj[key];
    }

    this.setState({
      ...this.state,
      [type]: {
        ...this.state[type],
        [key]: parseInt(value),
      },
    });
  };

  // 项目编号切换
  projectCallBack = (value, type) => {
    this.setState(
      {
        project_id: typeof value === "boolean" ? "" : value,
      },
      () => {
        this.setState({
          ...this.state,
          updateState: this.state.project_id ? 1 : 0,
          tab: this.state.project_id ? 1 : 0,
          activeKey: this.state.project_id ? this.state.activeKey : [],
        });
        this.sampleFn(this.state.project_id);
      }
    );
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index : "";
    if (type == obj) {
      this.sampleFn("");
    } else {
      let states = {};
      if (index == 0) {
        states = {
          dataSource: obj.data,
          columns: obj.columns,
          groupDataSource: [],
          groupColumns: [],
          plot_file_path1: "",
        };
      }
      if (index == 1) {
        states = {
          groupDataSource: obj.data,
          groupColumns: obj.columns,
        };
      }

      this.setState(
        {
          ...states,
          project_id: "",
          submitState: 0,
          updateState: 0,
          [`plot_file_path${number}`]: obj.file_save_path,
        },
        () => {
          if (index === 0) {
            this.getTax(obj.file_save_path).then((taxData) => {
              this.setState({
                ...this.state,
                plotParam: {
                  ...this.state.plotParam,
                  taxonomyArr: taxData.taxonomyArr,
                  taxonomy: taxData.taxonomy,
                },
              });
            });
          }
        }
      );
    }
  };

  clearFile = (value) => {
    this.state[`plot_file_path${value > 0 && value}`] = "";
    if (value > 0) {
      this.state.groupColumns = [];
      this.state.groupDataSource = [];
    }
    this.forceUpdate();
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      plot_file_path,
      plot_file_path1,
      submitState,
      columns,
      groupColumns,
      dataSource,
      groupDataSource,
      project_id,
      activeKey,
    } = this.state;

    const {
      taxonomyArr,
      taxonomy,
      abund_top,
      caculation,
      show_others,
      caculationStatus,
    } = this.state.plot_param;

    const {
      link_opacity,
      show_percent_axis,
      axis_fontsize,
      show_tax_label,
      label_fontcolor,
      label_fontsize,
    } = this.state.chart_param;

    return (
      <div className="plot">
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
                project_id: project_id,
                projectCallBack: this.projectCallBack,
              }}
            />

            {/* 绘图组件 */}
            <div
              className="pc-item1-img"
              id="chartBox"
            >
              <InterSpeciesCircosChart
                chart_param={this.state.chart_param}
                width={this.state.width}
                height={this.state.height}
              />
            </div>
          </div>
          <div
            className="plot-content-item2"
            style={{ height: "inherit", overflow: "inherit" }}
          >
            {/* 表头 */}
            <ChartTitleComponent
              tabFn={this.tabFn}
              tab={tab}
            />
            {/* 文件上传 */}
            <ReconstructionMultipleUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              uploadFileTile={["数据文件", "分组文件"]}
              columns={columns}
              data={dataSource}
              plot_file_path2={plot_file_path1}
              columns2={groupColumns}
              data2={groupDataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
              isDelete={[1]}
              clearFile={this.clearFile}
            >
              <SelectComponent
                labelName="分类水平"
                value={taxonomy}
                selectArr={taxonomyArr}
                selectChange={(value) =>
                  this.selectChange(value, "taxonomy", "plot_param")
                }
                disabled={this.state.updateState ? true : false}
                selectStyle={{
                  marginLeft: 15,
                  width: 210,
                }}
                selectBox={{
                  paddingLeft: 5,
                }}
                labelNameStyle={{
                  marginRight: 30,
                }}
              />
              <InputAddonComponent
                labelName="丰度数目"
                addonBefore="top"
                tooltipStatus={true}
                title="展示相对丰度最高的n个物种"
                value={abund_top}
                disabled={this.state.updateState ? true : false}
                inputAddonStyle={{
                  paddingLeft: 5,
                  marginTop: 25,
                  marginBottom: 25,
                }}
                inputStyle={{
                  width: 210,
                  marginLeft: 15,
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 0,
                  fontSize: "14px",
                }}
                placeholder="取值范围[1-200],默认值10"
                onChange={(e) =>
                  this.inputChange(e.target.value, "abund_top", "plot_param")
                }
                onBlur={(e) =>
                  this.blurChange(e.target.value, "abund_top", "plot_param")
                }
              />
              <RadioWordwrap
                value={show_others}
                labelName="数据过滤"
                disabled={this.state.updateState ? true : false}
                radioArr={showothersArr}
                radioStyle={{
                  paddingLeft: 5,
                  marginTop: 25,
                  marginBottom: 25,
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 15,
                  fontSize: "14px",
                }}
                radioChange={(value) =>
                  this.selectChange(value, "show_others", "plot_param")
                }
              />
              <RadioWordwrap
                value={caculation}
                labelName="均值计算"
                disabled={this.state.updateState ? true : false}
                radioArr={
                  caculationStatus ? caculationSampleGroup : caculationSample
                }
                radioStyle={{
                  paddingLeft: 5,
                  marginTop: 25,
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 15,
                  fontSize: "14px",
                }}
                radioChange={(value) =>
                  this.selectChange(value, "caculation", "plot_param")
                }
              />
            </ReconstructionMultipleUploadComponent>

            <ColorModalComponent
              {...{
                modalVisible: this.state.modalVisible,
                handleCancel: (value) => {
                  this.setState({
                    modalVisible: value,
                  });
                },
                handleOk: (colorValue) => {
                  const list = colorValue.category_color.map(
                    (item) => item.color
                  );
                  this.setState(
                    {
                      ...this.state,
                      old_obj1: colorValue,
                      modalVisible: false,
                      chart_param: {
                        ...this.state.chart_param,
                        tax_color_list: list,
                        tax_color: colorValue.color_name,
                      },
                    },
                    () => {
                      this.updateFn({
                        ...this.state.chart_param,
                        ...this.state.plot_param,
                      });
                    }
                  );
                },
                category_color: this.state.old_obj1.category_color || [],
                coloArr: dispersedIconList,
                valueArr: dispersedColorList,
                color_name: this.state.chart_param.tax_color,
                reset: this.state.resetColor,
                old_obj: this.state.old_obj1,
              }}
            />
            <ColorModalComponent
              {...{
                modalVisible: this.state.modalVisible2,
                handleCancel: (value) => {
                  this.setState({
                    modalVisible2: value,
                  });
                },
                handleOk: (colorValue) => {
                  const list = colorValue.category_color.map(
                    (item) => item.color
                  );
                  this.setState(
                    {
                      ...this.state,
                      old_obj2: colorValue,
                      modalVisible2: false,
                      chart_param: {
                        ...this.state.chart_param,
                        sample_color_list: list,
                        sample_color: colorValue.color_name,
                      },
                    },
                    () => {
                      this.updateFn({
                        ...this.state.chart_param,
                        ...this.state.plot_param,
                      });
                    }
                  );
                },
                category_color: this.state.old_obj2.category_color || [],
                coloArr: dispersedIconList,
                valueArr: dispersedColorList,
                color_name: this.state.chart_param.sample_color,
                reset: this.state.resetColor2,
                old_obj: this.state.old_obj2,
              }}
            />
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon
                    type="caret-right"
                    rotate={isActive ? 90 : 0}
                  />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="colorSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="图表设置"
                      status={updateState}
                    />
                  }
                  disabled={this.state.project_id ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ChartColorSelect
                    {...{
                      param: this.state.chart_param,
                      name: "tax_color",
                      element_name: "物种颜色",
                      formValueChange: (value) => {
                        this.selectChange(value, "tax_color", "chart_param");
                      },
                      boxStyle: {
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "20px",
                      },
                      selectList: dispersedIconList,
                      isModal: true,
                      modalContent: () => {
                        this.setState({
                          resetColor: false,
                          modalVisible: true,
                        });
                      },
                    }}
                  />
                  <ChartColorSelect
                    {...{
                      param: this.state.chart_param,
                      name: "sample_color",
                      element_name: "样本颜色",
                      formValueChange: (value) => {
                        this.selectChange(value, "sample_color", "chart_param");
                      },
                      boxStyle: {
                        display: "flex",
                        alignItems: "center",
                      },
                      selectList: dispersedIconList,
                      isModal: true,
                      modalContent: () => {
                        this.setState({
                          resetColor2: false,
                          modalVisible2: true,
                        });
                      },
                    }}
                  />
                  <ChartInputNumberPlot
                    {...{
                      name: "width_rate",
                      param: this.state.chart_param,
                      element_name: "宽度/高度",
                      min: 0,
                      max: 20,
                      step: 1,
                      style: {
                        display: "flex",
                        alignItems: "center",
                        margin: "20px 0 10px 0",
                      },
                      titleStyle: {
                        whiteSpace: "nowrap",
                      },
                      inputStyle: {
                        marginLeft: "0",
                      },
                      formValueChange: (value) => {
                        this.selectChange(value, "width_rate", "chart_param");
                      },
                      placeholder: "取值范围[0-20]，默认值1",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="lineSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="连接设置"
                      status={updateState}
                    />
                  }
                  disabled={this.state.project_id ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <NodeSizeInput
                    step={0.1}
                    startMin={0}
                    sliderMin={0}
                    sliderMax={1}
                    inputDisabled={true}
                    endMax={1}
                    labelName="透明度"
                    sliderValue={Number(link_opacity)}
                    sliderChange={(value) =>
                      this.selectChange(value, "link_opacity", "chart_param")
                    }
                    inputValue={link_opacity}
                    inputChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "link_opacity",
                        "chart_param"
                      )
                    }
                    radioStyle={{
                      display: "none",
                    }}
                    iconStyle={{
                      display: "none",
                    }}
                    nodeSizeStyle={{
                      marginTop: 30,
                      paddingLeft: 25,
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225,
                    }}
                    inputWrapStyle={{
                      width: 225,
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="scaleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="刻度设置"
                      status={updateState}
                    />
                  }
                  disabled={this.state.project_id ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SingleCheckbox
                    labelName="相对丰度(%)"
                    checkedName="显示"
                    checked={show_percent_axis}
                    labelNameStyle={{
                      marginRight: 20,
                    }}
                    singleBoxStyle={{
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(
                        e.target.checked,
                        "show_percent_axis",
                        "chart_param"
                      )
                    }
                  />
                  <InputAddonComponent
                    labelName="标签字号"
                    value={axis_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 20,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-20]，默认值10"
                    onChange={(e) =>
                      this.inputChange(
                        e.target.value,
                        "axis_fontsize",
                        "chart_param"
                      )
                    }
                    onBlur={(e) =>
                      this.blurChange(
                        e.target.value,
                        "axis_fontsize",
                        "chart_param"
                      )
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="outlabelSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="外圈标签设置"
                      status={updateState}
                    />
                  }
                  disabled={this.state.project_id ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={show_tax_label}
                    labelNameStyle={{
                      marginRight: 10,
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(
                        e.target.checked,
                        "show_tax_label",
                        "chart_param"
                      )
                    }
                  />
                  <div className={`${show_tax_label ? "" : " hide"}`}>
                    <CustomColorComponent
                      colorBg={label_fontcolor}
                      labelName="颜色"
                      colorClass="speciesSet-label-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 5,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 10,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        background: "#fff",
                      }}
                    />
                    <InputAddonComponent
                      labelName="字号"
                      value={label_fontsize}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 25,
                        marginBottom: 25,
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 10,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                      }}
                      placeholder="取值范围[5-20]，默认值10"
                      onChange={(e) =>
                        this.inputChange(
                          e.target.value,
                          "label_fontsize",
                          "chart_param"
                        )
                      }
                      onBlur={(e) =>
                        this.blurChange(
                          e.target.value,
                          "label_fontsize",
                          "chart_param"
                        )
                      }
                    />
                  </div>
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
