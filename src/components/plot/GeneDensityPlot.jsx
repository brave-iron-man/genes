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
} from "./../../utils/colorsSet";
import {
  font_list,
  font_list_image,
  fontsize_list,
  rotate_common_list,
} from "../../utils/commonData";
import { history } from "../../App";
import $ from "jquery";

const { Panel } = Collapse;

const allIntRe = /\d*/;

const blurValueObj = {
  window_size: 1000000,
  filter_pvalue: 1,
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
    tableVisible: false,
    columns: [],
    dataSource: [],
    groupColumns: [],
    groupDataSource: [],
    plot_data: [],

    window_size: 1000000,

    // ...JSON.parse(JSON.stringify(states)),
  };
  //   componentDidMount() {
  //     const { state } = this.props.location;
  //     if (state && state.project_id) {
  //       this.sampleFn("preview");
  //       this.resultPreview(state.project_id);
  //       this.setState({
  //         project_id: state.project_id,
  //       });
  //     } else if (sessionStorage.getItem("GeneDensityPlot")) {
  //       this.setState({
  //         loading: false,
  //         ...JSON.parse(sessionStorage.getItem("GeneDensityPlot")),
  //         tableVisible: false,
  //       });
  //     } else {
  //       this.sampleFn("default");
  //     }
  //   }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("GeneDensityPlot");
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
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#XSet-title-label-color",
          "XSet",
          "x_title_color"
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

  //   // 示例接口
  //   sampleFn = (type) => {
  //     handleFetchGet(cloudApi.GeneDensityPlot)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           let obj = {};
  //           if (type === "default") {
  //             const tableObj1 = columnsData(data.input);
  //             const tableObj2 = columnsData(data.map);
  //             obj = {
  //               downloadUrl: {
  //                 ...data.sample_data,
  //               },
  //               columns: tableObj1.columns,
  //               dataSource: tableObj1.data,
  //               groupColumns: tableObj2.columns,
  //               groupDataSource: tableObj2.data,
  //               plot_file_path: data.input.data_path,
  //               plot_file_path1: data.map.data_path,
  //               groupsLen: data.groups.length,
  //               dunn: data.groups.length > 2 ? true : false,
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
  //     const { loading, plot_file_path, plot_file_path1, groups } = this.state;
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
  //       input: plot_file_path,
  //       map: plot_file_path1,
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
  //               sessionStorage.setItem(
  //                 "GeneDensityPlot",
  //                 JSON.stringify(this.state)
  //               );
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

  //   // 结果预览
  //   resultPreview = (id) => {
  //     handleFetchGet(`${cloudApi.GeneDensityPlot}/${id}`)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           console.log(123456);
  //           const dataObj = columnsData(data.input);
  //           const dataObj1 = columnsData(data.map);

  //           this.setState(
  //             {
  //               tab: 1,
  //               tab1: 1,
  //               project_id: id,
  //               updateState: 2,
  //               submitState: 1,
  //               groupsLen: data.groups.length,
  //               downloadUrl: {
  //                 ...data.plot_data,
  //               },

  //               ...data.param_data,
  //               columns: dataObj.columns,
  //               dataSource: dataObj.data,
  //               groupColumns: dataObj1.columns,
  //               groupDataSource: dataObj1.data,
  //               plot_file_path: data.input.path,
  //               plot_file_path1: data.map.path,
  //               dunn: data.groups.length > 2 ? true : false,
  //               plotImg:
  //                 data.plot_data.png.preview + "?random=" + new Date().getTime(),
  //             },
  //             () => {
  //               console.log(this.state);
  //               sessionStorage.setItem(
  //                 "GeneDensityPlot",
  //                 JSON.stringify(this.state)
  //               );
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
  //               sessionStorage.setItem(
  //                 "GeneDensityPlot",
  //                 JSON.stringify(this.state)
  //               );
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
  downloadButton = (type) => {
    let { downloadUrl } = this.state;

    if (!downloadUrl[type] || !downloadUrl[type].down_url) {
      message.warning(type === "result_zip" ? "请重新提交绘图" : "暂无数据！");
      return;
    }
    location.href = downloadUrl[type].down_url;
  };

  onChange = (e) => {
    this.setState({
      value: e.target.value,
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    const { dunn, groupsLen } = this.state;
    // console.log(dunn, groupsLen);
    // let obj = {};
    // obj[name] = value;
    // if (name === "plot_file_path1") {
    //   obj.submitState = 0;
    // }
    this.setState({
      // ...obj,
      [name]: value,
      // dunn: groupsLen <= 2 ? false : true,
    });
  };

  inputChange = (value, name) => {
    if (name === "window_size") {
      console.log(123456);
      if (!allIntRe.test(value)) return;
    }
    // else if (name === "filter_pvalue") {
    //   if (!filterRe.test(value)) return;
    // }
    this.setState({
      [name]: value,
    });
  };

  blurChange = (value, key) => {
    console.log(value, key);
    if (key === "window_size") {
      if (!(value && allIntRe.test(value))) {
        value = blurValueObj[key];
      }
    } else if (key === "filter_pvalue") {
      if (!(value && filterRe.test(value) && value <= 1 && value > 0)) {
        value = blurValueObj[key];
      }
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
      plot_file_path1,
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
      groupsLen,
      plot_data,
      test_method,
      test_method2,

      ...other
    } = this.state;

    let obj = {};
    let keys = ["box_height", "filter_pvalue"];
    keys.forEach((item) => {
      obj[item] = Number(other[item]);
    });

    return {
      ...other,
      ...obj,
      test_method: other.dunn ? test_method2 : test_method,
    };
  };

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

      color_name,
      window_size,
      add_grid,
      plot_type,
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
      groupsLen,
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
              //   downloadArr={downloadArr}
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
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
