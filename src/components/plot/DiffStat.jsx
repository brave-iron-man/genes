import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import {
  SelectNode,
  RelationModal,
  SelectComponent,
  TooltipComponent,
  SingleCheckbox,
  FontSizeComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
  TitleModalComponent,
  TagModalComponent,
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle,
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  gradientColor_second,
} from "./../../utils/colorsSet";
import {
  font_list,
  font_list_image,
  fontsize_list,
  rotate_common_list,
} from "../../utils/commonData";
import { history } from "../../App"; //忘记这个会导致提交失败
import $ from "jquery";

const { Panel } = Collapse;
let timerInput = null;

const showText = {
  TRUE: true,
  FALSE: false,
};

const showTextReverse = {
  true: "TRUE",
  false: "FALSE",
};

const dunnArr = [
  {
    name: "是",
    value: true,
  },
  {
    name: "否",
    value: false,
  },
];
const posthocMmethodArr = ["dunn", "Nemenyi", "Conover-iman", "Steel_dwass"];

const testmethodsArr = [
  { name: "系统推荐", value: "auto" },
  { name: "Wilcoxon test", value: "Wilcoxon test" },
  { name: "Student's test", value: "Student's test" },
];
const testmethodsArr2 = [
  { name: "系统推荐", value: "auto" },
  { name: "Kruskal-Wallis test", value: "Kruskal-Wallis test" },
  { name: "ANOVA", value: "ANOVA" },
];
const adjustMethodArr = [
  "holm",
  "hochberg",
  "hommel",
  "bonferroni",
  "BH",
  "BY",
  "fdr",
  "none",
];
const transformArr = [
  { name: "log10", value: "log10" },
  { name: "log2", value: "log2" },
  { name: "无处理", value: "none" },
];
let states = {
  download_url: [],
  img_url: "",
  plot_data: [],
  table_data: {},
  tableData: {},
  analysis_data: {},
  submit_state: false,
  update_state: false,

  color_name: "NPG",
  plot_type: "boxplot_violin",
  add_grid: "TRUE",
  box_height: 80,

  test_method: "auto",
  test_method2: "auto",
  abundance: "PPM",
  abundance2: "RC",
  freq: 0.3,
  transform: "log10",
  level: "species",
  process: "sample",
  dunn: true,
  posthoc_method: "dunn",
  adjust_method: "BH",
  filter_pvalue: 1,
  delUnanno: true,
  topN: 10,

  main_title: "",
  main_title_font: "serif",
  main_title_color: "#000000",
  main_title_size: 12,

  x_title1: "",
  x_title2: "",
  x_title3: "P-value",
  x_title_size: 14,
  x_title_font: "serif",
  x_title_color: "#000000",
  x_text_font: "serif",
  x_text_size: 10,
  x_text_color: "#000000",
  x_text_rotate: 90,

  y_title: "",
  y_title_size: 12,
  y_title_font: "serif",
  y_title_color: "#000000",
  y_text_font: "serif",
  y_text_size: 12,
  y_text_color: "#000000",
  y_text_rotate: 45,

  legend_title: "",
  legend_title_size: 12,
  legend_title_font: "serif",
  legend_title_color: "#000000",
  legend_text_font: "serif",
  legend_text_size: 12,
  legend_text_color: "#000000",
};
export default class DiffStat extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",
    updateTxt: "更新绘图",
    tableVisible: false,

    ...JSON.parse(JSON.stringify(states)),
  };
  componentDidMount() {
    // const { state } = this.props.location;
    // if (state && state.project_id) {
    //   this.sampleFn("preview");
    //   this.resultPreview(state.project_id);
    //   this.setState({
    //     project_id: state.project_id,
    //   });
    // } else if (sessionStorage.getItem("DiffStat")) {
    //   this.setState({
    //     loading: false,
    //     ...JSON.parse(sessionStorage.getItem("DiffStat")),
    //     tableVisible: false,
    //   });
    // } else {
    //    this.sampleFn("default");
    // }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("DiffStat");
  }

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表展开折叠
  collapseChange = (key, type) => {
    if (type === "parent") {
      this.setState({
        activeKey: key,
      });
    }
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#XSet-title-label-color",
          "XSet",
          "x_title_color"
        );
      });
    }
    // if (key.includes("neheatmapSet")) {
    //   this.setState({}, () => {
    //     this.bindColpickMethods(
    //       "#netheatSet-linklabel-color",
    //       "neheatmapSet",
    //       "link_label_color"
    //     );
    //   });
    // }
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
  //   sampleFn = (type) => {
  //     handleFetchGet(cloudApi.DiffStat)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           let obj = {};
  //           if (type === "default") {
  //             let specSelect = [
  //               {
  //                 group: "node",
  //                 checked: true,
  //                 children: [],
  //               },
  //             ];
  //             let specSelectList = [];
  //             data.spec_data_colnames.forEach((item) => {
  //               specSelectList.push({
  //                 label: item,
  //                 checked: false,
  //               });
  //               specSelect[0].children.push({
  //                 label: item,
  //               });
  //             });
  //             const tableObj1 = columnsData(data.spec_data);
  //             const tableObj2 = columnsData(data.env_data);
  //             obj = {
  //               specSelect,
  //               specSelectList,
  //               downloadUrl: {
  //                 ...data.sample_data,
  //               },
  //               columns: tableObj1.columns,
  //               dataSource: tableObj1.data,
  //               groupColumns: tableObj2.columns,
  //               groupDataSource: tableObj2.data,
  //               plot_file_path: data.spec_data.data_path,
  //               plot_file_path1: data.env_data.data_path,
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

  // 结果预览
  //   resultPreview = (id) => {
  //     handleFetchGet(`${cloudApi.DiffStat}/${id}`)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           const dataObj = columnsData(data.env_file);
  //           const dataObj1 = columnsData(data.spec_file);

  //           this.setState(
  //             {
  //               tab: 1,
  //               tab1: 1,
  //               project_id: id,
  //               updateState: 2,
  //               submitState: 1,
  //               // activeKey:["heatSet"], 展开一级分组
  //               downloadUrl: {
  //                 ...data.plot_data,
  //               },

  //               ...data.param_data,
  //               columns: dataObj.columns,
  //               dataSource: dataObj.data,
  //               groupColumns: dataObj1.columns,
  //               groupDataSource: dataObj1.data,
  //               plot_file_path: data.spec_file.path,
  //               plot_file_path1: data.env_file.path,
  //               plotImg:
  //                 data.plot_data.png.preview + "?random=" + new Date().getTime(),
  //             },
  //             () => {
  //               sessionStorage.setItem("DiffStat", JSON.stringify(this.state));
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

  // 提交分析
  //   submitImg = () => {
  //     const { loading, plot_file_path, plot_file_path1 } = this.state;
  //     if (loading) {
  //       return;
  //     } else if (!plot_file_path) {
  //       message.warning("请上传数据文件！");
  //       return;
  //     }

  //     let params = this.saveArg();

  //     this.setState({
  //       submitState: 2,
  //     });
  //     handleFetchPostJson(cloudApi.DiffStat, {
  //       spec_file: plot_file_path,
  //       env_file: plot_file_path1,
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
  //               sessionStorage.setItem("DiffStat", JSON.stringify(this.state));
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

  // 更新
  //   updateFn = () => {
  //     const { project_id, loading } = this.state;
  //     if (!project_id || loading) return;
  //     let params = this.saveArg();
  //     if (!params.spec_select.length) {
  //       message.warning("关联节点至少选中一个！");
  //       return;
  //     }

  //     this.setState({
  //       updateState: 1,
  //       updateTxt: "更新中...",
  //     });
  //     handleFetchPut(cloudApi.DiffStat, {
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
  //               sessionStorage.setItem("DiffStat", JSON.stringify(this.state));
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

  // 下载
  //   downloadButton = (type) => {
  //     let { downloadUrl } = this.state;
  //     if (!downloadUrl[type]) {
  //       message.warning("暂无数据！");
  //       return;
  //     }
  //     location.href = downloadUrl[type].down_url;
  //   };

  onChange = (e) => {
    console.log("radio checked", e.target.value);
    this.setState({
      value: e.target.value,
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    if (
      name === "add_grid" ||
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

  clickChange = (key, value, type, inputValue) => {
    console.log(key, value, type);
    let obj = {};
    let { specSelect, specSelectList } = this.state;

    if (type === "specSelect" || type === "specSelectList") {
      this.state[type][key].checked = !value;
      obj[type] = this.state[type];
    } else if (key === "del") {
      specSelect = specSelect.filter((item) => item.checked === false);
      obj.specSelect = specSelect;
    } else if (key === "plus") {
      obj.relationVisible = true;
    } else if (key === "relationVisible") {
      obj[key] = value;
      if (type === "ok") {
        let arr = specSelectList.filter((item) => item.checked === true);
        console.log(arr);
        console.log(specSelect);
        specSelect.push({
          group: inputValue,
          checked: true,
          children: arr,
        });
        obj.specSelect = specSelect;
      }
      specSelectList.forEach((item) => {
        item.checked = false;
      });
      obj.specSelectList = specSelectList;
    }
    this.setState(obj);
  };

  inputChange = (value, name) => {
    if (name === "sig_thres_size") {
      if (!sigthressizeRe.test(value)) return;
    } else if (name === "axis_label_size") {
      if (!axislabelsizeRe.test(value)) return;
    } else if (name === "diag_label_size") {
      if (!axislabelsizeRe.test(value)) return;
    } else if (name === "link_label_size") {
      if (!axislabelsizeRe.test(value)) return;
    } else if (name === "link_size_min" || name === "link_size_max") {
      if (!linksizeRe.test(value)) return;
    } else if (name === "diag_label_angle") {
      if (!diagangleRe.test(value)) return;
    }
    this.setState({
      [name]: value,
    });
  };

  blurChange = (value, key) => {
    console.log(value, key);
    if (key === "sig_thres_size") {
      if (!(value && sigthressizeRe.test(value))) {
        value = blurValueObj[key];
      }
    } else if (
      key === "axis_label_size" &&
      !(value && axislabelsizeRe.test(value) && value > 4)
    ) {
      value = blurValueObj[key];
    } else if (
      key === "diag_label_size" &&
      !(value && axislabelsizeRe.test(value) && value > 4)
    ) {
      value = blurValueObj[key];
    } else if (
      key === "link_label_size" &&
      !(value && axislabelsizeRe.test(value) && value > 4)
    ) {
      value = blurValueObj[key];
    } else if (
      (key === "link_size_min" || key === "link_size_max") &&
      !(value && linksizeRe.test(value) && value >= 0.5 && value <= 10)
    ) {
      value = blurValueObj[key];
    } else if (
      key === "diag_label_angle" &&
      !(value && diagangleRe.test(value) && -90 <= value && value <= 90)
    ) {
      value = blurValueObj[key];
    }
    this.setState({
      [key]: value,
    });
  };

  chartElementChange = (value, key, param_name) => {
    let state = this.state;
    state[key] = value;
    if (key == "color") {
      state[param_name].color_list = dispersedColorList[value];
    }
    this.forceUpdate();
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

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plotImg,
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
      uploadState1,
      activeKey,
      activeKey1,

      ...other
    } = this.state;
    let spec_select = [];
    let arr = other.specSelect.filter((item) => item.checked === true);
    arr.forEach((item) => {
      let obj = {
        name: item.group,
        values: [],
      };
      item.children.forEach((value) => {
        obj.values.push(value.label);
      });
      spec_select.push(obj);
    });

    let obj = {};
    let keys = [
      "sig_thres_size",
      "axis_label_size",
      "diag_label_size",
      "diag_label_angle",
      "link_size_min",
      "link_size_max",
      "link_label_size",
    ];
    keys.forEach((item) => {
      obj[item] = Number(other[item]);
    });

    return {
      ...other,
      ...obj,
      spec_select,
    };
  };

  callBackFile = (obj, type, index, originData) => {
    let number = index >= 1 ? index : "";
    if (type == obj) {
      this.sampleFn("default");
    } else {
      let states = {};
      // this.setState({
      //   submitState: 0,
      //   [`plot_file_path${number}`]: obj.file_save_path,
      // });

      let specSelect = [
        {
          group: "node",
          checked: true,
          children: [],
        },
      ];
      let specSelectList = [];
      obj.columns.slice(1).forEach((item) => {
        specSelectList.push({
          label: item.title,
          checked: false,
        });
        specSelect[0].children.push({
          label: item.title,
        });
      });

      if (index == 0) {
        states = {
          specSelect,
          specSelectList,
          dataSource: obj.data,
          columns: obj.columns,
        };
        // this.setState({
        //   dataSource: obj.data,
        //   columns: obj.columns,
        // });
      }
      if (index == 1) {
        states = {
          groupDataSource: obj.data,
          groupColumns: obj.columns,
        };
        // this.setState({
        //   groupDataSource: obj.data,
        //   groupColumns: obj.columns,
        // });
      }

      this.setState({
        ...states,
        submitState: 0,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
    }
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
      specSelect,
      specSelectList,
      relationVisible,

      groupDataSource,
      dataSource,
      columns,
      groupColumns,

      color_name,
      box_height,
      add_grid,
      dunn,
      posthoc_method,
      test_method,
      test_method2,
      adjust_method,
      filter_pvalue,
      transform,
      main_title_font,
      main_title_color,
      main_title_size,
      main_title,
      x_title1,
      x_title2,
      x_title3,
      x_title_size,
      x_title_font,
      x_text_font,
      x_text_size,
      x_text_color,
      x_text_rotate,
      x_title_color,
      y_title,
      y_title_size,
      y_title_font,
      y_title_color,
      y_text_font,
      y_text_size,
      y_text_color,
      y_text_rotate,
      legend_title,
      legend_title_size,
      legend_title_font,
      legend_title_color,
      legend_text_font,
      legend_text_size,
      legend_text_color,
      project_id,
      activeKey,
      activeKey1,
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

            {/* <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack,
              }}
            /> */}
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
                {/* <Spin
                  tip="正在加载中..."
                  spinning={loading}
                  wrapperClassName="spin-loading-lollipop"
                >
                  <Zmage
                    src={plotImg}
                    style={{
                      width: "59%",
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin> */}
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}

            {/* <ReconstructionMultipleUploadComponent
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
            /> */}

            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                // activeKey={activeKey}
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
                  <SelectIconColumnStyle
                    value={color_name}
                    labelName="图表颜色"
                    colorsArr={discreteColors_first}
                    selectChartChange={(value) =>
                      this.selectChange(value, "color_name")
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
                      marginRight: 15,
                    }}
                  />
                  {/* <MultiCheckedIconOtherComponent
                        labelName="图表类型"
                        iconArr={heatmapArr}
                        checkedValue={heatmap_location}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          minWidth: 86,
                          marginRight: 15,
                        }}
                        iconStyle={{
                          fontSize: 34,
                        }}
                        iconContainerStyle={{
                          marginBottom: 20,
                          marginRight: 15,
                          marginTop: 20,
                        }}
                        multiCheckedIconStyle={{
                          paddingLeft: 35,
                          marginTop: 0,
                          marginBottom: 0,
                          alignItems: "center",
                        }}
                        multiChange={(value, index) =>
                          this.selectChange(value, "heatmap_location")
                        }
                      /> */}
                  <InputAddonComponent
                    labelName="面板高度"
                    value={box_height}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围[1-200],默认值80"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "box_height")
                    }
                    //   onBlur={(e) =>
                    //     this.blurChange(e.target.value, "box_height")
                    //   }
                  />
                  <SingleCheckbox
                    labelName="网格线"
                    checkedName="添加"
                    checked={showText[add_grid]}
                    labelNameStyle={{
                      marginRight: 3,
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25,
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "add_grid")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="dataSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="数据设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <RadioWordwrap
                    value={dunn}
                    labelName="事后检验"
                    radioArr={dunnArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) => this.selectChange(value, "dunn")}
                  />
                  <SelectComponent
                    labelName="事后检验方法"
                    value={posthoc_method}
                    selectArr={posthocMmethodArr}
                    selectChange={(value) =>
                      this.selectChange(value, "posthoc_method")
                    }
                    selectStyle={{
                      marginLeft: 0,
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 5,
                    }}
                    labelNameStyle={{
                      marginRight: 20,
                    }}
                  />
                  <RadioWordwrap
                    value={test_method}
                    labelName="检验比较方法"
                    radioArr={testmethodsArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "test_method")
                    }
                  />
                  <RadioWordwrap
                    value={test_method2}
                    labelName="检验比较方法"
                    radioArr={testmethodsArr2}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "test_method2")
                    }
                  />
                  <SelectComponent
                    labelName="事后检验方法"
                    value={adjust_method}
                    selectArr={adjustMethodArr}
                    selectChange={(value) =>
                      this.selectChange(value, "adjust_method")
                    }
                    selectStyle={{
                      marginLeft: 0,
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 5,
                    }}
                    labelNameStyle={{
                      marginRight: 20,
                    }}
                  />
                  <InputAddonComponent
                    labelName="显著性水平"
                    value={filter_pvalue}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 17,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="取值范围(0-1],默认值1"
                    //   onChange={(e) =>
                    //     this.inputChange(e.target.value, "filter_pvalue")
                    //   }
                    //   onBlur={(e) =>
                    //     this.blurChange(e.target.value, "filter_pvalue")
                    //   }
                  />
                  <RadioWordwrap
                    value={transform}
                    labelName="单位转换"
                    radioArr={transformArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "transform")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="主题设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <TitleModalComponent
                    {...{
                      isImg: true,
                      bg_color: main_title_color,
                      color_button: "theme-color",
                      key_title: "main_title",
                      key_title_font: "main_title_font",
                      key_title_size: "main_title_size",
                      key_title_color: "main_title_color",
                      title_font: main_title_font,
                      title_size: main_title_size,
                      inputValue: main_title,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "themeParam");
                      },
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
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="左图"
                    value={x_title1}
                    inputAddonStyle={{
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入盒形图的标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title1")
                    }
                    //   onBlur={(e) =>
                    //     this.blurChange(e.target.value, "box_height")
                    //   }
                  />
                  <InputAddonComponent
                    labelName="中图"
                    value={x_title2}
                    inputAddonStyle={{
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入事后检验图的标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title1")
                    }
                    //   onBlur={(e) =>
                    //     this.blurChange(e.target.value, "box_height")
                    //   }
                  />
                  <InputAddonComponent
                    labelName="右图"
                    value={x_title3}
                    inputAddonStyle={{
                      marginTop: 15,
                      marginBottom: 25,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 2,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入P值图的标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title1")
                    }
                    //   onBlur={(e) =>
                    //     this.blurChange(e.target.value, "box_height")
                    //   }
                  />
                  <div
                    style={{
                      fontWeight: 700,
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 24,
                    }}
                  >
                    标题样式
                  </div>
                  <FontSizeComponent
                    labeltitle="标题样式"
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    familyArr={font_list_image}
                    sizeArr={fontsize_list}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "netlegendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                    }}
                    labelNameOtherStyle={{
                      paddingTop: 4,
                      display: "block",
                      width: 80,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 0,
                      width: 130,
                      marginRight: 10,
                      marginBottom: 20,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_title_color}
                    labelName="颜色"
                    colorClass="XSet-title-label-color"
                    customColorStyle={{
                      marginTop: 0,
                      paddingLeft: 0,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 5,
                      background: "#fff",
                    }}
                  />
                  <TagModalComponent
                    {...{
                      isImg: true,
                      color_button: "x-text-color",
                      key_text_font: "x_text_font",
                      key_text_size: "x_text_size",
                      key_text_color: "x_text_color",
                      bg_color: x_text_color,
                      text_font: x_text_font,
                      text_size: x_text_size,
                      key_text_rotate: "x_text_rotate",
                      text_rotate: x_text_rotate,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "xaxisParam");
                      },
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
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <TitleModalComponent
                    {...{
                      isImg: true,
                      bg_color: y_title_color,
                      color_button: "y-title-color",
                      key_title: "y_title",
                      key_title_font: "y_title_font",
                      key_title_size: "y_title_size",
                      key_title_color: "y_title_color",
                      title_font: y_title_font,
                      title_size: y_title_size,
                      inputValue: y_title,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "yaxisParam");
                      },
                    }}
                  />
                  <TagModalComponent
                    {...{
                      isImg: true,
                      bg_color: y_text_color,
                      color_button: "y-text-color",
                      key_text_font: "y_text_font",
                      key_text_size: "y_text_size",
                      key_text_color: "y_text_color",
                      text_font: y_text_font,
                      text_size: y_text_size,
                      key_text_rotate: "y_text_rotate",
                      text_rotate: y_text_rotate,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "yaxisParam");
                      },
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
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <TitleModalComponent
                    {...{
                      isImg: true,
                      bg_color: legend_title_color,
                      color_button: "legend-title-color",
                      key_title: "legend_title",
                      key_title_font: "legend_title_font",
                      key_title_size: "legend_title_size",
                      key_title_color: "legend_title_color",
                      title_font: legend_title_font,
                      title_size: legend_title_size,
                      inputValue: legend_title,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "legendParam");
                      },
                    }}
                  />
                  <TagModalComponent
                    {...{
                      isImg: true,
                      bg_color: legend_text_color,
                      color_button: "legend-text-color",
                      key_text_font: "legend_text_font",
                      key_text_size: "legend_text_size",
                      key_text_color: "legend_text_color",
                      text_font: legend_text_font,
                      text_size: legend_text_size,
                      chartElementChange: (value, key) => {
                        this.chartElementChange(value, key, "legendParam");
                      },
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
