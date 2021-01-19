import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Tooltip } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  SelectComponent,
  InputAnalysisComponent,
  RadioAnalysisComponent,
  InputOtherComponent,
  RadioComponent,
  SelectOtherComponent,
  ColpickComponent,
  SelectIconColumnComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import { history } from "../../../App";
import { MetagenomeSeq_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const colorArr = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const long_chapter = "5_comparison/5.4_metagenomeseq";
const chapter = "metagenomeseq";

class MetagenomeSeq extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        color_name: "first_color", //NPG
        bottom_lab: "phylum",
        bottom_n: "5",
        bottom_by_abund: false,
        top_lab: "genus",
        top_n: "10",
        top_by_abund: false,
        taxa_italic: "italic",
        top_text_font: "sans",
        top_text_size: "12",
        top_text_color: "#000000",
        point_size: "1"
      },
      themeSet: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "serif",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "serif",
        x_text_rotate: "60",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "serif",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "serif",
        y_title_color: "#000000",
        y_text_color: "#000000",
        y_text_rotate: "60"
      },
      treat: "",
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      resultArr: [],
      renameArr: [],
      renameVisible: false,
      calculation: "group",
      abund_aft: "0",
      grp_up: "",
      grp_down: "",
      thres: "0.3",
      groupArr: [],
      img_data: "",
      png_url: "",
      pdf_url: "",
      svg_url: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      isFold: false,
      isgrp: true,
      delGroup: "",
      runBool: false
    };
  }

  componentDidMount() {
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });
    this.metagenomeseqPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
        requestParams = {};
        let recordParams = "origin";
        let { state } = this.props.location;
        if (data.route !== location.pathname) return;
        // if (data.analysisType === "diversity") {
        if (
          data.operateType === "recordDelete" ||
          data.operateType === "setDelete"
        ) {
          if (state) {
            history.push(location.pathname);
          }
          console.log(this.props);
          return;
        } else if (data.operateType === "taskDelete") {
          if (state && state.state === "successful") {
            history.push(state.route);
          }
          console.log(this.props);
        } else if (data.operateType === "taskRoute") {
          requestParams =
            data.state === "successful"
              ? {
                  record: data.name
                }
              : {};
          recordParams = data.state === "successful" ? data.name : "origin";
        }
        this.setState(preState => ({
          recordValue: recordParams,
          activeKey: data.state === "successful" ? "2" : preState.activeKey
        }));
        this.sequence({
          ...requestParams,
          project_id: this.state.project_id
        });
        // }
      }
    );
  }

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, xAxisSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else {
      xAxisSet[name] = value;
    }
  };

  swapClick = () => {
    this.state.grp_up = [
      this.state.grp_down,
      (this.state.grp_down = this.state.grp_up)
    ][0];
    this.forceUpdate();
  };

  selectChange = (name, value) => {
    if (name === "grp_up" && value === this.state.grp_down) {
      message.warning("上调组与对照组不能相同");
    } else if (name === "grp_down" && value === this.state.grp_up) {
      message.warning("上调组与对照组不能相同");
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  inputAnalysisChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  radioChange = value => {
    this.setState({
      calculation: value
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "chartSet") {
      chartSet[name] = value;
      this.setState({
        chartSet: chartSet
      });
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    }
  };

  radioChartChange = (value, obj_name, name) => {
    const { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
        } else {
          xAxisSet["x_title_size"] = value;
        }
      } else {
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
        } else {
          xAxisSet["x_text_size"] = value;
        }
      }
    } else if (obj_name === "yAxisSet") {
      if (style === "title") {
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
        } else {
          yAxisSet["y_title_size"] = value;
        }
      } else {
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
        } else {
          yAxisSet["y_text_size"] = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          chartSet["top_text_font"] = value;
        } else {
          chartSet["top_text_size"] = value;
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, chartSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        } else {
          chartSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          chartSet: chartSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxis-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }

    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#top-text-color",
          "chartSet",
          "top_text_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.metagenomeseqPubSub);
  }

  submitClick = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet, runBool } = this.state;
    if (runBool) return;
    let smap = [];
    let {
      calculation,
      abund_aft,
      grp_up,
      grp_down,
      thres,
      treat,
      resultArr
    } = this.state;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      calculation: calculation,
      abund_aft: abund_aft,
      grp_up: grp_up,
      grp_down: grp_down,
      thres: thres
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      item.list.forEach(val => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    let group = [];
    let newLength = [];
    resultArr.forEach(item => {
      if (item.status) {
        group.push(item.group);
        let length = [];
        item.list.forEach(data => {
          if (data.status) {
            length.push(data.value);
          }
        });
        newLength.push(length.length);
      }
    });
    const isSamples = newLength.every(item => {
      return item >= 3;
    });
    if (this.state.groupArr.length < 2) {
      message.warning("分组数必须大于等于2");
      return false;
    }
    // if (group.length < 2) {
    //   message.warn("分组数必须≥2");
    //   return false;
    // }
    if (!isSamples) {
      message.warn("每组的样品数目都要≥3");
      return false;
    }

    if (grp_up === "") {
      message.warn("请选择上调组！");
      return false;
    }

    if (grp_down === "") {
      message.warn("请选择对照组！");
      return false;
    }

    const chartSetBack_up = { ...chartSet };
    chartSetBack_up["color_name"] = colorArr[chartSet["color_name"]];
    const plot_data = Object.assign(
      {},
      chartSetBack_up,
      themeSet,
      xAxisSet,
      yAxisSet
    );
    this.setState({
      runBool: true
    });
    handleFetchPostJson("imdiv/metagenomeseq/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      calculation: calculation,
      abund_aft: abund_aft,
      grp_up: grp_up,
      grp_down: grp_down,
      thres: thres,
      plot_data: plot_data
    })
      .then(res => {
        if (res && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          let index = store
            .getState()
            .paramData.param_record.findIndex(
              (item, i) => item.record === res.data.rnumber
            );
          if (
            res.data.is_async ||
            (res.data.is_async !== false && index === -1)
          ) {
            message.success(
              `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
            );
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
            this.sequence(
              {
                project_id: this.state.project_id,
                record: res.data.rnumber
              },
              "run"
            );
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/metaseq_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const xls_data = res.data.result.xls_data;
        const originalResponse = dataReorganization(xls_data);
        this.setState(
          {
            img_data: res.data.result.img_data,
            png_url: res.data.result.png_url,
            pdf_url: res.data.result.pdf_url,
            svg_url: res.data.result.svg_url,
            reSet: true,
            loading: false,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            abund_aft: res.data.abund_aft,
            calculation: res.data.calculation,
            thres: res.data.thres,
            grp_up: res.data.grp_up,
            grp_down: res.data.grp_down
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
    });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    const groupArr = [];
    arr.forEach(item => {
      if (item.status) {
        groupArr.push(item.group);
      }
    });
    if (this.state.isgrp) {
      this.setState({
        ...other,
        resultArr: arr,
        groupArr: groupArr,
        isgrp: false
      });
    } else {
      this.setState({
        ...other,
        resultArr: arr,
        groupArr: groupArr,
        grp_up: groupArr[0],
        grp_down: groupArr[1]
      });
    }
  };

  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState(
      {
        activeKey: "2",
        recordValue: value,
        isgrp: true
      },
      () => {
        this.sequence(params);
      }
    );
  };

  // 绘图导出或打印文件
  exportFile = type => {
    window.location.href = this.state[`${type}_url`];
  };

  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  updateChart = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet, recordValue } = this.state;
    const chartSetBack_up = { ...chartSet };
    chartSetBack_up["color_name"] = colorArr[chartSet["color_name"]];
    const plot_data = Object.assign(
      {},
      themeSet,
      chartSetBack_up,
      xAxisSet,
      yAxisSet
    );
    let params = {
      project_id: this.state.project_id,
      record: recordValue === "origin" ? null : recordValue,
      plot_data: plot_data
    };
    handleFetchPostJson("imdiv/metaseq_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        message.success(
          `更新绘图已提交,请稍后选择刷新,记录号为：${
            res.data.rnumber === null ? "origin" : res.data.rnumber
          }`
        );
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
    });
  };

  storageButton = () => {
    const { project_id, recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.state.project_id
    };
    this.setState(
      {
        delGroup: value,
        isgrp: true
      },
      () => {
        this.sequence(params);
      }
    );
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      newPlan,
      recordValue,
      renameVisible,
      renameArr,
      calculation,
      abund_aft,
      grp_up,
      grp_down,
      thres,
      groupArr,
      img_data,
      dataSource,
      columns,
      loading,
      plainOptions,
      delGroup,
      runBool
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="MetagenomeSeq分析"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      delGroup,
                      refresh: true,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      // newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameVisible,
                      renameArr,
                      rename: false,
                      qzv: false,
                      analysisType: "diversity",
                      reload: () => {
                        this.sequence(
                          {
                            project_id: this.state.project_id,
                            record:
                              recordValue === "origin" ? null : recordValue
                          },
                          "reload"
                        );
                      }
                    }}
                  />
                </div>
                <div className="project-overview image-chart-container">
                  <Zmage
                    src={img_data + `?key=${new Date().getTime()}`}
                    style={{ width: "90%" }}
                  />
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title=" MetagenomeSeq分析表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="MetagenomeSeq分析表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={MetagenomeSeq_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.state.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <SelectAnalysisComponent
                      value={grp_up}
                      selectOptionsArr={groupArr}
                      labelName="上调组"
                      selectChange={value => this.selectChange("grp_up", value)}
                      isValue={true}
                    />
                    <div
                      style={{
                        display: "inline-block",
                        position: "relative",
                        top: "-10px",
                        left: "180px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.swapClick}
                    >
                      <Icon type="swap" rotate={90} />
                    </div>
                    <SelectAnalysisComponent
                      value={grp_down}
                      selectOptionsArr={groupArr}
                      labelName="对照组"
                      selectChange={value =>
                        this.selectChange("grp_down", value)
                      }
                      isValue={true}
                    />
                    <div style={{ display: "flex" }}>
                      <InputAnalysisComponent
                        inputValue={abund_aft}
                        inputAnalysisChange={value => {
                          this.inputAnalysisChange("abund_aft", value);
                        }}
                        labelName="ASV/OTU阈值"
                        placeholder="取值范围：0-0.01"
                      />
                      <Tooltip title="ASV/OTU在上调组样本中的相对丰度阈值">
                        <Icon
                          type="question-circle"
                          style={{
                            marginTop: 10,
                            marginLeft: 10,
                            fontSize: 18,
                            color: "#ccc"
                          }}
                        />
                      </Tooltip>
                    </div>
                    <div style={{ display: "flex" }}>
                      <InputAnalysisComponent
                        inputValue={thres}
                        inputAnalysisChange={value => {
                          this.inputAnalysisChange("thres", value);
                        }}
                        labelName="样本出现频率"
                        placeholder="取值范围：0-1"
                      />
                      <Tooltip title="ASV/OTU在上调组样本中的出现次数与该组样本数比值">
                        <Icon
                          type="question-circle"
                          style={{
                            marginTop: 10,
                            marginLeft: 10,
                            fontSize: 18,
                            color: "#ccc"
                          }}
                        />
                      </Tooltip>
                    </div>
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={calculation}
                      radioList={[
                        { value: "sample", name: "组内样本求均值" },
                        {
                          value: "group",
                          name: "按组求总体平均值"
                        }
                      ]}
                      radioChange={this.radioChange}
                      isValue={true}
                      isOtherStyle={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconColumnComponent
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
                          />
                        </div>
                        <div
                          className="modal-container modal-top-border"
                          style={{ marginTop: 0 }}
                        >
                          <div
                            className="modal-title"
                            style={{ marginBottom: "10px", fontWeight: "700" }}
                          >
                            注释水平及数目
                          </div>
                          <div
                            className="modal-title"
                            style={{ fontWeight: "600" }}
                          >
                            顶部
                          </div>
                        </div>
                        <div className="adjustment-form-container">
                          <SelectComponent
                            labelName="分类水平"
                            selectOptionsArr={[
                              "phylum",
                              "class",
                              "order",
                              "family",
                              "genus",
                              "species"
                            ]}
                            value={chartSet.top_lab}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "top_lab"
                              )
                            }
                          />
                          <InputOtherComponent
                            labelName="标签数目"
                            placeholder="默认值10；取值范围：0-30"
                            inputChartChange={value => {
                              this.inputChartChange(value, "chartSet", "top_n");
                            }}
                            value={chartSet.top_n}
                          />
                          <SelectOtherComponent
                            fontSelectOptionsArr={["sans", "serif", "mono"]}
                            fontsizeSelectOptionsArr={[
                              {
                                name: "8",
                                value: "8"
                              },
                              {
                                name: "9",
                                value: "9"
                              },
                              {
                                name: "10",
                                value: "10"
                              },
                              {
                                name: "11",
                                value: "11"
                              },
                              {
                                name: "12",
                                value: "12"
                              },
                              {
                                name: "13",
                                value: "13"
                              },
                              {
                                name: "14",
                                value: "14"
                              },
                              {
                                name: "15",
                                value: "15"
                              }
                            ]}
                            fontsizeValue={chartSet.top_text_size}
                            fontValue={chartSet.top_text_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(
                                value,
                                type,
                                "chartSet",
                                "title"
                              );
                            }}
                          />
                          <ColpickComponent
                            bg_color={chartSet.top_text_color}
                            color_button={"top-text-color"}
                          />
                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={chartSet.top_by_abund}
                            labelName="按丰度排序"
                            radioChartChange={value => {
                              this.radioChartChange(
                                value,
                                "chartSet",
                                "top_by_abund"
                              );
                            }}
                          />
                        </div>
                        <div
                          style={{
                            borderTop: "1px solid rgba(0, 0, 0, 0.1)",
                            width: "310px",
                            marginTop: "10px"
                          }}
                        ></div>
                        <div className="modal-container modal-top-border">
                          <div
                            className="modal-title"
                            style={{ fontWeight: "600" }}
                          >
                            底部
                          </div>
                          <div className="adjustment-form-container">
                            <SelectComponent
                              labelName="分类水平"
                              selectOptionsArr={[
                                "phylum",
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet.bottom_lab}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "bottom_lab"
                                )
                              }
                            />
                            <InputOtherComponent
                              labelName="标签数目"
                              placeholder="默认值10；取值范围：0-30"
                              inputChartChange={value => {
                                this.inputChartChange(
                                  value,
                                  "chartSet",
                                  "bottom_n"
                                );
                              }}
                              value={chartSet.bottom_n}
                            />

                            <RadioComponent
                              radioArr={[
                                { value: true, name: "是" },
                                { value: false, name: "否" }
                              ]}
                              value={chartSet.bottom_by_abund}
                              labelName="按丰度排序"
                              radioChartChange={value => {
                                this.radioChartChange(
                                  value,
                                  "chartSet",
                                  "bottom_by_abund"
                                );
                              }}
                            />
                            <div
                              style={{
                                borderTop: "1px solid rgba(0, 0, 0, 0.1)",
                                width: "310px",
                                marginTop: "10px"
                              }}
                            ></div>
                            <RadioComponent
                              radioArr={[
                                { value: "italic", name: "是" },
                                { value: "plain", name: "否" }
                              ]}
                              value={chartSet.taxa_italic}
                              labelName="物种名斜体"
                              radioChartChange={value => {
                                this.radioChartChange(
                                  value,
                                  "chartSet",
                                  "taxa_italic"
                                );
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="主标题样式"
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          isImage={true}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "title"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          isImage={true}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis-text"}
                          type="tag"
                          isRotate={true}
                          isImage={true}
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "tag"
                            );
                          }}
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "xAxisSet",
                              "x_text_rotate"
                            )
                          }
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
                          fontsizeValue={yAxisSet.y_title_size}
                          isImage={true}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxis-text"}
                          type="tag"
                          fontsizeValue={yAxisSet.y_text_size}
                          isRotate={true}
                          isImage={true}
                          rotateValue={yAxisSet.y_text_rotate}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "tag"
                            );
                          }}
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "yAxisSet",
                              "y_text_rotate"
                            )
                          }
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default MetagenomeSeq;
