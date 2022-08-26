import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Radio, Select } from "antd";
import Zmage from "react-zmage";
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
  MultiCheckboxComponent,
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

const nPermRe = /^([0-9]*[1-9][0-9]*)?$/;
const pvalueCutoffRe = /^((0(\.[0-9]?)?)|1)?$/;
const GSSizeRe = /^(\d+)?$/;
const plotnumRe = /^(([1-4][0-9]?)?|[1-9]|50)$/;

let states = {
  columns: [],
  dataSource: [],

  plotImg: "",
  downloadUrl: {},
  activeKey: [], //控制图表调整分组的开关

  id_type: "Symbol", //geneID类型
  nPerm: 1000, //置换次数
  pvalueCutoff: 1, //pvalue 阈值
  pAdjustMethod: "BH", //p值矫正算法
  minGSSize: 10, //最小基因集
  maxGSSize: 500, //最大基因集
  plot_num: 10, //输出图片数量
  plot_layout: "png", //输出图片格式
  plotlayoutArr: [
    {
      checked: false,
      txt: "png",
    },
    {
      checked: true,
      txt: "pdf",
    },
    {
      checked: false,
      txt: "svg",
    },
  ],
  geneColumns: [],
  geneDataSource: [],
  updateTxt: "更新绘图",
  isShow: true,
  gmt_list: [],
};
const idtypeArr = [
  {
    name: "Symbol",
    value: "Symbol",
  },
  {
    name: "ENTREZID",
    value: "ENTREZID",
  },
];
const pAdjustMethodArr = [
  {
    name: "holm",
    value: "holm",
  },
  {
    name: "hochberg",
    value: "hochberg",
  },
  {
    name: "hommel",
    value: "hommel",
  },
  {
    name: "bonferroni",
    value: "bonferroni",
  },
  {
    name: "BH",
    value: "BH",
  },
  {
    name: "BY",
    value: "BY",
  },
  {
    name: "fdr",
    value: "fdr",
  },
  {
    name: "none",
    value: "none",
  },
];

const blurValueObj = {
  nPerm: 1000,
  pvalueCutoff: 1,
  minGSSize: 10,
  maxGSSize: 500,
  plot_num: 10,
};

