import React, { Component } from "react";
import { message, Input, Upload, Button } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import { IconFont } from "../common/IconFontComponent";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  getTokenFn,
  ColorColpickComponent,
  TextStyleComponent,
  TagStyleComponent,
  ChartInputNumberPlot,
  downloadImgNoSvgArr,
  ChartRadioComponent,
  ChartInputPlot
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
import api from "../../fetch/fetch";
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
      activeKey: [],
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
        listcolor: "#000000",
        add_method: "text"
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
      let project_id = getUrlParam("project_id");
      if (project_id) {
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
        if (resource.param_data.add_method == "file") {
          param.geneParam.genelist = resource.param_data.genelist_str;
        }
        if (resource.param_data.add_method == "textArea") {
          param.geneParam.genelist = resource.param_data.genelist_str.replace(
            /,/g,
            "\n"
          );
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
        const download_obj = {};
        for (let key in data.sample_data) {
          download_obj[key] = data.sample_data[key].down_url;
        }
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

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    if (name == "add_method") {
      this.state.geneParam.genelist = "";
    }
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

  judgmentConditions = params => {
    let tips = false;
    let plot_param = params.plot_param;
    if (
      plot_param.dotsize < 0.4 ||
      plot_param.dotsize > 3.2 ||
      plot_param.dotsize == null
    ) {
      message.warning("点大小取值范围为[0.4,3.2]");
      tips = true;
    }
    if (
      plot_param.width < 4 ||
      plot_param.width > 12 ||
      plot_param.width == null
    ) {
      message.warning("图片宽度范围为[4,12]");
      tips = true;
    }
    if (
      plot_param.height < 5 ||
      plot_param.height > 12 ||
      plot_param.height == null
    ) {
      message.warning("图片高度范围为[5,12]");
      tips = true;
    }
    if (plot_param.FC < 1 || plot_param.FC > 100 || plot_param.FC == null) {
      message.warning("差异倍数取值范围为[1,100]");
      tips = true;
    }
    if (
      plot_param.sigLevel < 0 ||
      plot_param.sigLevel > 1 ||
      plot_param.sigLevel == null
    ) {
      message.warning("显著性水平范围为[0,1]");
      tips = true;
    }
    return tips;
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    if (this.judgmentConditions(params)) {
      return false;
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
          const download_obj = {};
          for (let key in res.data.plot_data) {
            download_obj[key] = res.data.plot_data[key].down_url;
          }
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
    if (this.judgmentConditions(params)) {
      return false;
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
        const download_obj = {};
        for (let key in res.data.plot_data) {
          download_obj[key] = res.data.plot_data[key].down_url;
        }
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

  inputChangeGene = e => {
    let geneParam = this.state.geneParam;
    geneParam.genelist = e.target.value;
    this.setState({
      geneParam: geneParam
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
      chartParam,
      parameterParam,
      geneParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      activeKey,
      updateState,
      updateTxt
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          message.warning("文件格式不正确！");
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          message.warning("文件最大不超过50M！");
          return false;
        }
      },
      onError() {
        message.error("文件上传失败");
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (
                storage + 0.2 + file.size / 1024 / 1024 / 1024 <=
                storageAll
              ) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/uploadlocal/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      let geneParam = this.state.geneParam;
                      geneParam.genelist = res.data.file_save_path;
                      this.setState({
                        geneParam: geneParam
                      });
                      message.success("文件上传成功");
                    } else {
                      message.error(
                        (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      );
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };

    return (
      <div className="plot">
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
                  </PanelList>
                )}

                {PanelContainer(
                  "参数调整",
                  "parameterParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartInputPlot
                      {...{
                        param: parameterParam,
                        param_name: "parameterParam",
                        name: "FC",
                        element_name: "差异倍数",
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
                  </PanelList>
                )}

                {PanelContainer(
                  "标记基因",
                  "geneParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartRadioComponent
                      {...{
                        param: geneParam,
                        param_name: "geneParam",
                        name: "add_method",
                        formValueChange: this.formValueChange,
                        radioArr: [],
                        element_name: "标记方式",
                        radioArr: [
                          { name: "手动添加", value: "text" },
                          { name: "粘贴", value: "textArea" },
                          { name: "文件", value: "file" }
                        ]
                      }}
                    />
                    {geneParam.add_method == "text" && (
                      <div>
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
                              geneParam.genelist
                                .split(",")
                                .map((item, index) => {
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
                      </div>
                    )}

                    {geneParam.add_method == "textArea" && (
                      <div className="chart-style cancel-border-bottom chart-common-plot">
                        <div className="chart-color-item1 new-chart-title"></div>
                        <Input.TextArea
                          value={geneParam.genelist}
                          onChange={this.inputChangeGene}
                          placeholder="一行一个ID,如下：                   gene1                                   gene2                                   gene3"
                          style={{ height: "120px", width: "215px" }}
                        />
                      </div>
                    )}

                    {geneParam.add_method == "file" && (
                      <div>
                        <div className="chart-style cancel-border-bottom chart-common-plot">
                          <div className="chart-color-item1 new-chart-title"></div>

                          <Upload {...uploadProps}>
                            <Button icon="upload">上传文件</Button>
                          </Upload>
                        </div>
                        <div>
                          <Input
                            value={geneParam.genelist}
                            disabled={true}
                            style={{
                              width: "220px",
                              marginLeft: "93px",
                              marginTop: "20px"
                            }}
                            placeholder="文件路径"
                          />
                        </div>
                      </div>
                    )}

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
                  </PanelList>
                )}

                {PanelContainer(
                  "主标题设置",
                  "themeParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "图例设置",
                  "legendParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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

export default StaticVolcano;
