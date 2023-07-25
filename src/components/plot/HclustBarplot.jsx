import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import $ from "jquery";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";

import { cloudPlotMsgSuccess, storageFn, columnsData } from "../../utils/utils";
import {
  discreteColors_first,
  discreateColorIconSpecies
} from "./../../utils/colorsSet";
import { font_list_image, fontRange_list } from "../../utils/commonData";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  FontSizeComponent,
  SelectComponent,
  SingleCheckbox
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";

const hxlustColorArr = [...discreteColors_first, ...discreateColorIconSpecies];

const { Panel } = Collapse;
let timerInput = null;

const topnRe = /^(([1-4][0-9]?)?|[1-9]|50)?$/;
const blurValueObj = {
  topn: 10
};

const collapseChangeArr = [
  {
    type: "subtitleSet",
    id: "#hclust-main-title-color",
    classColor: "main_title_color"
  },
  {
    type: "subtitleSet",
    id: "#hclust-subtitle1-color",
    classColor: "subtitle_color"
  },
  {
    type: "subtitleSet",
    id: "#hclust-subtitle_bk-color",
    classColor: "subtitle_bk"
  },
  {
    type: "XSet",
    id: "#hclust-x_text_color-color",
    classColor: "x_text_color"
  },
  {
    type: "YSet",
    id: "#hclust-y_text_color-color",
    classColor: "y_text_color"
  },

  {
    type: "legendSet",
    id: "#hclust-legend_title_color-color",
    classColor: "legend_title_color"
  },
  {
    type: "legendSet",
    id: "#hclust-legend_text_color-color",
    classColor: "legend_text_color"
  },
  {
    type: "legendSet",
    id: "#hclust-legend_title_color2-color",
    classColor: "legend_title_color2"
  },
  {
    type: "legendSet",
    id: "#hclust-legend_text_color2-color",
    classColor: "legend_text_color2"
  }
];

const methodArr = [
  { name: "jaccard", value: "jaccard" },
  { name: "bray_curtis", value: "bray_curtis" }
];

const method1Arr = [
  "ward.D",
  "ward.D2",
  "single",
  "complete",
  "average",
  "mcquitty",
  "median",
  "centroid"
];

const italicArr = [
  { name: "倾斜", value: "italic" },
  { name: "正常", value: "plain" }
];

