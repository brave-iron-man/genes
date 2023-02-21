import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import $ from "jquery";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";

import { cloudPlotMsgSuccess, storageFn, columnsData } from "../../utils/utils";
import { gradientColor_second } from "./../../utils/colorsSet";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle,
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";

const { Panel } = Collapse;
let timerInput = null;

const allIntRe = /\d*/;
const chrGapRe = /^(([1-2][0-9]?)?|[1-9]|0|30)$/;
const chrSizeRe = /^(([1-3][0-9]?)?|[1-9]|40)$/;
const ledHeightRe = /^([1-9][0-9]?)?$/;

const collapseChangeArr = [
  {
    type: "chartSet",
    id: "#geneDensity-area-fill-color",
    classColor: "area_fill",
  },
  {
    type: "chartSet",
    id: "#geneDensity-area-border-color",
    classColor: "area_color",
  },
  {
    type: "chromosomeSet",
    id: "#geneDensity-chrname-color",
    classColor: "chr_color",
  },
  {
    type: "legendSet",
    id: "#geneDensity-legend-title-color",
    classColor: "legend_title_color",
  },
  {
    type: "legendSet",
    id: "#geneDensity-legend-text-color",
    classColor: "legend_labels_color",
  },
];

const countbyArr = [
  { name: "百分比", value: "percent" },
  { name: "绝对数", value: "number" },
];

const blurValueObj = {
  window_size: 1000000,
  chr_gap: 5,
  chr_fontsize: 15,
  main_title_fontsize: 25,
  x_title_fontsize: 20,
  axis_label_fontsize: 15,
  legend_title_fontsize: 15,
  legend_labels_fontsize: 13,
  legend_height: 50,
};

export default class GeneDensityPlot extends Component {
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

