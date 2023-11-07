import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";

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

import {
  RadioWordwrap,
  InputAddonComponent,
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";

import {
  discreteColors_first,
  discreateColorIconSpecies,
} from "./../../utils/colorsSet";

import { history } from "../../App"; //忘记这个会导致提交失败
import $ from "jquery";

const { Panel } = Collapse;
const speciesImg = require("./../../image/speciesImg.svg");

const axisFontsizeRe = /^([1-9]|10)?$/;
const fontSizeRe = /^(([1-3][0-9]?)?|[1-9]|40)$/;
const abundTopRe = /^([1-9]|[1-9]\d|1\d{2}|200)?$/;

let timerInput = null;

const showText = {
  TRUE: true,
  FALSE: false,
};

const showTextReverse = {
  true: "TRUE",
  false: "FALSE",
};

const directionArr = [
  {
    name: "物种到样本",
    value: 1,
  },
  {
    name: "双方向",
    value: 2,
  },
  {
    name: "样本到物种",
    value: -1,
  },
  {
    name: "无方向",
    value: 0,
  },
];

const direction_typeArr = [
  {
    name: "色块",
    value: "diffHeight",
  },
  {
    name: "箭头",
    value: "arrows",
  },
];

const link_sortArr = [
  {
    name: "不排序",
    value: "none",
  },
  {
    name: "升序",
    value: "asc",
  },
  {
    name: "降序",
    value: "dec",
  },
];

const blurValueObj = {
  axis_fontsize: 8,
  label_fontsize: 10,
  abund_top: 10,
};

const labelArr = [
  {
    name: "顺时针",
    value: "clockwise",
  },
  {
    name: "环绕",
    value: "inside",
  },
  {
    name: "水平",
    value: "downward",
  },
];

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

const discreteColorIcons = [
  ...discreateColorIconSpecies,
  ...discreteColors_first,
];

let states = {
  columns: [],
  groupColumns: [],
  dataSource: [],
  groupDataSource: [],
  plotImg: "",

  taxonomyArr: [],
  taxonomy: "", //分类水平
  abund_top: 10, //丰度数目
  show_others: false, //数据过滤
  caculation: "sample", //均值计算
  caculationStatus: true,

  tax_color: "Classic", //物种主题配色
  sample_color: "Vitality", //样本主题配色
  gap: 5, //物种——样本

  link_directional: 2, //连线方向
  direction_type: "diffHeight", //方向样式
  link_sort: "none", //排序方式
  link_opacity: 0.5, //透明度

  show_axis: "TRUE", //绝对丰度
  show_percent_axis: "TRUE", //相对丰度
  axis_fontsize: 8, //刻度标签字号

  show_tax_label: "TRUE", //外圈标签
  label_fontcolor: "#000000", //标签颜色
  label_fontsize: 10, //字号
  label_facing: "clockwise", //位置
  activeKey: [], //控制图表调整分组的开关
};
export default class SpeciesCircos extends Component {
  state = {
    tab: 0,
    updateState: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",
    submitTxt: "提交绘图",
    updateTxt: "更新绘图",
    tableVisible: false,
    multiTableActive: 0,

    ...JSON.parse(JSON.stringify(states)),
  };
  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("SpeciesCircos")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("SpeciesCircos")),
        tableVisible: false,
      });
    } else {
      this.sampleFn("default");
    }

    // this.collapseChange(["dataSet", "chartSet", "spaceSet", "lineSet", "outlabelSet", "scaleSet"]);
  }

  componentWillUnmount() {
    clearTimeout(timerInput);

    sessionStorage.removeItem("SpeciesCircos");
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
          [name]: "#" + hex,
        });
        $(el).colpickHide();
      },
    });
  };

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.SpeciesCircos)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj1 = columnsData(data.data);
            const tableObj2 = columnsData(data.group_data);
            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj1.columns,
              dataSource: tableObj1.data,
              groupColumns: tableObj2.columns,
              groupDataSource: tableObj2.data,
              plot_file_path: data.data.data_path,
              plot_file_path1: data.group_data.data_path,
              plotImg:
                data.sample_data.png.preview +
                "?random=" +
                new Date().getTime(),
            };
            this.getTax(data.data.data_path);
          }
          obj.submitState = 0;
          this.setState(obj);
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 获取分类水平
  getTax = (data_file) => {
    handleFetchPostJson(cloudApi.GetTax, {
      data_file,
    })
      .then(({ data }) => {
        let obj = {
          taxonomyArr: [],
          taxonomy: "",
        };
        if (data.code === 2000) {
          obj = {
            taxonomyArr: data.tax_list,
            taxonomy: data.tax_list.length ? data.tax_list[0] : "",
          };
        }
        this.setState(obj);
      })
      .catch(() => {});
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.SpeciesCircos}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          const dataObj1 = columnsData(data.group_data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data,
              },

              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              groupColumns: dataObj1.columns,
              groupDataSource: dataObj1.data,
              plot_file_path: data.data_file.path,
              caculationStatus:
                data.group_data_file.data_path == "" ? false : true,
              plot_file_path1: data.group_data_file.data_path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
            },
            () => {
              sessionStorage.setItem(
                "SpeciesCircos",
                JSON.stringify(this.state)
              );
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

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path, plot_file_path1, taxonomy } = this.state;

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
    let param = {
      data_file: plot_file_path,
      group_data_file: plot_file_path1,
      plot_param: {
        ...this.saveArg(),
      },
    };
    handleFetchPostJson(cloudApi.SpeciesCircos, param)
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);

          obj = {
            updateState: 0,
            submitState: 0,
            // caculationStatus: !!plot_file_path1,
          };
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "SpeciesCircos",
                JSON.stringify(this.state)
              );
            }
          }
        );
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
  updateFn = () => {
    const { project_id, loading } = this.state;
    if (!project_id || loading) return;
    let params = this.saveArg();
    this.setState({
      loading: true,
      updateState: 1,
      updateTxt: "更新中...",
    });
    handleFetchPut(cloudApi.SpeciesCircos, {
      project_id: project_id,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
            updateState: 2,
            updateTxt: "更新绘图",
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "SpeciesCircos",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          loading: false,
        });
        message.error("更新失败！");
      });
  };

  // 下载
  downloadButton = (type) => {
    let { downloadUrl } = this.state;
    if (!downloadUrl[type]) {
      message.warning("暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    if (
      name === "show_axis" ||
      name === "show_percent_axis" ||
      name === "show_tax_label"
    ) {
      obj[name] = showTextReverse[value];
    } else {
      obj[name] = value;
      if (name === "plot_file_path1") {
        obj.submitState = 0;
      }
    }

    this.setState({
      ...obj,
    });
  };

  inputChange = (value, name) => {
    if (name === "axis_fontsize") {
      if (!axisFontsizeRe.test(value)) return;
    } else if (name === "label_fontsize") {
      if (!fontSizeRe.test(value)) return;
    } else if (name === "abund_top") {
      if (!abundTopRe.test(value)) return;
    }
    this.setState({
      [name]: value,
    });
  };

  blurChange = (value, key) => {
    if (key === "axis_fontsize") {
      if (!(value && axisFontsizeRe.test(value) && value > 4)) {
        value = blurValueObj[key];
      }
    } else if (
      key === "label_fontsize" &&
      !(value && fontSizeRe.test(value) && value > 4)
    ) {
      value = blurValueObj[key];
    } else if (key === "abund_top" && !(value && abundTopRe.test(value))) {
      value = blurValueObj[key];
    }

    this.setState({
      [key]: value,
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      plot_file_path,
      plot_file_path1,
      plotImg,
      groupShow,
      submitState,
      updateState,
      columns,
      dataSource,
      downloadUrl,
      project_id,
      updateTxt,
      tableVisible,
      groupColumns,
      groupDataSource,
      ...other
    } = this.state;
    return {
      ...other,
    };
  };

  stateChange = () => {
    this.setState({
      ...JSON.parse(JSON.stringify(states)),
      updateState: 0,
      activeKey: [],
    });
    this.sampleFn("default");
  };

  projectCallBack = (value, type) => {
    if (type == "change") {
      this.setState({
        project_id: value,
      });
      if (value == "") {
        this.stateChange();
      } else {
        this.resultPreview(value);
      }
    } else {
      if (value) {
        this.setState({
          project_id: "",
        });
        this.stateChange();
      }
    }
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index : "";
    if (type == obj) {
      this.sampleFn("default");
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
          submitState: 0,
          [`plot_file_path${number}`]: obj.file_save_path,
        },
        () => {
          if (index === 0) {
            this.getTax(obj.file_save_path);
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

  linkBtn = () => {
    history.push("/chart/InterSpeciesCircos");
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      plot_file_path,
      plot_file_path1,

      plotImg,
      tableVisible,
      updateTxt,
      submitState,
      columns,
      groupColumns,
      dataSource,
      groupDataSource,

      taxonomyArr,
      taxonomy,
      abund_top,
      caculation,

      tax_color,
      sample_color,
      gap,
      small_gap,

      link_directional,
      direction_type,
      link_sort,
      link_opacity,

      show_axis,
      show_others,
      show_percent_axis,
      axis_fontsize,

      show_tax_label,
      label_fontcolor,
      label_fontsize,
      label_facing,

      multiTableActive,
      caculationStatus,
      project_id,
      activeKey,
    } = this.state;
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
              linkStatus={true}
              linkBtn={this.linkBtn}
              lintTxt={"体验交互物种关系circos图"}
            />

            <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack,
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
                  textAlign: "center",
                  height: "calc(100% - 44px)",
                  overflow: "hidden",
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
                      width: "62%",
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin>
              </div>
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
                  key="dataSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="数据设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SelectComponent
                    labelName="分类水平"
                    value={taxonomy}
                    selectArr={taxonomyArr}
                    selectChange={(value) =>
                      this.selectChange(value, "taxonomy")
                    }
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
                    }}
                    placeholder="取值范围[1-200],默认值10"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "abund_top")
                    }
                    onBlur={(e) => this.blurChange(e.target.value, "abund_top")}
                  />
                  <RadioWordwrap
                    value={show_others}
                    labelName="数据过滤"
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
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "show_others")
                    }
                  />
                  <RadioWordwrap
                    value={caculation}
                    labelName="均值计算"
                    radioArr={
                      caculationStatus
                        ? caculationSampleGroup
                        : caculationSample
                    }
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      // marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "caculation")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="colorSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="颜色设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <ChartColorsOtherComponent
                    selectValue={tax_color}
                    labelName="物种颜色"
                    selectArr={discreteColorIcons}
                    selectChange={(value) =>
                      this.selectChange(value, "tax_color")
                    }
                    labelNameStyle={{
                      whiteSpace: "nowrap",
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 30,
                    }}
                  />
                  <ChartColorsOtherComponent
                    selectValue={sample_color}
                    labelName="样本颜色"
                    selectArr={discreteColorIcons}
                    selectChange={(value) =>
                      this.selectChange(value, "sample_color")
                    }
                    labelNameStyle={{
                      whiteSpace: "nowrap",
                      marginTop: 20,
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 30,
                      marginTop: 25,
                    }}
                  />
                </Panel>

                <Panel
                  className="header-new-location-set"
                  key="spaceSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="间距设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <NodeSizeInput
                    iconType="symbol"
                    tooltipStatus={true}
                    title="≤360°/（物种数目+样品 or 分组数目）"
                    labelName="物种-样本"
                    inputDisabled={true}
                    sliderMax={360}
                    endMax={360}
                    iconLeft="icon-Species_s_narrow"
                    iconRight="icon-Species_s_width"
                    sliderValue={Number(gap)}
                    sliderChange={(value) =>
                      this.selectChange(value, "gap", "slider")
                    }
                    inputValue={gap.toString()}
                    inputChange={(e) =>
                      this.selectChange(e.target.value, "gap", "input")
                    }
                    labelNameStyle={{
                      marginRight: 18,
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                    }}
                    radioStyle={{
                      display: "none",
                    }}
                    nodeSizeWrap={{
                      marginTop: -6,
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="lineSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="连线设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SelectComponent
                    labelName="方向"
                    value={link_directional}
                    selectArr={directionArr}
                    selectChange={(value) =>
                      this.selectChange(value, "link_directional")
                    }
                    selectStyle={{
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 5,
                    }}
                    labelNameStyle={{
                      marginRight: 70,
                    }}
                  />
                  <RadioWordwrap
                    value={direction_type}
                    labelName="方向样式"
                    radioArr={direction_typeArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "direction_type")
                    }
                  />

                  <RadioWordwrap
                    value={link_sort}
                    labelName="排序方式"
                    radioArr={link_sortArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "link_sort")
                    }
                  />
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
                      this.selectChange(value, "link_opacity", "slider")
                    }
                    inputValue={link_opacity.toString()}
                    inputBlur={(e) =>
                      this.inputBlur(e.target.value, "link_opacity")
                    }
                    inputChange={(e) =>
                      this.inputChange(e.target.value, "link_opacity", "input")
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
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SingleCheckbox
                    labelName="绝对丰度"
                    checkedName="显示"
                    checked={showText[show_axis]}
                    labelNameStyle={{
                      marginRight: 20,
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_axis")
                    }
                  />
                  <SingleCheckbox
                    labelName="相对丰度(%)"
                    checkedName="显示"
                    checked={showText[show_percent_axis]}
                    labelNameStyle={{
                      marginRight: 20,
                    }}
                    singleBoxStyle={{
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_percent_axis")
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
                    placeholder="取值范围[5-10]，默认值8"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "axis_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "axis_fontsize")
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
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SingleCheckbox
                    labelName="标签"
                    checkedName="显示"
                    checked={showText[show_tax_label]}
                    labelNameStyle={{
                      marginRight: 10,
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_tax_label")
                    }
                  />
                  <div className={`${showText[show_tax_label] ? "" : " hide"}`}>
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
                      placeholder="取值范围[5-40]，默认值10"
                      onChange={(e) =>
                        this.inputChange(e.target.value, "label_fontsize")
                      }
                      onBlur={(e) =>
                        this.blurChange(e.target.value, "label_fontsize")
                      }
                    />
                    <RadioWordwrap
                      value={label_facing}
                      labelName="方向"
                      radioArr={labelArr}
                      radioStyle={{
                        paddingLeft: 5,
                        marginTop: 25,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 10,
                      }}
                      radioChange={(value) =>
                        this.selectChange(value, "label_facing")
                      }
                    />
                  </div>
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
