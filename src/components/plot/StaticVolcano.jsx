import React, { Component } from "react";
import { message, Input } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import { IconFont } from "../common/IconFontComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  getTokenFn,
  ColorColpickComponent,
  TextStyleComponent,
  TagStyleComponent,
  ChartInputNumberPlot,
  downloadImgNoSvgArr
} from "../common/analysisCommon/FormComponent";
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
import $ from "jquery";
import Zmage from "react-zmage";

const fontsize_list = [
  15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30
];

class StaticVolcano extends Component {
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
      download_obj: {},
      geneDetails: "",
      chartState: false,
      parameterState: false,
      geneState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        up_color: "#06A6F9",
        down_color: "#07CFA5",
        nodiff_color: "#DDE7F0",
        dotsize: 2,
        ylimit: "",
        width: 7,
        height: 5
      },
      parameterParam: {
        FC: 2,
        sigLevel: 0.05
      },
      geneParam: {
        genelist: "",
        listfont: "Arial",
        listsize: 12,
        listcolor: "#000000"
      },
      themeParam: {
        title: "",
        titlefont: "Arial",
        titlesize: 22,
        titlecolor: "#000000"
      },
      xaxisParam: {
        xtitle: "",
        xtitlefont: "Arial",
        xtitlesize: 22,
        xtitlecolor: "#000000",
        xtextfont: "Arial",
        xtextsize: 22,
        xtextcolor: "#000000"
      },
      yaxisParam: {
        ytitle: "",
        ytitlefont: "Arial",
        ytitlesize: 22,
        ytitlecolor: "#000000",
        ytextfont: "Arial",
        ytextsize: 22,
        ytextcolor: "#000000"
      },
      legendParam: {
        legendtextfont: "Arial",
        legendtextsize: 22,
        legendtextcolor: "#000000"
      },
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("StaticVolcano")) {
      this.setState({
        ...getItem("StaticVolcano")
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let {
      chartParam,
      themeParam,
      parameterParam,
      geneParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      parameterParam: parameterParam,
      geneParam: geneParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchGet(`${cloudApi.StaticVolcano}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.infile.data_path;
        let table = dataReorganization(resource.infile.show_data);
        let project_path = resource.plot_data.png.preview;
        const download_obj = { png: "", pdf: "" };
        download_obj.pdf = resource.plot_data.pdf.down_url;
        download_obj.png = resource.plot_data.png.down_url;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (parameterParam.hasOwnProperty(key)) {
            param.parameterParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (geneParam.hasOwnProperty(key)) {
            param.geneParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (legendParam.hasOwnProperty(key)) {
            param.legendParam[key] = value;
          }
        }
        this.setState(
          {
            ...param,
            plot_file_path: plot_file_path,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            submitState: 1,
            updateState: 2,
            tab: 1,
            columns: table.columns,
            data: table.data,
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
    removeItem("StaticVolcano");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.StaticVolcano).then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const dataSource = dataReorganization(data.spec_data.show_data);
        const download_obj = { png: "", pdf: "" };
        download_obj.pdf = data.sample_data.pdf.down_url;
        download_obj.png = data.sample_data.png.down_url;
        this.setState({
          plot_file_path: data.spec_data.data_path,
          submitState: 0,
          columns: dataSource.columns,
          data: dataSource.data,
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

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) {
      return false;
    }
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const {
      chartParam,
      themeParam,
      geneParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    this.colorSelect(chartParam, "up_color", ".up-color");
    this.colorSelect(chartParam, "down_color", ".down-color");
    this.colorSelect(chartParam, "nodiff_color", ".nodiff-color");
    this.colorSelect(geneParam, "listcolor", ".list-color");
    this.colorSelect(themeParam, "titlecolor", ".title-color");
    this.colorSelect(xaxisParam, "xtitlecolor", ".x-title-color");
    this.colorSelect(xaxisParam, "xtextcolor", ".x-text-color");
    this.colorSelect(yaxisParam, "ytitlecolor", ".y-title-color");
    this.colorSelect(yaxisParam, "ytextcolor", ".y-text-color");
    this.colorSelect(legendParam, "legendtextcolor", ".legend-text-color");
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
      parameterParam,
      geneParam,
      xaxisParam,
      yaxisParam,
      themeParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      parameterParam,
      geneParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.infile = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    if (params.plot_param.ylimit == null) {
      params.plot_param.ylimit = "";
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      chartParam: stateValue.chartParam,
      parameterParam: stateValue.parameterParam,
      geneParam: stateValue.geneParam,
      themeParam: stateValue.themeParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      legendParam: stateValue.legendParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      updateState: stateValue.updateState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("StaticVolcano", plotparams);
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    if (
      params.plot_param.dotsize < 0.4 ||
      params.plot_param.dotsize > 3.2 ||
      params.plot_param.dotsize == null
    ) {
      message.warning("点大小取值范围为[0.4,3.2]");
      return;
    }
    if (
      params.plot_param.width < 4 ||
      params.plot_param.width > 12 ||
      params.plot_param.width == null
    ) {
      message.warning("图片宽度范围为[4,12]");
      return;
    }
    if (
      params.plot_param.height < 5 ||
      params.plot_param.height > 12 ||
      params.plot_param.height == null
    ) {
      message.warning("图片高度范围为[5,12]");
      return;
    }
    if (
      params.plot_param.FC < 1 ||
      params.plot_param.FC > 100 ||
      params.plot_param.FC == null ||
      params.plot_param.FC % 1 !== 0
    ) {
      message.warning("差异倍数必须为整数且范围为[5,12]");
      return;
    }
    if (
      params.plot_param.sigLevel < 0 ||
      params.plot_param.sigLevel > 1 ||
      params.plot_param.sigLevel == null
    ) {
      message.warning("显著性水平范围为[0,1]");
      return;
    }
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.StaticVolcano, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "" };
          download_obj.pdf = res.data.plot_data.pdf.down_url;
          download_obj.png = res.data.plot_data.png.down_url;
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              chartOpen: true,
              submitState: 1,
              updateState: 2,
              download_obj: download_obj,
              project_id: res.data.project_id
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
      params.plot_param.dotsize < 0.4 ||
      params.plot_param.dotsize > 3.2 ||
      params.plot_param.dotsize == null
    ) {
      message.warning("点大小取值范围为[0.4,3.2]");
      return;
    }
    if (
      params.plot_param.width < 4 ||
      params.plot_param.width > 12 ||
      params.plot_param.width == null
    ) {
      message.warning("图片宽度范围为[4,12]");
      return;
    }
    if (
      params.plot_param.height < 5 ||
      params.plot_param.height > 12 ||
      params.plot_param.height == null
    ) {
      message.warning("图片高度范围为[5,12]");
      return;
    }
    if (
      params.plot_param.FC < 1 ||
      params.plot_param.FC > 100 ||
      params.plot_param.FC == null ||
      params.plot_param.FC % 1 !== 0
    ) {
      message.warning("差异倍数必须为整数且范围为[5,12]");
      return;
    }
    if (
      params.plot_param.sigLevel < 0 ||
      params.plot_param.sigLevel > 1 ||
      params.plot_param.sigLevel == null
    ) {
      message.warning("显著性水平范围为[0,1]");
      return;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.StaticVolcano, params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "" };
        download_obj.pdf = res.data.plot_data.pdf.down_url;
        download_obj.png = res.data.plot_data.png.down_url;
        this.setState(
          {
            project_path:
              res.data.plot_data.png.preview +
              "?random=" +
              new Date().toUTCString(),
            download_obj: download_obj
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

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  inputGene = e => {
    this.setState({
      geneDetails: e.target.value
    });
  };

  addGene = () => {
    if (
      this.state.geneParam.genelist
        .split(",")
        .indexOf(this.state.geneDetails) == -1
    ) {
      this.state.geneParam.genelist =
        this.state.geneParam.genelist == ""
          ? this.state.geneDetails
          : this.state.geneDetails + "," + this.state.geneParam.genelist;
      this.state.geneDetails = "";
      this.forceUpdate();
    }
  };

  deleteClick = index => {
    let genelist = this.state.geneParam.genelist.split(",");
    genelist.splice(index, 1);
    this.state.geneParam.genelist = genelist.toString();
    this.forceUpdate();
  };

  render() {
    const {
      tab,
      submitState,
      project_path,
      plot_file_path,
      columns,
      data,
      chartParam,
      parameterParam,
      geneParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      parameterState,
      geneState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      updateState,
      updateTxt
    } = this.state;

    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgNoSvgArr}
              downloadButton={this.downloadButton}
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

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <ColorColpickComponent
                  {...{
                    classType: "up-color",
                    colpick_color: chartParam.up_color,
                    title: "上调基因"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "down-color",
                    colpick_color: chartParam.down_color,
                    title: "下调基因"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "nodiff-color",
                    colpick_color: chartParam.nodiff_color,
                    title: "无差异基因"
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "dotsize",
                    element_name: "点大小",
                    max: 3.2,
                    min: 0.4,
                    step: 0.1,
                    formValueChange: this.formValueChange,
                    placeholder: "默认值2，取值范围[0.4,3.2]"
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "ylimit",
                    element_name: "Y轴限度",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "width",
                    element_name: "图片宽度",
                    max: 12,
                    min: 5,
                    step: 1,
                    formValueChange: this.formValueChange,
                    placeholder: "默认值7，取值范围[5,12]"
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "height",
                    element_name: "图片高度",
                    // max: 12,
                    // min: 5,
                    step: 1,
                    formValueChange: this.formValueChange,
                    placeholder: "默认值5，取值范围[5,12]"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: parameterState,
                  diagramFn: () => {
                    this.diagramFn("parameterState");
                  },
                  chartOpen: chartOpen,
                  name: "参数设置"
                }}
              >
                <ChartInputNumberPlot
                  {...{
                    param: parameterParam,
                    param_name: "parameterParam",
                    name: "FC",
                    element_name: "差异倍数",
                    max: 100,
                    min: 1,
                    step: 1,
                    formValueChange: this.formValueChange,
                    placeholder: "默认值2，取值范围[1,100]"
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: parameterParam,
                    param_name: "parameterParam",
                    name: "sigLevel",
                    element_name: "显著性水平",
                    max: 1,
                    min: 0,
                    step: 0.01,
                    formValueChange: this.formValueChange,
                    placeholder: "默认值0.05，取值范围[0,1]"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: geneState,
                  diagramFn: () => {
                    this.diagramFn("geneState");
                  },
                  chartOpen: chartOpen,
                  name: "标记基因"
                }}
              >
                <div className="chart-style cancel-border-bottom chart-common-plot">
                  <div className="chart-color-item1 new-chart-title">
                    选择基因
                  </div>

                  <Input
                    value={this.state.geneDetails}
                    onChange={this.inputGene}
                    placeholder="请输入要标记的基因"
                    className="chart-color-select new-right-element"
                  />

                  <div onClick={this.addGene}>
                    <IconFont
                      icon="icon-add_group"
                      style={{
                        fontSize: "25px",
                        marginLeft: "10px",
                        cursor: "pointer"
                      }}
                    />
                  </div>
                </div>

                <div className="chart-style cancel-border-bottom chart-common-plot">
                  <div
                    className="chart-color-item1 new-chart-title"
                    style={{ top: "-75px", position: "relative" }}
                  >
                    标记基因
                  </div>
                  <div className="right-gene-list-container">
                    {geneParam.genelist.length > 0 &&
                      geneParam.genelist.split(",").map((item, index) => {
                        return (
                          <div key={item}>
                            <span>{item}</span>
                            <span
                              onClick={() => {
                                this.deleteClick(index);
                              }}
                            >
                              <IconFont icon="icon-delete" />
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
                <TagStyleComponent
                  {...{
                    param: geneParam,
                    param_name: "geneParam",
                    text_font: "listfont",
                    text_size: "listsize",
                    formValueChange: this.formValueChange,
                    classType: "list-color",
                    color_key: "listcolor",
                    fontsize_list: fontsize_list
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: themeState,
                  diagramFn: () => {
                    this.diagramFn("themeState");
                  },
                  chartOpen: chartOpen,
                  name: "主标题设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: themeParam,
                    param_name: "themeParam",
                    title: "title",
                    title_font: "titlefont",
                    title_size: "titlesize",
                    formValueChange: this.formValueChange,
                    classType: "title-color",
                    color_key: "titlecolor",
                    fontsize_list: fontsize_list
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    title: "xtitle",
                    title_font: "xtitlefont",
                    title_size: "xtitlesize",
                    formValueChange: this.formValueChange,
                    classType: "x-title-color",
                    color_key: "xtitlecolor",
                    fontsize_list: fontsize_list
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    text_font: "xtextfont",
                    text_size: "xtextsize",
                    formValueChange: this.formValueChange,
                    classType: "x-text-color",
                    color_key: "xtextcolor",
                    fontsize_list: fontsize_list
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: yaxisState,
                  diagramFn: () => {
                    this.diagramFn("yaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    title: "ytitle",
                    title_font: "ytitlefont",
                    title_size: "ytitlesize",
                    formValueChange: this.formValueChange,
                    classType: "y-title-color",
                    color_key: "ytitlecolor",
                    fontsize_list: fontsize_list
                  }}
                />
                <TagStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    text_font: "ytextfont",
                    text_size: "ytextsize",
                    formValueChange: this.formValueChange,
                    classType: "y-text-color",
                    color_key: "ytextcolor",
                    fontsize_list: fontsize_list
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legendtextfont",
                    text_size: "legendtextsize",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color",
                    color_key: "legendtextcolor",
                    fontsize_list: fontsize_list
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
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

export default StaticVolcano;