    window_size: 1000000,
    count_by: "percent",
    color_theme: "Bwr",
    area_fill: "#69CDFF",
    area_color: "#0076C9",
    chr_gap: 5,
    chr_color: "#000000",
    chr_fontsize: 15,
    main_title: "Gene Density",
    main_title_fontsize: 25,
    x_title: "Gene Position",
    x_title_fontsize: 20,
    axis_label_fontsize: 15,
    legend_title: "Density",
    legend_title_color: "#000000",
    legend_title_fontsize: 15,
    legend_labels_color: "#000000",
    legend_labels_fontsize: 13,
    legend_height: 50,
  };

  //   componentDidMount() {
  //     const { state } = this.props.location;
  //     let storageState = sessionStorage.getItem("GeneDensityPlot");
  //     if (state && state.project_id) {
  //       this.sampleFn("preview");
  //       this.resultPreview(state.project_id);
  //       this.setState({
  //         project_id: state.project_id,
  //       });
  //     } else if (storageState) {
  //       this.setState(
  //         {
  //           loading: false,
  //           ...JSON.parse(storageState),
  //         },
  //         () => {
  //           this.collapseChange(this.state.activeKey);
  //         }
  //       );
  //     } else {
  //       this.sampleFn("default");
  //     }
  //   }

  //   componentWillUnmount() {
  //     clearTimeout(timerInput);
  //     sessionStorage.removeItem("GeneDensityPlot");
  //   }

  //   // 示例接口
  //   sampleFn = (type) => {
  //     handleFetchGet(cloudApi.GeneDensityPlot)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           let obj = {};
  //           if (type === "default") {
  //             const tableObj1 = columnsData(data.chr_data);
  //             const tableObj2 = columnsData(data.gene_data);
  //             obj = {
  //               downloadUrl: {
  //                 ...data.sample_data,
  //               },
  //               columns: tableObj1.columns,
  //               dataSource: tableObj1.data,
  //               groupColumns: tableObj2.columns,
  //               groupDataSource: tableObj2.data,
  //               plot_file_path: data.chr_data.data_path,
  //               plot_file_path1: data.gene_data.data_path,
  //               plotImg:
  //                 data.sample_data.png.preview +
  //                 "?random=" +
  //                 new Date().getTime(),
  //             };
  //           }
  //           obj.submitState = 0;
  //           this.setState(obj);
  //         } else {
  //           message.error(data.message);
  //         }
  //       })
  //       .catch((err) => {
  //         message.error("获取数据失败！");
  //       });
  //   };

  //   // 提交分析
  //   submitImg = () => {
  //     const { loading, plot_file_path, plot_file_path1 } = this.state;
  //     if (loading) {
  //       return;
  //     } else if (!plot_file_path && !plot_file_path1) {
  //       message.warning("请上传数据文件！");
  //       return;
  //     }

  //     let params = this.saveArg();

  //     this.setState({
  //       submitState: 2,
  //     });
  //     handleFetchPostJson(cloudApi.GeneDensityPlot, {
  //       chr_data: plot_file_path,
  //       gene_data: plot_file_path1,
  //       plot_param: params,
  //     })
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           history.replace(location.pathname);
  //           cloudPlotMsgSuccess(data.project_id);
  //           this.setState({
  //             submitState: 1,
  //           });
  //         } else {
  //           message.error(data.message);
  //         }
  //         this.setState(
  //           {
  //             loading: false,
  //           },
  //           () => {
  //             if (data.code === 2000) {
  //               this.storageSetItem();
  //             }
  //           }
  //         );
  //       })
  //       .catch((err) => {
  //         message.error("提交失败！");
  //         this.setState({
  //           submitState: 0,
  //           loading: false,
  //         });
  //       });
  //   };

  //   // 更新;
  //   updateFn = () => {
  //     const { project_id, loading } = this.state;
  //     if (!project_id || loading) return;
  //     let params = this.saveArg();

  //     this.setState({
  //       updateState: 1,
  //       updateTxt: "更新中...",
  //     });
  //     handleFetchPut(cloudApi.GeneDensityPlot, {
  //       project_id: project_id,
  //       plot_param: params,
  //     })
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           history.replace(location.pathname);
  //           cloudPlotMsgSuccess(data.project_id);
  //         } else {
  //           message.error(data.message);
  //         }
  //         this.setState(
  //           {
  //             loading: false,
  //             updateState: 2,
  //             updateTxt: "更新绘图",
  //           },
  //           () => {
  //             if (data.code === 2000) {
  //               this.storageSetItem();
  //             }
  //           }
  //         );
  //       })
  //       .catch((err) => {
  //         this.setState({
  //           updateState: 2,
  //           loading: false,
  //           updateTxt: "更新绘图",
  //         });
  //         message.error("更新失败！");
  //       });
  //   };

  //   // 结果预览
  //   resultPreview = (id) => {
  //     handleFetchGet(`${cloudApi.GeneDensityPlot}/${id}`)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           const dataObj = columnsData(data.chr_data);
  //           const dataObj1 = columnsData(data.gene_data);

  //           this.setState(
  //             {
  //               tab: 1,
  //               tab1: 1,
  //               project_id: id,
  //               updateState: 2,
  //               submitState: 1,
  //               downloadUrl: {
  //                 ...data.plot_data,
  //               },

  //               ...data.param_data,
  //               columns: dataObj.columns,
  //               dataSource: dataObj.data,
  //               groupColumns: dataObj1.columns,
  //               groupDataSource: dataObj1.data,
  //               plot_file_path: data.chr_data.path,
  //               plot_file_path1: data.gene_data.path,
  //               plotImg:
  //                 data.plot_data.png.preview + "?random=" + new Date().getTime(),
  //             },
  //             () => {
  //               this.storageSetItem();
  //             }
  //           );
  //         } else {
  //           message.error(data.message);
  //         }
  //       })
  //       .catch((err) => {
  //         message.error("获取失败！");
  //       });
  //   };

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
  stateChange = () => {
    this.setState({
      updateState: 0,
      activeKey: [],
    });
    this.sampleFn("default");
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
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
          columns: obj.columns,
        };
      }
      if (index == 1) {
        states = {
          groupDataSource: obj.data,
          groupColumns: obj.columns,
        };
      }

      this.setState({
        ...states,
        submitState: 0,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
    }
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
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
          [name]: "#" + hex,
        });
        $(el).colpickHide();
      },
    });
  };

  storageSetItem = () => {
    sessionStorage.setItem("GeneDensityPlot", JSON.stringify(this.state));
  };

  // 输入框
  inputChange = (value, name) => {
    if (name === "window_size") {
      if (!allIntRe.test(value)) return;
    } else if (name === "chr_gap" || name === "legend_labels_fontsize") {
      if (!chrGapRe.test(value)) return;
    } else if (
      name === "chr_fontsize" ||
      name === "main_title_fontsize" ||
      name === "x_title_fontsize" ||
      name === "axis_label_fontsize" ||
      name === "legend_title_fontsize"
    ) {
      if (!chrSizeRe.test(value)) return;
    } else if (name === "legend_height") {
      if (!ledHeightRe.test(value)) return;
    }

    this.setState({
      [name]: value,
    });
  };
  onChange = (e) => {
    this.setState({
      value: e.target.value,
    });
  };

  // 输入框失焦
  blurChange = (value, key) => {
    if (key === "window_size") {
      if (
        !(value && allIntRe.test(value) && value <= 10000000 && value >= 50000)
      ) {
        value = blurValueObj[key];
      }
    } else if (key === "chr_gap") {
      if (!(value && chrGapRe.test(value))) {
        value = blurValueObj[key];
      }
    } else if (
      key === "chr_fontsize" ||
      key === "main_title_fontsize" ||
      key === "x_title_fontsize" ||
      key === "axis_label_fontsize" ||
      key === "legend_title_fontsize"
    ) {
      if (!(value && chrSizeRe.test(value) && value > 4)) {
        value = blurValueObj[key];
      }
    } else if (key === "legend_height") {
      if (!(value && ledHeightRe.test(value) && value > 29 && value < 81)) {
        value = blurValueObj[key];
      }
    } else if (key === "legend_labels_fontsize") {
      if (!(value && chrGapRe.test(value) && value > 4)) {
        value = blurValueObj[key];
      }
    }
    this.setState({
      [key]: value,
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    this.setState({
      [name]: value,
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
    let keys = [
      "window_size",
      "chr_gap",
      "chr_fontsize",
      "main_title_fontsize",
      "x_title_fontsize",
      "axis_label_fontsize",
      "legend_title_fontsize",
      "legend_labels_fontsize",
      "legend_height",
    ];
    keys.forEach((item) => {
      obj[item] = Number(other[item]);
    });

    return {
      ...other,
      ...obj,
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

      window_size,
      count_by,
      color_theme,
      area_fill,
      area_color,
      chr_gap,
      chr_color,
      chr_fontsize,
      main_title,
      main_title_fontsize,
      x_title,
      x_title_fontsize,
      axis_label_fontsize,
      legend_title,
      legend_title_color,
      legend_title_fontsize,
      legend_labels_color,
      legend_labels_fontsize,
      legend_height,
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
                <div
                  className="charts"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    height: "100%",
                    overflow: "auto",
                  }}
                >
                  <Spin tip="正在加载中..." spinning={loading}>
                    <Zmage
                      src={plotImg}
                      style={{
                        width: "50%",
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
              uploadFileTile={["染色体文件", "基因文件"]}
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
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="窗口大小"
                    value={window_size}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[50000-10000000],默认值1000000"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "window_size")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "window_size")
                    }
                  />
                  <RadioWordwrap
                    value={count_by}
                    labelName="统计方式"
                    radioArr={countbyArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 10,
                    }}
                    radioGroupSubStyle={{
                      marginBottom: 10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "count_by")
                    }
                  />
                  <div
                    style={{
                      fontWeight: 700,
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 12,
                    }}
                  >
                    颜色设置
                  </div>
                  <SelectIconColumnStyle
                    value={color_theme}
                    labelName="热图颜色"
                    colorsArr={gradientColor_second}
                    selectChartChange={(value) =>
                      this.selectChange(value, "color_theme")
                    }
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 24,
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 16,
                    }}
                    labelNameStyle={{
                      marginRight: 30,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={area_fill}
                    labelName="密度图填充色"
                    colorClass="geneDensity-area-fill-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                  <CustomColorComponent
                    colorBg={area_color}
                    labelName="密度图边框色"
                    colorClass="geneDensity-area-border-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    文本样式
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入图表的主标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />
                  <InputAddonComponent
                    labelName="字号"
                    value={main_title_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 10,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-40],默认值25"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "main_title_fontsize")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="XSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="标题"
                    value={x_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入X轴标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title")
                    }
                  />
                  <InputAddonComponent
                    labelName="标题字号"
                    value={x_title_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-40],默认值20"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "x_title_fontsize")
                    }
                  />
                  <InputAddonComponent
                    labelName="标签字号"
                    value={axis_label_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 10,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-40],默认值15"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "axis_label_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "axis_label_fontsize")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="YSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="间距"
                    value={chr_gap}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[0-30],默认值5"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "chr_gap")
                    }
                    onBlur={(e) => this.blurChange(e.target.value, "chr_gap")}
                  />
                  <CustomColorComponent
                    colorBg={chr_color}
                    labelName="名称颜色"
                    colorClass="geneDensity-chrname-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                  <InputAddonComponent
                    labelName="名称字号"
                    value={chr_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 10,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-40],默认值15"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "chr_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "chr_fontsize")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="legendSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图例设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="图例长度"
                    value={legend_height}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[30-80],默认值50"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "legend_height")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "legend_height")
                    }
                  />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    图例标题
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={legend_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入图例标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "legend_title")
                    }
                  />
                  <InputAddonComponent
                    labelName="字号"
                    value={legend_title_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-40],默认值15"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "legend_title_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "legend_title_fontsize")
                    }
                  />
                  <CustomColorComponent
                    colorBg={legend_title_color}
                    labelName="颜色"
                    colorClass="geneDensity-legend-title-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5,
                      marginTop: 5,
                    }}
                  >
                    标签样式
                  </div>
                  <InputAddonComponent
                    labelName="字号"
                    value={legend_labels_fontsize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 10,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[5-30],默认值13"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "legend_labels_fontsize")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "legend_labels_fontsize")
                    }
                  />
                  <CustomColorComponent
                    colorBg={legend_labels_color}
                    labelName="颜色"
                    colorClass="geneDensity-legend-text-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff",
                    }}
                  />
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
