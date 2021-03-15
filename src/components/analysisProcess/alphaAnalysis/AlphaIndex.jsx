import React, { Component } from "react";
import {
  Tabs,
  Icon,
  Collapse,
  Checkbox,
  Modal,
  message,
  Menu,
  Dropdown,
  Tooltip
} from "antd";
import PubSub from "pubsub-js";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import arrayMove from "array-move";
import {
  RadioAnalysisComponent,
  CheckboxComponent,
  InputComponent,
  SelectIconColumnComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SortContainer from "../../common/analysisCommon/SortContainer";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { alphaIndex_data } from "../../../utils/collapseData";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import store from "../../../redux/config/Store";
import { history } from "../../../App";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import Zmage from "react-zmage";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const allSelected = [
  "Chao1",
  "Faith_pd",
  "Goods_coverage",
  "Shannon",
  "Simpson",
  "Pielou_e",
  "Observed_species"
];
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
const flatArr = [
  {
    name: "指数表",
    type: "3.1_index"
  },
  {
    name: "Chao1事后检验表",
    type: "Chao1_poc-test_Pvalue"
  },
  {
    name: "Goods_coverage事后检验表",
    type: "Goods_coverage_poc-test_Pvalue"
  },
  {
    name: "Shannon事后检验表",
    type: "Shannon_poc-test_Pvalue"
  },
  {
    name: "Simpson事后检验表",
    type: "Simpson_poc-test_Pvalue"
  },
  {
    name: "Pielou_e事后检验表",
    type: "Pielou_e_poc-test_Pvalue"
  },
  {
    name: "Observed_species事后检验表",
    type: "Observed_species_poc-test_Pvalue"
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
const long_chapter = "3_alpha_div/3.1_index";
const chapter = "index";

class AlphaIndex extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checkGroup: [],
      modalVisible: false,
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        color_name: "first_color", //NPG
        add_grid: true,
        box_width: "0.8"
      },
      themeSet: {
        main_title: "",
        main_title_font: "serif",
        main_title_size: "8",
        main_title_color: "#000000",
        subtitle_font: "serif",
        subtitle_size: "8",
        subtitle_color: "#000000"
      },
      xAxisSet: {
        x_text_size: "8",
        x_text_font: "serif",
        x_text_rotate: "90",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_text_size: "8",
        y_text_font: "serif",
        y_text_color: "#000000",
        y_text_rotate: "90"
      },
      legendSet: {
        legend_title: "",
        legend_title_font: "serif",
        legend_title_size: "8",
        legend_title_color: "#000000",
        legend_text_font: "serif",
        legend_text_size: "8",
        legend_text_color: "#000000"
      },
      recordValue: "origin",
      newPlan: true,
      treat: "",
      resultArr: [],
      activeKey: "1",
      kw: "1",
      dunn: "1",
      index: [],
      reSet: false,
      tag: true,
      optionsWithDisabled: [
        { label: "Chao1", value: "Chao1", disabled: false },
        { label: "Faith_pd", value: "Faith_pd", disabled: false },
        { label: "Goods_coverage", value: "Goods_coverage", disabled: false },
        { label: "Shannon", value: "Shannon", disabled: false },
        { label: "Simpson", value: "Simpson", disabled: false },
        { label: "Pielou_e", value: "Pielou_e", disabled: false },
        {
          label: "Observed_species",
          value: "Observed_species",
          disabled: false
        }
      ],
      img_data: "",
      png_url: "",
      pdf_url: "",
      svg_url: "",
      tab: "3.1_index",
      reSet: false,
      table_data: {},
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      updateing: false,
      drawing: false,
      isFold: false,
      delGroup: "",
      flatArr: flatArr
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
    handleFetchPostJson("imdiv/faith_pd/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const { optionsWithDisabled, checkGroup, flatArr } = this.state;
        let flatArr1 = [];
        if (res.data.tag) {
          let obj = {};
          obj["name"] = "Faith_pd事后检验表";
          obj["type"] = "Faith_pd_poc-test_Pvalue";
          flatArr.push(obj);
          flatArr1 = flatArr;
        } else {
          flatArr1 = flatArr;
        }
        optionsWithDisabled[1]["disabled"] = !res.data.tag;
        optionsWithDisabled.forEach(item => {
          if (!item.disabled) {
            checkGroup.push(item.value);
          }
        });
        this.setState(
          {
            optionsWithDisabled: optionsWithDisabled,
            checkGroup: checkGroup,
            index: checkGroup,
            flatArr: flatArr1
          },
          () => {
            this.sequence({
              ...requestParams,
              project_id: this.state.project_id
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
    this.indexPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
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
    });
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

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };

  determineClick = (type, name) => {
    if (this.state.table_data[type] === undefined) {
      message.warning("暂无此表格!");
      return false;
    }
    const originalResponse = dataReorganization(this.state.table_data[type]);
    this.setState(
      {
        reSet: true,
        columns: originalResponse.columns,
        originalData: originalResponse.data,
        columns_backend: originalResponse.columns,
        plainOptions: originalResponse.plainOptions,
        dataSource: originalResponse.data,
        tab: type,
        table_title: name
      },
      () => {
        this.setState({
          reSet: false
        });
      }
    );
  };

  onCheckBoxGroupChange = groupArr => {
    this.setState({
      checkGroup: groupArr,
      index: groupArr
    });
  };

  allSelectButton = () => {
    this.setState({
      checkGroup: allSelected,
      index: allSelected
    });
  };

  modalClick = () => {
    if (this.state.checkGroup.length > 1) {
      this.setState({
        modalVisible: true
      });
    } else {
      message.warning("请选择分组！");
    }
  };

  canCelButton = () => {
    this.setState({
      checkGroup: [],
      index: []
    });
  };

  onOk = () => {
    this.setState({ modalVisible: false });
  };

  canCelModalButton = () => {
    this.setState({ modalVisible: false });
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    this.setState({
      checkGroup: arrayMove(this.state.checkGroup, oldIndex, newIndex),
      index: arrayMove(this.state.checkGroup, oldIndex, newIndex)
    });
  };

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const { chartSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, chartSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "chartSet") {
      chartSet[name] = value !== "" ? value : "0.8";
    } else {
      legendSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      if (style === "title") {
        if (type === "font") {
          themeSet["main_title_font"] = value;
        } else {
          themeSet["main_title_size"] = value;
        }
      } else {
        if (type === "font") {
          themeSet["subtitle_font"] = value;
        } else {
          themeSet["subtitle_size"] = value;
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (type === "font") {
        xAxisSet["x_text_font"] = value;
      } else {
        xAxisSet["x_text_size"] = value;
      }
    } else if (obj_name === "yAxisSet") {
      if (type === "font") {
        yAxisSet["y_text_font"] = value;
      } else {
        yAxisSet["y_text_size"] = value;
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
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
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
          legendSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          legendSet: legendSet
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
        this.bindColpickMethods(
          "#color-sub-button",
          "themeSet",
          "subtitle_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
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
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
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

  submitClick = () => {
    let smap = [];
    let {
      index,
      kw,
      dunn,
      treat,
      resultArr,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      checkGroup
    } = this.state;
    let count = 0;
    let groupSampleBool = false;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      index: index,
      kw: kw,
      dunn: dunn,
      treat: treat,
      arr: resultArr,
      checkGroup: checkGroup
    };
    arr = arr.filter(item => item.status === true);
    arr.forEach(item => {
      count = 0;
      item.list.forEach(val => {
        if (val.status) {
          ++count;
          smap.push(val.value);
        }
      });
      if (!groupSampleBool && count < 3) {
        groupSampleBool = true;
      }
    });
    if (groupSampleBool) {
      message.warn("各分组的样本数大于等于3！");
      return;
    }
    if (arr.length < 2) {
      message.warn("该分析需要分组数≥2，且各分组的样本数≥3!");
      return;
    }
    if (checkGroup.length == 0) {
      message.warn("请选择多样性指数！");
      return;
    }
    let isGroup = false,
      isSamples = false;
    if (arr.length >= 2) {
      isGroup = true;
    }
    arr.forEach(item => {
      item["statusArr"] = [];
      item.list.forEach(data => {
        if (data.status) {
          item["statusArr"].push(true);
        }
      });
    });
    isSamples = arr.every(item => {
      return item.statusArr.length >= 1;
    });

    const chartSetBack_up = { ...chartSet };
    chartSetBack_up["color_name"] = colorArr[chartSet["color_name"]];
    let chartObj = Object.assign(
      {},
      chartSetBack_up,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    );

    // if (isSamples && isGroup) {
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/index/", {
      project_id: this.state.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      index: index,
      kw: kw,
      dunn: dunn,
      plot_para: chartObj
    }).then(res => {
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
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>
                记录号为：{res.data.rnumber}
              </span>
            </span>
          );
        } else {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        updateing: false
      });
    });
    // } else {
    //   message.warning("组数必须大于等于1，每组的样本数必须大于等于1");
    // }
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/index_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const index_data = res.data.table["3.1_index"];
        const originalResponse = dataReorganization(index_data);
        this.setState(
          {
            img_data: res.data.show_data.img_data,
            png_url: res.data.show_data.png_url,
            pdf_url: res.data.show_data.pdf_url,
            svg_url: res.data.show_data.svg_url,
            table_data: res.data.table,
            tab: "3.1_index",
            reSet: true,
            loading: false,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            table_title: "指数表"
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
    let obj = params.kw
      ? {}
      : {
          kw: "1",
          dunn: "1",
          index: this.state.checkGroup
        };
    this.setState({
      ...obj,
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    window.location.href = this.state[`${type}_url`];
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  updateChart = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      recordValue
    } = this.state;
    this.setState({
      drawing: true
    });

    const chartSetBack_up = { ...chartSet };
    chartSetBack_up["color_name"] = colorArr[chartSet["color_name"]];
    let params = {
      project_id: this.state.project_id,
      record: recordValue === "origin" ? null : recordValue,
      plot_para: Object.assign(
        {},
        chartSetBack_up,
        themeSet,
        xAxisSet,
        yAxisSet,
        legendSet
      )
    };
    handleFetchPostJson("imdiv/index_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        message.success("绘制成功！");
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        drawing: false
      });
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.indexPubSub);
  }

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
    this.setState({
      delGroup: value
    });
    this.sequence(params);
  };

  render() {
    const {
      checkGroup,
      modalVisible,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      kw,
      dunn,
      newPlan,
      recordValue,
      img_data,
      tab,
      reSet,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      drawing,
      table_title,
      delGroup,
      flatArr
    } = this.state;

    const menu = (
      <Menu>
        {flatArr.map(item => (
          <Menu.Item
            key={item.type}
            onClick={() => {
              this.determineClick(item.type, item.name);
            }}
          >
            <div
              style={{
                textAlign: "center",
                color: tab === item.type ? "#1d6af2" : "inherit"
              }}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );

    return (
      <div className="analysis-container">
        <Modal
          visible={modalVisible}
          okText="确认"
          cancelText="取消"
          title="作图顺序调整"
          onOk={this.onOk}
          onCancel={this.canCelModalButton}
        >
          <div className="modal-container">
            <div style={{ marginBottom: "20px" }}>拖动标签排序</div>
            <SortContainer
              arr={this.state.checkGroup}
              axis="y"
              onSortEnd={this.onSortEnd}
            />
          </div>
        </Modal>
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="Alpha多样性指数"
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
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      analysisType: "diversity"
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
                <div className="project-overview left-process-overview asvOtu-project-overview">
                  <Tooltip
                    title={
                      <span>
                        本表仅展示部分数据，
                        <br />
                        可点击下载全部数据
                      </span>
                    }
                    placement="top"
                    overlayStyle={{ whiteSpace: "nowrap" }}
                  >
                    <Dropdown
                      trigger={["click"]}
                      overlay={menu}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("asvOtu");
                      }}
                    >
                      <div id="asvOtu">
                        <IconFont
                          icon="icon-g_form"
                          style={{ marginRight: "5px" }}
                        />
                        <span>表格切换</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </Tooltip>

                  <TableTitleComponent
                    title={table_title}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={reSet}
                    fileName={tab}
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
                  <CollapseComponent collapseData={alphaIndex_data} />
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
                    <div className="element-detail">
                      <span
                        className="form-content-label checkbox-group-label"
                        style={{ verticalAlign: 15 }}
                      >
                        指数选择
                      </span>
                      <Checkbox.Group
                        options={this.state.optionsWithDisabled}
                        disabled={false}
                        value={checkGroup}
                        onChange={this.onCheckBoxGroupChange}
                        className="check-box-group-detail check-box-group-label"
                      />
                    </div>
                    <div
                      className="form-details"
                      style={{
                        display: "flex",
                        marginTop: "10px",
                        marginLeft: "100px",
                        marginBottom: "20px"
                      }}
                    >
                      <div
                        className={
                          checkGroup.length != allSelected.length
                            ? "button-select left-button"
                            : "button-disabled left-button"
                        }
                        onClick={this.allSelectButton}
                      >
                        <IconFont icon="icon-select1" />
                        <span className="button-label">全选</span>
                      </div>
                      <div
                        className={
                          checkGroup.length > 1
                            ? "button-select middle-button"
                            : "button-disabled middle-button"
                        }
                        onClick={this.modalClick}
                      >
                        <IconFont icon="icon-select1" />
                        <span className="button-label">作图顺序</span>
                      </div>
                      <div
                        className="button-select right-button"
                        onClick={this.canCelButton}
                      >
                        <IconFont icon="icon-select1" />
                        <span className="button-label">重新选择</span>
                      </div>
                    </div>

                    <RadioAnalysisComponent
                      labelName="显著性分析"
                      radioValue={kw}
                      radioList={[
                        { value: "1", name: "是" },
                        {
                          value: "0",
                          name: "否"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "kw")}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="事后检查"
                      radioValue={dunn}
                      radioList={[
                        { value: "1", name: "是" },
                        {
                          value: "0",
                          name: "否"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "dunn")}
                      isValue={true}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {updateing ? (
                    <div className="form-content-button">
                      <Icon type="loading" /> 运行中
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )}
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
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网格线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <InputComponent
                            labelName="面板宽度"
                            placeholder="[0.01-2.00] 两位小数,默认为0.8"
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "chartSet",
                                "box_width"
                              )
                            }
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

                        <TitleModalComponent
                          modalTitle="副标题样式"
                          bg_color={themeSet.subtitle_color}
                          color_button={"color-sub-button"}
                          fontsizeValue={themeSet.subtitle_size}
                          fontValue={themeSet.subtitle_font}
                          type="tag"
                          isImage={true}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "themeSet",
                              "tag"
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
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis-text"}
                          type="tag"
                          isRotate={true}
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          isImage={true}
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
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxis-text"}
                          type="tag"
                          isRotate={true}
                          rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          isImage={true}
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
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          isImage={true}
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
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          isImage={true}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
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
                  {drawing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 更新中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default AlphaIndex;
