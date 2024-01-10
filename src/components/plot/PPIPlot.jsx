import React, { Component } from "react";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  getTokenFn,
  ColorColpickComponent,
  ChartInputNumberPlot,
  ChartSelectPlot,
  ChartRadioComponent,
  ChartCheckComponent,
  downloadImgNoSvgArr
} from "../common/analysisCommon/FormComponent";
import { getUrlParam } from "../../utils/commonMethod";
import {
  removeColPickMethod,
  setItem,
  getItem,
  removeItem,
  dataReorganization
} from "../../utils/tableMethods";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import $ from "jquery";
import Zmage from "react-zmage";

const style_icon = [
  "circle",
  "square",
  "rectangle",
  "crectangle",
  "vrectangle",
  "raster",
  "sphere"
];
const layoutArr = [
  "graphopt",
  "star",
  "tree",
  "circle",
  "nicely",
  "grid",
  "sphere",
  "randomly",
  "dh",
  "fr",
  "gem",
  "kk",
  "lgl",
  "mds"
];

class PPIPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      updateTxt: "更新绘图",
      tab: 0,
      submitState: 0,
      updateState: 0,
      project_path: "",
      columns: [],
      data: [],
      plot_file_path: "",
      columns2: [],
      data2: [],
      plot_file_path2: "",
      download_obj: {},
      activeKey: [],
      chartParam: {
        layouttype: "sphere",
        label_color: "#000000",
        edge_color: "#918d91",
        label_size: 30,
        nodesize: 6,
        nodes_label: true
      },
      nodeParam: {
        Type: "DESeq",
        Upcol: "#ff5a1f",
        Downcol: "#009dff",
        Nodiffcol: "#dedede",
        mRNAshape: "circle",
        miRNAshape: "square",
        LncRNAshape: "rectangle",
        CircRNAshape: "crectangle",
        lengend: true
      },
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("PPIPlot")) {
      this.setState({
        ...getItem("PPIPlot")
      });
    } else {
      let project_id = getUrlParam("project_id");
      if (project_id) {
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, nodeParam } = this.state;
    let param = {
      chartParam: chartParam,
      nodeParam: nodeParam
    };
    handleFetchGet(`${cloudApi.PPIPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.netfile.data_path,
          plot_file_path2 = resource.attfile.data_path;
        let table = dataReorganization(resource.netfile.show_data),
          table2 = dataReorganization(resource.attfile.show_data);
        let project_path = resource.plot_data.png.preview;
        const download_obj = {};
        for (let key in resource.plot_data) {
          download_obj[key] = resource.plot_data[key].down_url;
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        this.setState(
          {
            ...param,
            plot_file_path: plot_file_path,
            plot_file_path2: plot_file_path2,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            submitState: 1,
            updateState: 2,
            tab: 1,
            columns: table.columns,
            data: table.data,
            columns2: table2.columns,
            data2: table2.data,
            download_obj: download_obj,
            chartOpen: true,
            project_id: project_id
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("PPIPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.PPIPlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const dataSource1 = dataReorganization(data.netfile.show_data);
        const dataSource2 = dataReorganization(data.attfile.show_data);
        const download_obj = {};
        for (let key in data.sample_data) {
          download_obj[key] = data.sample_data[key].down_url;
        }
        this.setState({
          plot_file_path: data.netfile.data_path,
          plot_file_path2: data.attfile.data_path,
          submitState: 0,
          columns: dataSource1.columns,
          data: dataSource1.data,
          columns2: dataSource2.columns,
          data2: dataSource2.data,
          download_obj: download_obj,
          project_path:
            data.sample_data.png.preview + "?random=" + new Date().toUTCString()
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const { chartParam, nodeParam } = this.state;
    this.colorSelect(chartParam, "label_color", ".label-color");
    this.colorSelect(chartParam, "edge_color", ".edge-color");
    this.colorSelect(nodeParam, "Upcol", ".Upcol-color");
    this.colorSelect(nodeParam, "Downcol", ".Downcol-color");
    this.colorSelect(nodeParam, "Nodiffcol", ".Nodiffcol-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      nodeParam,
      plot_file_path,
      plot_file_path2,
      project_id
    } = this.state;
    params.plot_param = Object.assign({}, chartParam, nodeParam);
    if (submit) {
      params.netfile = plot_file_path;
      if (plot_file_path2 != "") {
        params.attfile = plot_file_path2;
      }
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      chartParam: stateValue.chartParam,
      nodeParam: stateValue.nodeParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      submitState: stateValue.submitState,
      updateState: stateValue.updateState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("PPIPlot", plotparams);
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    if (
      params.plot_param.label_size < 5 ||
      params.plot_param.label_size > 100 ||
      params.plot_param.label_size == null
    ) {
      message.warning("标签字号取值范围为[5,100]");
      return;
    }
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.PPIPlot, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          message.warning(res.data.message);
        } else {
          cloudPlotMsgSuccess(res.data.project_id);
          this.setState(
            {
              submitState: 0
            },
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState({
          submitState: 0,
          updateState: 0
        });
      });
  };

  updateImg = () => {
    if (!this.state.updateState) {
      return false;
    }
    let params = this.paramsFn(false);
    if (
      params.plot_param.label_size < 5 ||
      params.plot_param.label_size > 100 ||
      params.plot_param.label_size == null
    ) {
      message.warning("标签字号取值范围为[5,100]");
      return;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.PPIPlot, params).then(res => {
      if (res.data.code === 2000) {
        cloudPlotMsgSuccess(this.state.project_id);
        this.setState(
          {
            updateState: 2,
            updateTxt: "更新绘图"
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error("更新失败");
      }
    });
  };

  downloadButton = value => {
    window.location.href = this.state.download_obj[value];
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path
      });
      if (index == 0) {
        this.setState({
          submitState: 0,
          data2: [],
          columns2: [],
          plot_file_path2: ""
        });
      }
    }
  };

  setStateMethod = () => {
    this.setState({
      activeKey: [],
      tab: 0,
      updateState: 0,
      chartOpen: false
    });
  };

  projectCallBack = (value, type) => {
    if (type == "change") {
      this.setState({
        project_id: value
      });
      if (value == "") {
        this.sampleFn();
        this.setStateMethod();
      } else {
        this.previewData(value);
      }
    } else {
      if (value) {
        this.setState({
          project_id: ""
        });
        this.sampleFn();
        this.setStateMethod();
      }
    }
  };

  clearFile = value => {
    this.state[`plot_file_path${value > 0 && value + 1}`] = "";
    this.state[`columns${value > 0 && value + 1}`] = [];
    this.state[`data${value > 0 && value + 1}`] = [];
    this.forceUpdate();
  };

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      tab,
      submitState,
      project_path,
      plot_file_path,
      columns,
      data,
      plot_file_path2,
      columns2,
      data2,
      chartParam,
      nodeParam,
      chartOpen,
      updateState,
      updateTxt,
      project_id,
      activeKey
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              resultBool={true}
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgNoSvgArr}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id: project_id,
                projectCallBack: this.projectCallBack
              }}
            />
            <div className="plot-content-img-box">
              <div
                style={{
                  marginTop: "35px",
                  height: "90%",
                  overflow: "auto",
                  textAlign: "center"
                }}
              >
                <Zmage
                  className="zmage-container"
                  style={{ width: "80%" }}
                  src={project_path}
                />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              uploadFileTile={["网络文件", "属性文件"]}
              columns={columns}
              data={data}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={data2}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
              isDelete={[1]}
              clearFile={this.clearFile}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartSelectPlot
                      {...{
                        param_name: "chartParam",
                        param: chartParam,
                        name: "layouttype",
                        formValueChange: this.formValueChange,
                        element_name: "图表布局",
                        selectArr: layoutArr
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "nodesize",
                        element_name: "节点缩放",
                        formValueChange: this.formValueChange,
                        placeholder: "默认值6"
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "edge-color",
                        colpick_color: chartParam.edge_color,
                        title: "连线颜色"
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "label-color",
                        colpick_color: chartParam.label_color,
                        title: "标签颜色"
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "label_size",
                        element_name: "标签字号",
                        formValueChange: this.formValueChange,
                        placeholder: "默认值40，取值范围[5,100]"
                      }}
                    />
                    <ChartCheckComponent
                      {...{
                        param_name: "chartParam",
                        name: "nodes_label",
                        param: chartParam,
                        element_name: "标签",
                        check_name: "显示",
                        formValueChange: this.formValueChange
                      }}
                    />
                  </PanelList>
                )}

                {plot_file_path2 !== "" &&
                  PanelContainer(
                    "节点设置",
                    "nodeParam",
                    panelState,
                    chartOpen,
                    <PanelList>
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 500,
                          marginTop: "20px"
                        }}
                      >
                        全局设置
                      </div>

                      <ChartRadioComponent
                        {...{
                          param_name: "nodeParam",
                          param: nodeParam,
                          name: "Type",
                          element_name: "作图类型",
                          formValueChange: this.formValueChange,
                          radioArr: [
                            { name: "DESeq", value: "DESeq" },
                            { name: "all", value: "all" }
                          ]
                        }}
                      />
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 500,
                          marginTop: "40px"
                        }}
                      >
                        颜色设置
                      </div>
                      <ColorColpickComponent
                        {...{
                          classType: "Upcol-color",
                          colpick_color: nodeParam.Upcol,
                          title: "上调基因"
                        }}
                      />
                      <ColorColpickComponent
                        {...{
                          classType: "Downcol-color",
                          colpick_color: nodeParam.Downcol,
                          title: "下调基因"
                        }}
                      />
                      <ColorColpickComponent
                        {...{
                          classType: "Nodiffcol-color",
                          colpick_color: nodeParam.Nodiffcol,
                          title: "无差异基因"
                        }}
                      />
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 500,
                          marginTop: "40px"
                        }}
                      >
                        形状设置
                      </div>
                      <ChartSelectPlot
                        {...{
                          param_name: "nodeParam",
                          param: nodeParam,
                          name: "mRNAshape",
                          formValueChange: this.formValueChange,
                          element_name: "mRNA",
                          selectArr: style_icon
                        }}
                      />
                      <ChartSelectPlot
                        {...{
                          param_name: "nodeParam",
                          param: nodeParam,
                          name: "miRNAshape",
                          formValueChange: this.formValueChange,
                          element_name: "miRNA",
                          selectArr: style_icon
                        }}
                      />
                      <ChartSelectPlot
                        {...{
                          param_name: "nodeParam",
                          param: nodeParam,
                          name: "LncRNAshape",
                          formValueChange: this.formValueChange,
                          element_name: "LncRNA",
                          selectArr: style_icon
                        }}
                      />
                      <ChartSelectPlot
                        {...{
                          param_name: "nodeParam",
                          param: nodeParam,
                          name: "CircRNAshape",
                          formValueChange: this.formValueChange,
                          element_name: "CirRNA",
                          selectArr: style_icon
                        }}
                      />
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 500,
                          marginTop: "40px"
                        }}
                      >
                        图例设置
                      </div>
                      <ChartCheckComponent
                        {...{
                          param_name: "nodeParam",
                          name: "lengend",
                          param: nodeParam,
                          element_name: "图例",
                          check_name: "显示",
                          formValueChange: this.formValueChange
                        }}
                      />
                    </PanelList>
                  )}
              </CollapseContainer>
            </AdjustmentContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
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

export default PPIPlot;
