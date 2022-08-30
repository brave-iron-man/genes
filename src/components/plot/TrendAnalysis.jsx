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
  LineStyleComponent,
  SingleCheckbox,
  FontSizeComponent,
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

const subclusterRe = /^(([1][0-9]?)|[1-9]|20)?$/;
const xangleRe = /^(\d|[0-3]\d{1,2})?$/;

const clusteringdArr = [
  {
    name: "complete",
    value: "complete",
  },
  {
    name: "average",
    value: "average",
  },
  {
    name: "single",
    value: "single",
  },
];
const distanceArr = [
  {
    name: "euclidean",
    value: "euclidean",
  },
  {
    name: "manhattan",
    value: "manhattan",
  },
];
const blurValueObj = {
  subcluster: 9,
  xangle: 90,
};
const scaleArr = [
  {
    name: "none",
    value: "none",
  },
  {
    name: "log10",
    value: "log10",
  },
  {
    name: "row",
    value: "row",
  },
];
const dataproArr = [
  {
    name: "是",
    value: "T",
  },
  {
    name: "否",
    value: "F",
  },
];

const imageArr = [
  { img: "straigh_line", value: "solid" },
  { img: "short_straight_line", value: "dashed" },
  { img: "point", value: "dotted" },
  { img: "dash_dot", value: "dotdash" },
  { img: "long_dash", value: "longdash" },
];
const lineShapeArr = [];
imageArr.forEach((item) => {
  let obj = {};
  obj.img = require(`../../image/${item.img}.png`);
  obj.value = item.value;
  lineShapeArr.push(obj);
});
const familyArr = [
  {
    name: "Arial",
    value: "Arial",
  },
  {
    name: "Times New Roman",
    value: "Times New Roman",
  },
  {
    name: "Calibri",
    value: "Calibri",
  },
  {
    name: "verdana",
    value: "verdana",
  },
  {
    name: "宋体",
    value: "宋体",
  },
  {
    name: "仿宋",
    value: "仿宋",
  },
  {
    name: "楷体",
    value: "楷体",
  },
  {
    name: "黑体",
    value: "黑体",
  },
];

let states = {
  columns: [],
  dataSource: [],
  columns2: [],
  dataSource2: [],
  columns3: [],
  dataSource3: [],

  plotImg: "",
  downloadUrl: {},

  activeKey: [],
  clustering_method: "complete", //聚类算法
  clustering_distance: "euclidean", //距离算法
  subcluster: 9, //subcluster数
  scale: "row", //标准化
  data_processing: "F", //数据处理
  linetype: "solid", //线条类型
  linecolor: "#0000FF", // 线条颜色
  xtitlefont: "Arial", //x轴字体
  xtitlesize: 8, //x轴字号
  xtitlecolor: "#000000", //x轴颜色
  xangle: 90, //x轴字体旋转角度
  ytitlefont: "Arial",
  ytitlesize: 8,
  ytitlecolor: "#000000",
  ytitle: "centered log2(fpkm+1)",
};