export default class HclustBarplot extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",
    updateTxt: "更新绘图",
    columns: [],
    dataSource: [],
    groupColumns: [],
    groupDataSource: [],
    plot_data: [],
    activeKey: [],

    color_name2: "Red_green",
    method: "bray_curtis",
    method1: "average",

    bar: true,
    color_name1: "Summer",
    topn: 10,
    taxa_italic: "italic",
    delUnanno: false,

    main_title: "Clustering Barplot",
    main_title_font: "serif",
    main_title_color: "#000000",
    main_title_size: 18,
    subtitle1: "Tree plot",
    subtitle2: "Bar plot",
    subtitle_font: "serif",
    subtitle_size: 16,
    subtitle_color: "#000000",
    subtitle_bk: "#D3D3D3",

    x_text_font: "serif",
    x_text_size: 14,
    x_text_color: "#000000",

    y_text_font: "sans",
    y_text_size: 14,
    y_text_color: "#000000",

    legend_title: "Taxa",
    legend_title_font: "serif",
    legend_title_size: 14,
    legend_title_color: "#000000",
    legend_text_font: "serif",
    legend_text_size: 12,
    legend_text_color: "#000000",

    legend_title2: "Groups",
    legend_title_font2: "serif",
    legend_title_size2: 14,
    legend_title_color2: "#000000",
    legend_text_font2: "serif",
    legend_text_size2: 12,
    legend_text_color2: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    let storageState = sessionStorage.getItem("HclustBarplot");
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (storageState) {
      this.setState(
        {
          loading: false,
          ...JSON.parse(storageState)
        },
        () => {
          this.collapseChange(this.state.activeKey);
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("HclustBarplot");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.HclustBarplot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj1 = columnsData(data.data);
            const tableObj2 = columnsData(data.group);
            obj = {
              downloadUrl: {
                ...data.sample_data
              },
              columns: tableObj1.columns,
              dataSource: tableObj1.data,
              groupColumns: tableObj2.columns,
              groupDataSource: tableObj2.data,
              plot_file_path: data.data.data_path,
              plot_file_path1: data.group.data_path,
              plotImg:
                data.sample_data.png.preview + "?random=" + new Date().getTime()
            };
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

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path, plot_file_path1 } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    let params = this.saveArg();

    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.HclustBarplot, {
      data: plot_file_path,
      group: plot_file_path1,
      plot_param: params
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          this.setState({
            submitState: 1
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false
          },
          () => {
            if (data.code === 2000) {
              this.storageSetItem();
            }
          }
        );
      })
      .catch((err) => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  // 更新;
  updateFn = () => {
    const { project_id, loading } = this.state;
    if (!project_id || loading) return;
    let params = this.saveArg();

    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.HclustBarplot, {
      project_id: project_id,
      plot_param: params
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
            updateTxt: "更新绘图"
          },
          () => {
            if (data.code === 2000) {
              this.storageSetItem();
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          updateState: 2,
          loading: false,
          updateTxt: "更新绘图"
        });
        message.error("更新失败！");
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.HclustBarplot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data);
          const dataObj1 = columnsData(data.group);

          this.setState(
            {
              tab: 1,
              tab1: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data
              },

              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              groupColumns: dataObj1.columns,
              groupDataSource: dataObj1.data,
              plot_file_path: data.data.path,
              plot_file_path1: data.group.data_path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime()
            },
            () => {
              this.storageSetItem();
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

  // 下载
  downloadButton = (type) => {
    let { downloadUrl } = this.state;

    if (!downloadUrl[type] || !downloadUrl[type].down_url) {
      message.warning(type === "result_zip" ? "请重新提交绘图" : "暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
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

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index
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
          groupDataSource: obj.data,
          groupColumns: obj.columns
        };
      }

      this.setState({
        ...states,
        submitState: 0,
        [`plot_file_path${number}`]: obj.file_save_path
      });
    }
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

  storageSetItem = () => {
    sessionStorage.setItem("HclustBarplot", JSON.stringify(this.state));
  };

  // 输入框
  inputChange = (value, name) => {
    if (name === "topn") {
      if (!topnRe.test(value)) return;
    }

    this.setState({
      [name]: value
    });
  };
  onChange = (e) => {
    this.setState({
      value: e.target.value
    });
  };

  // 输入框失焦
  blurChange = (value, key) => {
    if (key === "topn") {
      if (!(value && topnRe.test(value) && value > 4)) {
        value = blurValueObj[key];
      }
    }

    this.setState({
      [key]: value
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    this.setState({
      [name]: value
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plot_file_path1,
      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      downloadUrl,
      project_id,
      updateTxt,
      groupColumns,
      groupDataSource,
      activeKey,
      plot_data,

      ...other
    } = this.state;

    let obj = {};
    let keys = ["topn"];
    keys.forEach((item) => {
      obj[item] = Number(other[item]);
    });

    return {
      ...other,
      ...obj
    };
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      plot_file_path,
      plot_file_path1,
      plotImg,
      updateTxt,
      submitState,
      groupDataSource,
      dataSource,
      columns,
      groupColumns,

      color_name1,
      color_name2,
      method,
      method1,
      bar,
      topn,
      taxa_italic,
      delUnanno,

      main_title,
      main_title_font,
      main_title_color,
      main_title_size,
      subtitle1,
      subtitle2,
      subtitle_font,
      subtitle_size,
      subtitle_color,
      subtitle_bk,

      x_text_font,
      x_text_size,
      x_text_color,

      y_text_font,
      y_text_size,
      y_text_color,

      legend_title,
      legend_title_font,
      legend_title_size,
      legend_title_color,
      legend_text_font,
      legend_text_size,
      legend_text_color,

      legend_title2,
      legend_title_font2,
      legend_title_size2,
      legend_title_color2,
      legend_text_font2,
      legend_text_size2,
      legend_text_color2,

      project_id,
      activeKey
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
                  textAlign: "center",
                  height: "calc(100% - 44px)",
                  overflow: "hidden"
                }}
              >
                <div
                  className="charts"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    height: "100%",
                    overflow: "auto"
                  }}
                >
                  <Spin tip="正在加载中..." spinning={loading}>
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
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "分组文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              plot_file_path2={plot_file_path1}
              columns2={groupColumns}
              data2={groupDataSource}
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
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5
                    }}
                  >
                    聚类树
                  </div>
                  <SelectIconColumnStyle
                    value={color_name2}
                    labelName="聚类树颜色"
                    colorsArr={hxlustColorArr}
                    selectChartChange={(value) =>
                      this.selectChange(value, "color_name2")
                    }
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 20
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 16
                    }}
                    labelNameStyle={{
                      marginRight: 30
                    }}
                  />
                  <RadioWordwrap
                    value={method}
                    labelName="距离算法"
                    radioArr={methodArr}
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
                      marginRight: 30
                    }}
                    radioChange={(value) => this.selectChange(value, "method")}
                  />
                  <SelectComponent
                    labelName="聚类方式"
                    value={method1}
                    selectArr={method1Arr}
                    selectChange={(value) =>
                      this.selectChange(value, "method1")
                    }
                    selectStyle={{
                      marginLeft: 15,
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 5,
                      marginBottom: 24
                    }}
                    labelNameStyle={{
                      marginRight: 45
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
                    条形图
                  </div>
                  <SingleCheckbox
                    labelName="条形图"
                    checkedName="显示"
                    checked={bar}
                    labelNameStyle={{
                      marginRight: 35,
                      paddingLeft: 0
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "bar")
                    }
                  />
                  <div className={`isShow ${bar === true ? "" : "hide"}`}>
                    <SelectIconColumnStyle
                      value={color_name1}
                      labelName="条形图颜色"
                      colorsArr={hxlustColorArr}
                      selectChartChange={(value) =>
                        this.selectChange(value, "color_name1")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 5,
                        marginBottom: 20
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16
                      }}
                      labelNameStyle={{
                        marginRight: 30
                      }}
                    />

                    <InputAddonComponent
                      labelName="条形元素数目"
                      value={topn}
                      inputAddonStyle={{
                        paddingLeft: 5,
                        marginTop: 10,
                        marginBottom: 25
                      }}
                      inputStyle={{
                        width: 210,
                        marginLeft: 2
                      }}
                      labelNameStyle={{
                        marginRight: 28,
                        display: "block",
                        width: 86
                      }}
                      placeholder="取值范围[5-50],默认值10"
                      onChange={(e) => this.inputChange(e.target.value, "topn")}
                      onBlur={(e) => this.blurChange(e.target.value, "topn")}
                    />
                    <RadioWordwrap
                      value={taxa_italic}
                      labelName="条形图例标签"
                      radioArr={italicArr}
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
                        color: "rgba(0, 0, 0, 0.6)",
                        width: 86,
                        marginRight: 35
                      }}
                      radioChange={(value) =>
                        this.selectChange(value, "taxa_italic")
                      }
                    />
                  </div>
                  <SingleCheckbox
                    labelName="去除未注释"
                    checkedName="去除"
                    checked={delUnanno}
                    labelNameStyle={{
                      marginRight: 35,
                      paddingLeft: 0
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 15
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "delUnanno")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主副标题设置"
                      status={updateState}
                    />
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
                    主标题样式
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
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
                      this.inputChange(e.target.value, "main_title")
                    }
                  />
                  <FontSizeComponent
                    labeltitle="样式"
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "subtitleSet");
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
                    colorBg={main_title_color}
                    labelName="颜色"
                    colorClass="hclust-main-title-color"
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
                    副标题样式
                  </div>
                  <InputAddonComponent
                    labelName="聚类树标题"
                    value={subtitle1}
                    tooltipStatus={true}
                    title="none值时不显示副标题"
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
                      marginRight: 5,
                      display: "block",
                      width: 95
                    }}
                    onChange={(e) =>
                      this.inputChange(e.target.value, "subtitle1")
                    }
                  />
                  <div className={`isShow ${bar === false ? "hide" : ""}`}>
                    <InputAddonComponent
                      labelName="条形图标题"
                      value={subtitle2}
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
                        this.inputChange(e.target.value, "subtitle2")
                      }
                    />
                  </div>
                  <FontSizeComponent
                    labeltitle="样式"
                    sizeValue={subtitle_size}
                    familyValue={subtitle_font}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "subtitle_size" : "subtitle_font";
                      this.selectChange(value, font, "subtitleSet");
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
                    colorBg={subtitle_color}
                    labelName="字体颜色"
                    colorClass="hclust-subtitle1-color"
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
                  <CustomColorComponent
                    colorBg={subtitle_bk}
                    labelName="背景颜色"
                    colorClass="hclust-subtitle_bk-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 15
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
                <Panel
                  className="header-new-location-set"
                  key="XSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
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
                    标签样式
                  </div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
                      this.selectChange(value, font, "XSet");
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
                    colorBg={x_text_color}
                    labelName="颜色"
                    colorClass="hclust-x_text_color-color"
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
                <Panel
                  className="header-new-location-set"
                  key="YSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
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
                    标签样式
                  </div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "YSet");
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
                    colorBg={y_text_color}
                    labelName="颜色"
                    colorClass="hclust-y_text_color-color"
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
                    聚类树图例
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={legend_title2}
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
                      this.inputChange(e.target.value, "legend_title2")
                    }
                  />
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legend_title_size2}
                    familyValue={legend_title_font2}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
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
                    colorBg={legend_title_color2}
                    labelName="颜色"
                    colorClass="hclust-legend_title_color2-color"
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
                    sizeValue={legend_text_size2}
                    familyValue={legend_text_font2}
                    familyArr={font_list_image}
                    sizeArr={fontRange_list}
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
                    colorBg={legend_text_color2}
                    labelName="颜色"
                    colorClass="hclust-legend_text_color2-color"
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

                  <div className={`isShow ${bar === false ? "hide" : ""}`}>
                    <div
                      style={{
                        fontWeight: "bold",
                        color: "rgba(0, 0, 0, 0.6)",
                        marginBottom: 18,
                        marginLeft: 5,
                        marginTop: 5
                      }}
                    >
                      条形图图例
                    </div>
                    <InputAddonComponent
                      labelName="标题"
                      value={legend_title}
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
                        this.inputChange(e.target.value, "legend_title")
                      }
                    />
                    <FontSizeComponent
                      labeltitle="字体"
                      sizeValue={legend_title_size}
                      familyValue={legend_title_font}
                      familyArr={font_list_image}
                      sizeArr={fontRange_list}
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
                      colorBg={legend_title_color}
                      labelName="颜色"
                      colorClass="hclust-legend_title_color-color"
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
                      sizeValue={legend_text_size}
                      familyValue={legend_text_font}
                      familyArr={font_list_image}
                      sizeArr={fontRange_list}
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
                      colorBg={legend_text_color}
                      labelName="颜色"
                      colorClass="hclust-legend_text_color-color"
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
