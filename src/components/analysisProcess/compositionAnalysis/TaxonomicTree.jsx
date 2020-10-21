import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Menu, Tooltip, Dropdown } from "antd";
import $ from "jquery";
import PubSub from "pubsub-js";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle, recordMsgSuccess } from "../../../utils/utils";
import Zmage from "react-zmage";
import { history } from "../../../App";
import {
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  InputAddonComponent,
  RadioWordwrap,
  SelectComponent,
  CheckboxComponent,
  ColpickComponent,
  valueArr,
  SelectIconColumnComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { classificationTree_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
// const reD = /^\d*\.?\d*$/;
const reD = /^([1-9][0-9]*)*$/;
const reAll = /^([1-9]+[0-9]*)?$|^([1-9]+[0-9]*\.?[0-9]*)?$|^[0]\.?$|^([0]\.\d*)?$/;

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
const valueName = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
const nameValue = {
  AAAS: "first_color",
  Lancet: "second_color",
  NEJM: "third_color",
  JAMA: "fourth_color",
  report: "fifth_color",
  DEF: "sixth_color",
  NPG: "seventh_color"
};
const chartSet = {
  color_type: "group",
  color_name1: "AAAS",
  color_name2: "NPG",
  top: "10",
  taxa_italic: "italic",
  col_other: "#808080"
};
const themeSet = {
  main_title: "Taxonomic Tree in Packed Circles",
  main_title_font: "sans",
  main_title_size: "16",
  main_title_color: "#000000"
};
const unitSet = {
  label_level: "class",
  label_num: "20",
  label_font: "sans",
  label_size: "1",
  label_col: "#000000"
};
const legendSet = {
  legend_title1: "Groups",
  legend_title2: "Taxonomic levels",
  legend_title_font: "sans",
  legend_title_size: "14",
  legend_title_color: "#000000",
  legend_text_font: "sans",
  legend_text_size: "12",
  legend_text_color: "#000000"
};
const long_chapter = "2_composition/2.3_taxa_tree";
const chapter = "taxa_tree";
class TaxonomicTree extends Component {
  constructor(props) {
    super(props);
    this.state = {
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      tableTitle: "OTU表格",
      reset: false,
      isFold: false,

      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      unitSet: {
        ...unitSet
      },
      legendSet: {
        ...legendSet
      },
      img_data: "",
      download: {},
      runBool: false,
      updateBool: false,

      level_max: "genus",
      abund_top: "100",
      calculation: "sample",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      delGroup: ""
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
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
    this.taxaRecord({
      ...requestParams,
      project_id: this.project_id
    });
    this.taxaTreePubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.taxaRecord({
        ...requestParams,
        project_id: this.project_id
      });
      // }
    });
  }
  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.taxaTreePubSub);
  }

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

  selectChange = (name, value) => {
    if (name === "abund_top") {
      if (!reD.test(value)) {
        return;
      }
    }
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, legendSet, unitSet } = this.state;
    if (obj_name === "chartSet") {
      if (name === "top") {
        if (value.length && !reD.test(value)) {
          return;
        }
      }
      if (name === "color_type") {
        if (value === "group") {
          chartSet.color_name2 = "NPG";
          chartSet.top = "10";
          legendSet.legend_title1 = "Group";
        } else {
          chartSet.color_name1 = "AAAS";
          legendSet.legend_title1 = "Taxa";
        }
      }
      if (name === "color_name1" || name === "color_name2") {
        chartSet[name] = valueName[value];
      } else {
        chartSet[name] = value;
      }
    } else if (obj_name === "legendSet") {
      legendSet[name] = value;
    } else if (obj_name === "unitSet") {
      unitSet[name] = value;
    }
    this.setState({
      chartSet,
      unitSet,
      legendSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, legendSet, unitSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "unitSet") {
      if (name === "label_size") {
        if (value.length && !reAll.test(value)) {
          return;
        }
      } else {
        if (value.length && !reD.test(value)) {
          return;
        }
      }
      unitSet[name] = value;
    } else {
      legendSet[name] = value;
    }
    this.setState({
      themeSet,
      legendSet,
      unitSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, unitSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    } else if (obj_name === "unitSet") {
      if (type === "font") {
        unitSet["label_font"] = value;
      } else {
        unitSet["label_size"] = value;
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          legendSet["legend_title_font"] = value;
        } else {
          legendSet["legend_title_size"] = value;
        }
      } else {
        if (type === "font") {
          legendSet["legend_text_font"] = value;
        } else {
          legendSet["legend_text_size"] = value;
        }
      }
    }
    this.setState({
      themeSet,
      unitSet,
      legendSet
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, themeSet, legendSet, unitSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "unitSet") {
          unitSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          chartSet,
          themeSet,
          unitSet,
          legendSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "col_other"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("unitSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#color-button-unit", "unitSet", "label_col");
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }
  };

  // 运行
  submitClick = () => {
    let smap = [];
    let {
      chartSet,
      themeSet,
      unitSet,
      legendSet,
      treat,
      resultArr,
      level_max,
      abund_top,
      calculation,
      runBool
    } = this.state;

    if (!resultArr.length || runBool) {
      return;
    } else if (!(abund_top >= 20 && abund_top <= 1000)) {
      message.error("请输入正确的OTU/ASV丰度！");
      return;
    } else if (!(chartSet.top >= 5 && chartSet.top <= 50)) {
      message.warn("请填写正确的分类单元数目！");
      return;
    } else if (!(unitSet.label_num >= 5 && unitSet.label_num <= 50)) {
      message.warn("请填写正确的分类单元标签数目！");
      return;
    } else if (
      !(
        unitSet.label_size >= 0.1 &&
        unitSet.label_size <= 2 &&
        unitSet.label_size.length <= 3
      )
    ) {
      message.warn("请填写正确的分类单元标签字号比例！");
      return;
    }

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      treat: treat,
      arr: resultArr,
      level_max,
      calculation,
      abund_aft: abund_top
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!arr.length) {
      message.warn("分组不能空！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.taxa_tree, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      level_max,
      calculation,
      abund_aft: abund_top,
      plot_data: {
        ...chartSet,
        ...themeSet,
        ...unitSet,
        label_size: unitSet.label_size,
        ...legendSet
      }
    })
      .then(res => {
        if (res && res.data && res.data.code === 2000) {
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
            recordMsgSuccess(res.data.rnumber);
          } else {
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
            this.setState({
              recordValue: res.data.rnumber
            });
            this.taxaRecord(
              {
                record: res.data.rnumber,
                project_id: this.project_id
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
        message.error("运行失败，请重新提交！");
      });
  };

  // 获取数据
  taxaRecord = (params, type) => {
    let obj = type
      ? {}
      : {
          chartSet: {
            ...chartSet
          },
          themeSet: {
            ...themeSet
          },
          unitSet: {
            ...unitSet
          },
          legendSet: {
            ...legendSet
          }
        };
    handleFetchPostJson(processApi.taxa_record, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          let download = {
            png: res.data.result.png_url,
            pdf: res.data.result.pdf_url,
            svg: res.data.result.svg_url
          };
          this.setState({
            ...obj,
            download,
            img_data: res.data.result.img_data + `?key=${new Date().getTime()}`,
            level_max: res.data.level_max,
            abund_top: res.data.abund_aft,
            calculation: res.data.calculation
          });
          if (type && type !== "reload" && type !== "run") {
            message.success("更新任务已提交，请稍后选择刷新！");
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          updateBool: false
        });
      })
      .catch(err => {
        message.error("获取数据失败！");
        this.setState({
          updateBool: false
        });
      });
  };

  // 更新
  taxaPlot = () => {
    let { recordValue, chartSet, themeSet, unitSet, legendSet } = this.state;
    handleFetchPostJson(processApi.taxa_plot, {
      project_id: this.project_id,
      record: recordValue === "origin" ? null : recordValue,
      plot_data: {
        ...chartSet,
        ...themeSet,
        ...unitSet,
        label_size: unitSet.label_size,
        ...legendSet
      }
    })
      .then(res => {
        if (res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          let obj = {};
          if (recordValue === "origin") {
            obj = {
              project_id: this.project_id
            };
          } else {
            obj = {
              project_id: this.project_id,
              record: recordValue
            };
          }
          this.taxaRecord(obj, "update");
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
        this.setState({
          updateBool: false
        });
      })
      .catch(err => {
        this.setState({
          updateBool: false
        });
        message.error("更新失败，请重新提交！");
      });
  };
  updateChart = () => {
    const { chartSet, themeSet, unitSet, legendSet, updateBool } = this.state;
    if (updateBool) return;

    if (!(chartSet.top >= 5 && chartSet.top <= 50)) {
      message.warn("请填写正确的分类单元数目！");
      return;
    } else if (!(unitSet.label_num >= 5 && unitSet.label_num <= 50)) {
      message.warn("请填写正确的分类单元标签数目！");
      return;
    } else if (
      !(
        unitSet.label_size >= 0.1 &&
        unitSet.label_size <= 2 &&
        unitSet.label_size.length <= 3
      )
    ) {
      message.warn("请填写正确的分类单元标签字号比例！");
      return;
    }
    this.setState({
      updateBool: true
    });
    this.taxaPlot();
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    // console.log(value);
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.taxaRecord(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { download } = this.state;
    location.href = download[type];
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState({
          width: clientWidth * 1.0,
          height: clientHeight * 0.8
        });
      }
    }
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  storageButton = () => {
    const { recordValue, img_data } = this.state;
    const params = {
      project_info: {
        project_id: this.project_id,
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
      project_id: this.project_id
    };
    this.setState({
      delGroup: value
    });
    this.taxaRecord(params);
  };

  render() {
    const {
      reSet,
      recordValue,
      newPlan,
      activeKey,
      treat,
      resultArr,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      level_max,
      abund_top,
      calculation,
      chartSet,
      themeSet,
      unitSet,
      legendSet,
      img_data,
      runBool,
      updateBool,
      delGroup
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类等级树图"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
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
                <div
                  className="project-overview"
                  style={{
                    // minHeight: "480px",
                    // overflow: "auto",
                    // display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ position: "relative", height: "100%" }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        spinTime: 1000,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity",
                        reload: () => {
                          this.taxaRecord(
                            {
                              project_id: this.project_id,
                              record:
                                recordValue === "origin" ? null : recordValue
                            },
                            "reload"
                          );
                        }
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "calc(100% - 32px)"
                      }}
                    >
                      <Zmage src={img_data} style={{ width: "80%" }} />
                    </div>
                  </div>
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
                  <div className="no-table">
                    <img src={require("../../../image/no_data.png")} />
                    <div className="bottom-text">暂无表格数据</div>
                  </div>
                </div>
                {/* <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div> */}
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={classificationTree_data} />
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
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet,
                        delGroupFn: this.delGroupFn,
                        analysisType: "diversity"
                      }}
                    />
                    <div style={{ marginTop: 15 }}>
                      <SelectAnalysisComponent
                        value={level_max}
                        selectOptionsArr={[
                          "phylum",
                          "class",
                          "order",
                          "family",
                          "genus",
                          "species"
                        ]}
                        labelName="最高分类水平"
                        selectChange={value =>
                          this.selectChange("level_max", value)
                        }
                        isValue={true}
                      />
                      <InputAddonComponent
                        {...{
                          labelName: "OTU/ASV丰度",
                          placeholder: "取值范围20-1000",
                          inputValue: abund_top,
                          addonBefore: "Top",
                          onChange: e =>
                            this.selectChange("abund_top", e.target.value),
                          inputStyle: {
                            width: 179
                          },
                          labelNameStyle: {
                            color: "rgba(0, 0, 0, 0.4)",
                            fontWeight: 500
                          },
                          inputAddonStyle: {
                            marginBottom: 20
                          }
                        }}
                      />
                      {/* <SelectAnalysisComponent
                        value={abund_aft}
                        selectOptionsArr={["0,0.005"]}
                        labelName="丰度阈值"
                        selectChange={value =>
                          this.selectChange("abund_aft", value)
                        }
                        isValue={true}
                      /> */}
                      <RadioWordwrap
                        {...{
                          value: calculation,
                          labelName: "数据处理",
                          radioArr: [
                            {
                              name: "组内样本求均值",
                              value: "sample"
                            },
                            {
                              name: "按组求总体平均值",
                              value: "group"
                            }
                          ],
                          radioStyle: {
                            marginTop: 15
                          },
                          radioGroupSubStyle: {
                            marginRight: 0
                          },
                          labelNameStyle: {
                            marginRight: 44,
                            color: "rgba(0, 0, 0, 0.4)"
                          },
                          radioChange: e => this.selectChange("calculation", e)
                        }}
                      />
                    </div>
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
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div style={{ display: "flex" }}>
                            <SelectComponent
                              labelName="着色方式"
                              labelClass={true}
                              selectOptionsArr={[
                                "group",
                                "phylum",
                                "class",
                                "order",
                                "family",
                                "genus",
                                "species"
                              ]}
                              value={chartSet.color_type}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_type"
                                )
                              }
                            />
                            <Tooltip
                              title={
                                <span>
                                  当着色方式为group时，
                                  <br />
                                  以分组丰度比例填充圆
                                  <br />
                                  点为饼图；当着色方式
                                  <br />
                                  为分类水平时，以该圆
                                  <br />
                                  点的分类学归属填充
                                  <br />
                                  该圆点为实心点。
                                </span>
                              }
                            >
                              <Icon
                                type="question-circle"
                                style={{
                                  marginTop: 24,
                                  marginLeft: 5,
                                  fontSize: 16,
                                  color: "#ccc"
                                }}
                              />
                            </Tooltip>
                          </div>
                          {/* <SelectComponent
                            labelName="分组颜色"
                            labelClass={true}
                            disabled={
                              chartSet.color_type !== "group" ? true : false
                            }
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_name1}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name1"
                              )
                            }
                          /> */}
                          <SelectIconColumnComponent
                            // disabled={
                            //   chartSet.color_type !== "group" ? true : false
                            // }
                            labelClass={true}
                            labelName="圆点颜色"
                            value={nameValue[chartSet.color_name1]}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name1"
                              )
                            }
                          />
                          {/* <SelectComponent
                            labelName="分类单元颜色"
                            labelClass={true}
                            disabled={
                              chartSet.color_type === "group" ? true : false
                            }
                            selectOptionsArr={["AAAS", "NPG"]}
                            value={chartSet.color_name2}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name2"
                              )
                            }
                          /> */}

                          <InputAddonComponent
                            {...{
                              labelName: "分类单元数目",
                              placeholder: "取值范围：5-50",
                              disabled:
                                chartSet.color_type === "group" ? true : false,
                              inputValue: chartSet.top,
                              onChange: e =>
                                this.selectChartChange(
                                  e.target.value,
                                  "chartSet",
                                  "top"
                                ),
                              inputAddonStyle: {
                                marginTop: 15,
                                marginBottom: 15
                              },
                              inputStyle: {
                                width: 219,
                                marginLeft: 16
                              },
                              labelNameStyle: {
                                fontFamily: "PingFang SC"
                              }
                            }}
                          />
                          <ColpickComponent
                            labelClass={true}
                            bg_color={chartSet.col_other}
                            color_button={"color-button-chartSet"}
                            label_name="Other颜色"
                          />
                          <SelectIconColumnComponent
                            // disabled={
                            //   chartSet.color_type === "group" ? true : false
                            // }
                            labelName="圈线颜色"
                            labelClass={true}
                            value={nameValue[chartSet.color_name2]}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name2"
                              )
                            }
                          />
                          <RadioWordwrap
                            {...{
                              value: chartSet.taxa_italic,
                              labelName: "物种名斜体",
                              radioArr: [
                                {
                                  name: "是",
                                  value: "italic"
                                },
                                {
                                  name: "否",
                                  value: "plain"
                                }
                              ],
                              radioStyle: {
                                marginTop: 15
                              },
                              radioGroupSubStyle: {
                                marginRight: 0
                              },
                              labelNameStyle: {
                                marginRight: 30,
                                fontWeight: "normal",
                                color: "rgba(0, 0, 0, 0.6)",
                                fontFamily: "PingFang SC"
                              },
                              radioChange: e =>
                                this.selectChartChange(
                                  e,
                                  "chartSet",
                                  "taxa_italic"
                                )
                            }}
                          />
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
                          modalTitle="文本样式"
                          isImage={true}
                          isValue={true}
                          inputValue={themeSet.main_title}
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
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "themeSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="分类单元标签设置"
                      key="unitSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={[
                              "phylum",
                              "class",
                              "order",
                              "family",
                              "genus",
                              "species",
                              "none"
                            ]}
                            value={unitSet.label_level}
                            labelName="水平"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "unitSet",
                                "label_level"
                              )
                            }
                          />

                          <InputAddonComponent
                            {...{
                              labelName: "数目",
                              onChange: e =>
                                this.inputChartChange(
                                  e.target.value,
                                  "unitSet",
                                  "label_num"
                                ),
                              placeholder: "取值范围5-50",
                              value: unitSet.label_num,
                              labelNameStyle: {
                                fontFamily: "PingFang SC"
                              },
                              inputStyle: {
                                width: 220,
                                marginLeft: 62
                              },
                              inputAddonStyle: {
                                marginTop: 15,
                                marginBottom: 15
                              }
                            }}
                          />
                          <SelectComponent
                            labelName="字体"
                            selectOptionsArr={["sans", "serif", "mono"]}
                            value={unitSet.label_font}
                            selectChartChange={value =>
                              this.selecteOtherChange(value, "font", "unitSet")
                            }
                          />
                          <InputAddonComponent
                            {...{
                              labelName: "字号比例",
                              onChange: e =>
                                this.inputChartChange(
                                  e.target.value,
                                  "unitSet",
                                  "label_size"
                                ),
                              placeholder: "取值范围0.1-2.0",
                              value: unitSet.label_size,
                              labelNameStyle: {
                                fontFamily: "PingFang SC"
                              },
                              inputStyle: {
                                width: 220,
                                marginLeft: 34
                              },
                              inputAddonStyle: {
                                marginTop: 15,
                                marginBottom: 15
                              }
                            }}
                          />
                          <ColpickComponent
                            bg_color={unitSet.label_col}
                            color_button={"color-button-unit"}
                            label_name="颜色"
                          />
                          {/* <TitleModalComponent
                          type="tag"
                          isImage={true}
                          bg_color={unitSet.label_col}
                          color_button={"color-button-unit"}
                          fontsizeValue={unitSet.label_size}
                          fontValue={unitSet.label_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "unitSet");
                          }}
                        /> */}
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div style={{ marginTop: 15, marginBottom: 24 }}>
                          <InputAddonComponent
                            {...{
                              labelName: "标题1",
                              placeholder: "请输入分组/物种的标题",
                              onChange: e =>
                                this.inputChartChange(
                                  e.target.value,
                                  "legendSet",
                                  "legend_title1"
                                ),
                              value: legendSet.legend_title1,
                              labelNameStyle: {
                                fontFamily: "PingFang SC",
                                fontWeight: 500
                              },
                              inputStyle: {
                                width: 220,
                                marginLeft: 54
                              }
                            }}
                          />
                        </div>
                        <InputAddonComponent
                          {...{
                            labelName: "标题2",
                            placeholder: "请输入分类水平的标题",
                            onChange: e =>
                              this.inputChartChange(
                                e.target.value,
                                "legendSet",
                                "legend_title2"
                              ),
                            value: legendSet.legend_title2,
                            labelNameStyle: {
                              fontFamily: "PingFang SC",
                              fontWeight: 500
                            },
                            inputStyle: {
                              width: 220,
                              marginLeft: 54
                            }
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          modalTitle="标题样式"
                          isImage={true}
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />
                        <TitleModalComponent
                          type="tag"
                          isImage={true}
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "legendSet");
                          }}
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
                    {updateBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        更新中
                      </span>
                    ) : (
                      "更新绘图"
                    )}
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

export default TaxonomicTree;