export default class GSEA extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    plot_file_path1: "",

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
    } else if (sessionStorage.getItem("GSEA")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("GSEA")),
        tableVisible: false,
      });
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timerInput);
    sessionStorage.removeItem("GSEA");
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
    handleFetchGet(cloudApi.GSEA)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj1 = columnsData(data.fc);
            const gmt_list = data.gmt_list;
            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj1.columns,
              dataSource: tableObj1.data,
              plot_file_path: data.fc.data_path,
              gmt_list: gmt_list,
              plotImg:
                data.sample_data.png.preview +
                "?random=" +
                new Date().getTime(),
            };
            console.log(obj.gmt_list);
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
    handleFetchGet(`${cloudApi.GSEA}/${id}`)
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
              groupColumns: dataObj1.columns,
              groupDataSource: dataObj1.data,
              plot_file_path: data.env_file.path,
              plot_file_path1: data.spec_file.data_path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
            },
            () => {
              sessionStorage.setItem("GSEA", JSON.stringify(this.state));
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
    const { loading, plot_file_path, plot_file_path1 } = this.state;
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
    handleFetchPostJson(cloudApi.GSEA, {
      spec_file: plot_file_path,
      env_file: plot_file_path1,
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
              sessionStorage.setItem("GSEA", JSON.stringify(this.state));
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
    handleFetchPut(cloudApi.GSEA, {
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
              sessionStorage.setItem("GSEA", JSON.stringify(this.state));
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
      if (name === "plot_file_path1") {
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
    if (name === "nPerm") {
      if (!nPermRe.test(value)) return;
    } else if (name === "pvalueCutoff") {
      if (!pvalueCutoffRe.test(value)) return;
    } else if (name === "minGSSize") {
      if (!GSSizeRe.test(value)) return;
    } else if (name === "maxGSSize") {
      if (!GSSizeRe.test(value)) return;
    } else if (name === "plot_num") {
      if (!plotnumRe.test(value)) return;
    }
    this.setState({
      [name]: value,
    });
  };

  blurChange = (value, key) => {
    console.log(value, key);
    if (
      key === "nPerm" &&
      !(value && nPermRe.test(value) && 99 < value && value < 100001)
    ) {
      value = blurValueObj[key];
    } else if (
      key === "pvalueCutoff" &&
      !(value && pvalueCutoffRe.test(value) && value > 0)
    ) {
      value = blurValueObj[key];
    } else if (key === "minGSSize" && !(value && GSSizeRe.test(value))) {
      value = blurValueObj[key];
    } else if (key === "maxGSSize" && !(value && GSSizeRe.test(value))) {
      value = blurValueObj[key];
    } else if (key === "plot_num" && !(value && plotnumRe.test(value))) {
      value = blurValueObj[key];
    }
    this.setState({
      [key]: value,
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { plotlayoutArr } = this.state;
    plotlayoutArr[index].checked = value;
    this.setState(
      {
        plotlayoutArr,
      },
      () => {
        this.updateFn();
      }
    );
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
      groupColumns,
      groupDataSource,
      uploadState1,
      activeKey,

      ...other
    } = this.state;

    return {
      ...other,
    };
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index : "";
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        [`plot_file_path${number}`]: obj.file_save_path,
      });
      if (index == 0) {
        this.setState({
          dataSource: obj.data,
          columns: obj.columns,
        });
      }
      if (index == 1) {
        this.setState({
          geneDataSource: obj.data,
          geneColumns: obj.columns,
        });
      }
    }
  };

  onRadioChange = (e) => {
    this.setState({
      isShow: e.target.value,
    });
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
      geneColumns,
      geneDataSource,
      groupColumns,
      activeKey,
      project_id,

      id_type,
      nPerm,
      pvalueCutoff,
      pAdjustMethod,
      minGSSize,
      maxGSSize,
      plot_num,
      plot_layout,
      plotlayoutArr,
      isShow,
      gmt_list,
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
              uploadFileTile={["数据文件", ""]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              plot_file_path2={plot_file_path1}
              columns2={geneColumns}
              data2={geneDataSource}
              isToBottom={true}
              toBottomArr={[1]}
              bottomNumber={35}
              isShow={!isShow}
              top={90}
            >
              <div className="GESA-analysis-tabledata-gene">
                <div className="upload-gene">
                  <div className="gesa-subtitle">
                    基因集
                    <Radio.Group
                      className="gesa-radio"
                      onChange={this.onRadioChange}
                      value={isShow}
                    >
                      <Radio value={true}>MSigDB</Radio>
                      <Radio value={false}>自定义上传</Radio>
                    </Radio.Group>
                  </div>
                  {isShow ? (
                    <div className="gene-select">
                      <Select
                        defaultValue="msigdb.v7.5.1"
                        style={{ width: 185 }}
                      >
                        {gmt_list.map((item, index) => (
                          <Select.Option
                            value={typeof item === "object" ? item.value : item}
                            key={typeof item === "object" ? item.value : item}
                          >
                            {typeof item === "object" ? item.name : item}
                          </Select.Option>
                        ))}
                      </Select>
                    </div>
                  ) : null}
                </div>
              </div>
            </ReconstructionMultipleUploadComponent>

            {/* 图表调整 */}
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
                  <RadioWordwrap
                    value={id_type}
                    labelName="geneID类型"
                    radioArr={idtypeArr}
                    radioStyle={{
                      paddingLeft: 5,
                      marginTop: 5,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                    }}
                    radioChange={(value) => this.selectChange(value, "id_type")}
                  />
                  <InputAddonComponent
                    labelName="置换次数"
                    value={nPerm}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 15,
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
                    placeholder="取值范围[100-100000]，默认值1000"
                    onChange={(e) => this.inputChange(e.target.value, "nPerm")}
                    onBlur={(e) => this.blurChange(e.target.value, "nPerm")}
                  />
                  <InputAddonComponent
                    labelName="pvalue阈值"
                    value={pvalueCutoff}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 15,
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
                    placeholder="取值范围(0-1]，默认值1"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "pvalueCutoff")
                    }
                    onBlur={(e) =>
                      this.blurChange(e.target.value, "pvalueCutoff")
                    }
                  />
                  <SelectComponent
                    labelName="p值矫正"
                    value={pAdjustMethod}
                    selectArr={pAdjustMethodArr}
                    selectChange={(value) =>
                      this.selectChange(value, "pAdjustMethod")
                    }
                    selectStyle={{
                      marginLeft: 20,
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
                    labelName="最小基因集"
                    value={minGSSize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 15,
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
                    placeholder="默认值10,取整数"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "minGSSize")
                    }
                    onBlur={(e) => this.blurChange(e.target.value, "minGSSize")}
                  />
                  <InputAddonComponent
                    labelName="最大基因集"
                    value={maxGSSize}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                      marginBottom: 10,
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
                    placeholder="默认值500,取整数"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "maxGSSize")
                    }
                    onBlur={(e) => this.blurChange(e.target.value, "maxGSSize")}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="outSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="输出设置" status={updateState} />
                  }
                  // disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <InputAddonComponent
                    labelName="图片数量"
                    value={plot_num}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 5,
                      marginBottom: 15,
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
                    placeholder="取值范围[1-50]，默认值10"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "plot_num")
                    }
                    onBlur={(e) => this.blurChange(e.target.value, "plot_num")}
                  />
                  <MultiCheckboxComponent
                    labelName="文件格式"
                    checkedArr={plotlayoutArr}
                    checkboxChartChange={(value, index) =>
                      this.multiChange(value, index, "plot_layout")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                    }}
                    checkBoxStyle={{
                      paddingLeft: 5,
                    }}
                    checkedStyle={{
                      marginLeft: 5,
                    }}
                    checkboxStyle={{
                      marginBottom: 10,
                    }}
                    checkedContainer={{
                      marginTop: 25,
                      paddingLeft: 25,
                    }}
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