export default class TrendAnalysis extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path2: "",
    plot_file_path3: "",
    updateTxt: "更新绘图",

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
    if (key.includes("trendlineSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-trendAnlysis-border-color",
          "trendlineSet",
          "linecolor"
        );
      });
    }
    if (key.includes("trendXSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xSet-trendAnlysis-border-color",
          "trendXSet",
          "xtitlecolor"
        );
      });
    }
    if (key.includes("trendYSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#ySet-trendAnlysis-border-color",
          "trendYSet",
          "ytitlecolor"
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
          const dataObj1 = columnsData(data.fpkm);
          const dataObj2 = columnsData(data.map);
          const dataObj3 = columnsData(data.list);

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
              columns: dataObj1.columns,
              dataSource: dataObj1.data,
              columns2: dataObj2.columns,
              dataSource2: dataObj2.data,
              columns3: dataObj3.columns,
              dataSource3: dataObj3.data,
              plot_file_path: data.fpkm.data_path,
              plot_file_path2: data.map.data_path,
              plot_file_path3: data.list.data_path,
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
    const { loading, plot_file_path, plot_file_path2, plot_file_path3 } =
      this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.TrendAnalysis, {
      fpkm: plot_file_path,
      list: plot_file_path3,
      map: plot_file_path2,
      plot_param: {
        ...this.saveArg(),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
          this.setState({
            submitState: 1,
          });
          // obj = {
          //   updateState: 0,
          //   project_id: data.project_id,
          // };
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            // ...obj,
            loading: false,
            // submitState: data.code === 2000 ? 1 : 0,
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

  // clickChange = (key, value, type, inputValue) => {
  //   console.log(key, value, type);
  //   let obj = {};
  //   let { specSelect, specSelectList } = this.state;

  //   if (type === "specSelect" || type === "specSelectList") {
  //     this.state[type][key].checked = !value;
  //     obj[type] = this.state[type];
  //   } else if (key === "del") {
  //     specSelect = specSelect.filter((item) => item.checked === false);
  //     obj.specSelect = specSelect;
  //   } else if (key === "plus") {
  //     obj.relationVisible = true;
  //   } else if (key === "relationVisible") {
  //     obj[key] = value;
  //     if (type === "ok") {
  //       let arr = specSelectList.filter((item) => item.checked === true);
  //       console.log(arr);
  //       console.log(specSelect);
  //       specSelect.push({
  //         group: inputValue,
  //         checked: true,
  //         children: arr,
  //       });
  //       obj.specSelect = specSelect;
  //     }
  //     specSelectList.forEach((item) => {
  //       item.checked = false;
  //     });
  //     obj.specSelectList = specSelectList;
  //   }
  //   this.setState(obj);
  // };

  inputChange = (value, name) => {
    if (name === "subcluster") {
      if (!subclusterRe.test(value)) return;
    } else if (name === "xangle") {
      if (!xangleRe.test(value)) return;
    }
    this.setState({
      [name]: value,
    });
  };

  blurChange = (value, key) => {
    if (
      key === "subcluster" &&
      !(value && subclusterRe.test(value) && value > 1)
    ) {
      value = blurValueObj[key];
    } else if (
      key === "xangle" &&
      !(value && xangleRe.test(value) && value < 361)
    ) {
      value = blurValueObj[key];
    }
    this.setState({
      [key]: value,
    });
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
  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plot_file_path2,
      plot_file_path3,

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
      columns3,
      dataSource3,
      uploadState1,
      activeKey,

      ...other
    } = this.state;

    return {
      ...other,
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

      dataSource3,
      dataSource2,
      dataSource,
      columns,
      columns2,
      columns3,

      project_id,
      activeKey,

      clustering_method,
      clustering_distance,
      subcluster,
      scale,
      data_processing,
      linetype,
      linecolor,
      xtitlefont,
      xtitlesize,
      xtitlecolor,
      xangle,
      ytitlefont,
      ytitlesize,
      ytitlecolor,
      ytitle,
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
                  height: "calc(100% - 44px)",
                  overflow: "hidden",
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
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SelectComponent
                    labelName="聚类算法"
                    value={clustering_method}
                    selectArr={clusteringdArr}
                    selectChange={(value) =>
                      this.selectChange(value, "clustering_method")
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
                  <RadioWordwrap
                    value={clustering_distance}
                    labelName="距离算法"
                    radioArr={distanceArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 20,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "clustering_distance")
                    }
                  />
                  <InputAddonComponent
                    labelName="subcluster数"
                    value={subcluster}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 20,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 5,
                    }}
                    placeholder="取值范围[2-20]，默认值9"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "subcluster")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "subcluster")
                    }
                  />
                  <RadioWordwrap
                    value={scale}
                    labelName="标准化"
                    radioArr={scaleArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 20,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) => this.selectChange(value, "scale")}
                  />
                  <RadioWordwrap
                    value={data_processing}
                    labelName="数据处理"
                    radioArr={dataproArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 0,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) =>
                      this.selectChange(value, "data_processing")
                    }
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="trendlineSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="趋势线设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <LineStyleComponent
                    lineShapeArr={lineShapeArr}
                    value={linetype}
                    selectChange={(value) =>
                      this.selectChange(value, "linetype")
                    }
                    labelNameStyle={{
                      marginRight: 30,
                    }}
                    selectStyle={{
                      width: 210,
                    }}
                    lineStyleBox={{
                      marginTop: 5,
                      paddingLeft: 5,
                    }}
                    selectImgStyle={{ width: 180 }}
                  />
                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={linecolor}
                    colorClass="chartSet-trendAnlysis-border-color"
                    customColorStyle={{
                      marginTop: 20,
                      marginBottom: 5,
                      paddingLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="trendXSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="trendAnalysis-self-title">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={xtitlesize}
                    familyValue={xtitlefont}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font = type === "size" ? "xtitlesize" : "xtitlefont";
                      this.selectChange(value, font, "trendXSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 10,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 20,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={xtitlecolor}
                    colorClass="xSet-trendAnlysis-border-color"
                    customColorStyle={{
                      marginTop: 0,
                      marginBottom: 0,
                      paddingLeft: 15,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: -5,
                      background: "#fff",
                    }}
                  />
                  <InputAddonComponent
                    labelName="角度"
                    value={xangle}
                    inputAddonStyle={{
                      paddingLeft: 15,
                      marginTop: 20,
                      marginBottom: 5,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: -10,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 5,
                    }}
                    placeholder="取值范围[0-360]，默认值90"
                    onChange={(e) => this.inputChange(e.target.value, "xangle")}
                    onBlur={(e) => this.blurChange(e.target.value, "xangle")}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="trendYSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="trendAnalysis-self-title">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={ytitle}
                    inputAddonStyle={{
                      paddingLeft: 15,
                      marginTop: 15,
                      marginBottom: 20,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: -5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入y轴标题"
                    onChange={(e) => this.inputChange(e.target.value, "ytitle")}
                  />
                  <div className="trendAnalysis-self-title">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={ytitlesize}
                    familyValue={ytitlefont}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font = type === "size" ? "ytitlesize" : "ytitlefont";
                      this.selectChange(value, font, "trendYSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10,
                      marginTop: 15,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 10,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 20,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={ytitlecolor}
                    colorClass="ySet-trendAnlysis-border-color"
                    customColorStyle={{
                      marginTop: 0,
                      marginBottom: 0,
                      paddingLeft: 15,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: -5,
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
