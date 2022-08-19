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
import { storageFn, columnsData } from "../../utils/utils";
import {
  SelectNode,
  RelationModal,
  SelectComponent,
  TooltipComponent,
  SingleCheckbox,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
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
import { history } from "../../App"; //忘记这个会导致提交失败
import $ from "jquery";

const { Panel } = Collapse;
let timerInput = null;

const clusteringdArr = [
  {
    name: "manhattan",
    value: "manhattan",
  },
  {
    name: "euclidean",
    value: "euclidean",
  },
  {
    name: "canberra",
    value: "canberra",
  },
];
export default class CirHeatmap extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path2: "",
    plot_file_path3: "",
    updateTxt: "更新绘图",
    tableVisible: false,
    multiTableActive: 0,

    columns: [],
    dataSource: [],
    columns2: [],
    dataSource2: [],
    columns3: [],
    dataSource3: [],

    plotImg: "",
    downloadUrl: {},

    specSelect: [],
    specSelectList: [],
    relationVisible: false,

    activeKey: [],
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("TrendAnalysis")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("TrendAnalysis")),
        tableVisible: false,
      });
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("TrendAnalysis");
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
    if (key.includes("heatSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-heatmap-border-color",
          "heatSet",
          "heatmap_grid_color"
        );
        this.bindColpickMethods(
          "#heatSet-nethtat-label-color",
          "heatSet",
          "sig_thres_color"
        );
        this.bindColpickMethods(
          "#netheatSet-label-color",
          "heatSet",
          "axis_label_color"
        );
        this.bindColpickMethods(
          "#netheatSet-diaglabel-color",
          "heatSet",
          "diag_label_color"
        );
      });
    }
    if (key.includes("neheatmapSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#netheatSet-linklabel-color",
          "neheatmapSet",
          "link_label_color"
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
    handleFetchGet(cloudApi.TrendAnalysis)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj1 = columnsData(data.fpkm);
            const tableObj2 = columnsData(data.map);
            const tableObj3 = columnsData(data.list);
            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj1.columns,
              dataSource: tableObj1.data,
              columns2: tableObj2.columns,
              dataSource2: tableObj2.data,
              columns3: tableObj3.columns,
              dataSource3: tableObj3.data,
              plot_file_path: data.fpkm.data_path,
              plot_file_path2: data.map.data_path,
              plot_file_path3: data.list.data_path,
              plotImg:
                data.sample_data.png.preview +
                "?random=" +
                new Date().getTime(),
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

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.TrendAnalysis}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.env_file);
          const dataObj1 = columnsData(data.spec_file);

          this.setState(
            {
              tab: 1,
              tab1: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data,
              },

              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              columns2: dataObj1.columns,
              dataSource2: dataObj1.data,
              plot_file_path: data.env_file.path,
              plot_file_path2: data.spec_file.data_path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
            },
            () => {
              sessionStorage.setItem(
                "TrendAnalysis",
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
    const { loading, plot_file_path, plot_file_path1, plot_file_path2 } =
      this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    let params = this.saveArg();
    if (!params.spec_select.length) {
      message.warning("关联节点至少选中一个！");
      return;
    }

    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.TrendAnalysis, {
      spec_file: plot_file_path,
      env_file: plot_file_path2,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          this.setState({
            submitState: 1,
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "TrendAnalysis",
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
    if (!params.spec_select.length) {
      message.warning("关联节点至少选中一个！");
      return;
    }

    this.setState({
      updateState: 1,
      updateTxt: "更新中...",
    });
    handleFetchPut(cloudApi.TrendAnalysis, {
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
                "TrendAnalysis",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          updateState: 2,
          loading: false,
          updateTxt: "更新绘图",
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

  onChange = (e) => {
    console.log("radio checked", e.target.value);
    this.setState({
      value: e.target.value,
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    console.log(value, name);
    let obj = {};
    if (
      name === "env_scale" ||
      name === "heatmap_coloronly" ||
      name === "show_axis_label" ||
      name === "show_diag_label" ||
      name === "show_link_label" ||
      name === "show_legend"
    ) {
      obj[name] = showTextReverse[value];
    } else {
      obj[name] = value;
      if (name === "plot_file_path2") {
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

  stateChange = () => {
    this.sampleFn("default");
    this.setState({
      updateState: 0,
      activeKey: [],
    });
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
      columns2,
      dataSource2,
      uploadState1,
      activeKey,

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

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
      // if (index == 0) {
      //     this.setState({
      //         dataSource: obj.data,
      //         columns: obj.columns,

      //     });
      // }
      // if (index == 1) {
      //     this.setState({
      //         dataSource2: obj.data,
      //         columns2: obj.columns,
      //     });
      // }
    }
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      plot_file_path,
      plot_file_path2,
      plot_file_path3,
      plotImg,
      updateTxt,
      submitState,
      specSelect,
      specSelectList,
      relationVisible,

      dataSource3,
      dataSource2,
      dataSource,
      columns,
      columns2,
      columns3,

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
                  height: "100%",
                  textAlign: "center",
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
                      width: "57%",
                    }}
                    className="pcii-diagram-zmage"
                  />
                </Spin>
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
              uploadFileTile={["数据文件", "分组文件", "GeneList"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              plot_file_path2={plot_file_path2}
              plot_file_path3={plot_file_path3}
              columns={columns}
              data={dataSource}
              columns2={columns2}
              data2={dataSource2}
              columns3={columns3}
              data3={dataSource3}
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
                  key="dataSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="数据设置" status={updateState} />
                  }
                  // disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* <SelectComponent
                    labelName="聚类算法"
                    value={clustering_distance}
                    selectArr={clusteringdArr}
                    selectChange={(value) =>
                      this.selectChange(value, "clustering_distance")
                    }
                    selectStyle={{
                      marginLeft: 15,
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 0,
                    }}
                    labelNameStyle={{
                      marginRight: 30,
                    }}
                  /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
