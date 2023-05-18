import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, Checkbox, message, Spin, Select } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import { IconFont } from "../../common/IconFontComponent";
import { history } from "./../../../App";
import { customPanelStyle } from "../../../utils/utils";
import { trend_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization,
  renderOptionMethod
} from "../../../utils/tableMethods";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  InputAnalysisComponent,
  ColpickComponent,
  RadioAnalysisComponent,
  SelectAnalysisComponent,
  IconFoldComponent,
  SelectComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import store from "@/redux/store";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { handleFetchPostJson } from "../../../request/request";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
Exporting(Highcharts);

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

const lineShapeArr = [
  {
    value: "Solid",
    name: (
      <img
        src={require("../../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "LongDash",
    name: (
      <img
        src={require("../../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "Dot",
    name: (
      <img src={require("../../../image/point.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "ShortDashDot",
    name: (
      <img
        src={require("../../../image/dash_dot.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "LongDashDot",
    name: (
      <img
        src={require("../../../image/long_dash.png")}
        style={{ width: 180 }}
      />
    )
  }
];

const long_chapter = "5_diffExp/5.5_trend";
const chapter = "trend";

class Trend extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      chartSet: {
        add_grid: true,
        number: false,
        line_width: 2.0,
        line_color: "#1759e8",
        lineShape: "Solid"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: "0"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },

      width: 0,
      height: 0,
      isFold: false,

      updateing: false,
      recordValue: "origin",
      newPlan: true,
      treat: "",
      refresh: true,
      treat_detail: [],

      FC: "",
      sigMethod: "",
      sigLevel: "",
      base_record: "",
      recordArr: [],

      subcluster: "9",
      data_processing: false,
      scale: "row",
      clustering_method: "complete",
      clustering_method_option: ["complete", "average", "single"],
      clustering_distance: "euclidean",
      clustering_distance_option: ["euclidean", "manhattan"],

      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      xls_url: "",

      series_arr: [],
      categories: [],
      series: [],
      series_name_arr: [],
      series_name: "",
      renameArr: [],
      renameVisible: false
    };
  }

  componentDidMount() {
    let { state } = this.props.location;
    if (!state || (state && state.state === "failed")) {
      this.sequence({ project_id: this.state.project_id });
    }
    this.getDetailList();
    this.trendPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      let requestParams = {};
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
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      history.push(location.pathname);
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey:
          data.operateType === "taskRoute" && data.state === "successful"
            ? "2"
            : preState.activeKey
      }));
      this.getDetailList({
        ...requestParams,
        project_id: this.state.project_id
      });
    });
  }

  getDetailList = params => {
    let { state } = this.props.location;
    handleFetchPostJson("trans/stats_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let recordArr = [];
        res.data.record_list &&
          res.data.record_list.forEach(item => {
            recordArr.push(item.record);
          });
        this.setState({
          recordArr: recordArr,
          base_record: recordArr[0],
          record_list: res.data.record_list,
          FC: res.data.record_list[0] ? res.data.record_list[0].FC : "",
          sigLevel: res.data.record_list[0]
            ? res.data.record_list[0].sigLevel
            : "",
          sigMethod: res.data.record_list[0]
            ? res.data.record_list[0].sigMethod
            : "",
          treat_detail: res.data.record_list[0]
            ? res.data.record_list[0].treat_detail
            : []
        });
        if (params) {
          this.sequence(params);
        } else if (state && state.state !== "failed") {
          this.sequence({
            project_id: this.state.project_id,
            record: state.record || state.name
          });
          this.setState({
            activeKey: "2",
            recordValue: state.record || state.name
          });
          history.push(location.pathname);
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content-trend");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.78
          },
          () => {
            this.drawTrend();
          }
        );
      }
    }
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

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  drawTrend = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet, categories, series } =
      this.state;
    this.diffStatsCharts = Highcharts.chart("highcharts-trend", {
      chart: {
        type: "line"
      },
      colors: [chartSet.line_color],
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        categories: categories,
        title: {
          text: xAxisSet.x_title,
          style: {
            color: xAxisSet.x_title_color,
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          rotation: Number(xAxisSet.x_text_rotate),
          style: {
            color: xAxisSet.x_text_color,
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        title: {
          text: yAxisSet.y_title,
          style: {
            color: yAxisSet.y_title_color,
            fontSize: yAxisSet.y_title_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            color: yAxisSet.y_text_color,
            fontSize: yAxisSet.y_text_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      plotOptions: {
        line: {
          dataLabels: {
            enabled: chartSet.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          dashStyle: chartSet.lineShape,
          enableMouseTracking: true
        },
        series: {
          lineWidth: chartSet.line_width
        }
      },
      legend: {
        enabled: false
      },
      series: [series]
    });
  };

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    this.diffStatsCharts.update({
      yAxis: {
        gridLineWidth: value ? 1 : 0
      },
      xAxis: {
        gridLineWidth: value ? 1 : 0
      }
    });
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (obj_name == "chartSet") {
      this.diffStatsCharts.update({
        colors: valueArr[value]
      });
      if (name == "line_width" || name == "lineShape") {
        this.resizeChange();
      }
    }
    if (obj_name == "xAxisSet") {
      this.diffStatsCharts.update({
        xAxis: {
          labels: {
            rotation: Number(value)
          }
        }
      });
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else {
      yAxisSet[name] = value;
    }
    this.diffStatsCharts.update({
      title: {
        text: themeSet.main_title
      },
      xAxis: {
        title: {
          text: xAxisSet.x_title
        }
      },
      yAxis: {
        title: {
          text: yAxisSet.y_title
        }
      }
    });
    this.setState({
      themeSet: themeSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      if (style === "title") {
        if (type === "font") {
          themeSet.main_title_font = value;
        } else {
          themeSet.main_title_size = value;
        }
      } else {
        if (type === "font") {
          themeSet.subtitle_font = value;
        } else {
          themeSet.subtitle_size = value;
        }
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        if (type === "font") {
          xAxisSet.x_title_font = value;
        } else {
          xAxisSet.x_title_size = value;
        }
      } else {
        if (type === "font") {
          xAxisSet.x_text_font = value;
        } else {
          xAxisSet.x_text_size = value;
        }
      }
    } else {
      if (style === "title") {
        if (type === "font") {
          yAxisSet.y_title_font = value;
        } else {
          yAxisSet.y_title_size = value;
        }
      } else {
        if (type === "font") {
          yAxisSet.y_text_font = value;
        } else {
          yAxisSet.y_text_size = value;
        }
      }
    }

    this.diffStatsCharts.update({
      title: {
        style: {
          fontSize: themeSet.main_title_size,
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        title: {
          style: {
            fontSize: xAxisSet.x_title_size,
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          style: {
            fontSize: xAxisSet.x_text_size,
            fontFamily: xAxisSet.x_text_font
          }
        }
      },
      yAxis: {
        title: {
          style: {
            fontSize: yAxisSet.y_title_size,
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            fontSize: yAxisSet.y_text_size,
            fontFamily: yAxisSet.y_text_font
          }
        }
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
        } else {
          yAxisSet[name] = `#${hex}`;
        }

        this.diffStatsCharts.update({
          colors: [chartSet.line_color],
          title: {
            style: {
              color: themeSet.main_title_color
            }
          },
          xAxis: {
            title: {
              style: {
                color: xAxisSet.x_title_color
              }
            },
            labels: {
              style: {
                color: xAxisSet.x_text_color
              }
            }
          },
          yAxis: {
            title: {
              style: {
                color: yAxisSet.y_title_color
              }
            },
            labels: {
              style: {
                color: yAxisSet.y_text_color
              }
            }
          }
        });

        this.setState({
          chartSet: chartSet,
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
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
          "#color-button-chartSet",
          "chartSet",
          "line_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.trendPubSub);
  }

  exportFile = type => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "趋势分析",
      type: type,
      size: [width, height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  selectChange = (name, value) => {
    if (name === "base_record") {
      let { record_list, FC, sigLevel, sigMethod, treat_detail } = this.state;
      record_list.forEach(item => {
        if (value === item.record) {
          FC = item.FC;
          sigLevel = item.sigLevel;
          sigMethod = item.sigMethod;
          treat_detail = item.treat_detail;
        }
      });
      this.setState({
        treat_detail: treat_detail,
        FC: FC,
        sigLevel: sigLevel,
        sigMethod: sigMethod,
        [name]: value
      });
    } else {
      this.setState({
        [name]: value
      });
    }
  };
  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };
  inputAnalysisChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  recordSelect = (value, type) => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    if (type) {
      PubSub.publish("intelligentRecord", {
        type: "intelligentRecordDel",
        record: this.state.recordValue
      });
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  submitClick = () => {
    let {
      project_id,
      base_record,
      FC,
      sigMethod,
      sigLevel,
      scale,
      data_processing,
      subcluster,
      clustering_distance,
      clustering_method,
      treat_detail
    } = this.state;

    let planValue = "",
      groupArr = [],
      smap = [];

    let type = Object.prototype.toString.call(treat_detail);

    if (type === "[object Array]") {
      let keys = Object.keys(treat_detail[0]);
      let newArr = treat_detail[0][keys[0]];
      let groupArrOther = [];
      newArr.forEach(item => {
        let obj = {};
        obj.list = [];
        obj.group = Object.keys(item)[0];
        obj.status = true;
        groupArrOther.push(obj);
        item[Object.keys(item)[0]].forEach((items, index) => {
          let objs = {};
          objs.value = items;
          objs.status = true;
          obj.list.push(objs);
        });
      });
      planValue = keys[0];
      groupArr = groupArrOther;
    } else {
      planValue = treat_detail.treat;
      groupArr = treat_detail.arr;
    }

    groupArr.forEach(item => {
      if (item.status) {
        item.list.forEach(data => {
          if (data.status) {
            smap.push(data.value);
          }
        });
      }
    });

    let jmap = {
      treat: planValue,
      arr: groupArr,
      base_record: base_record
    };

    this.setState({
      updateing: true
    });
    handleFetchPostJson("trans/trend/", {
      project_id,
      treat: planValue,
      smap: smap,
      jmap: jmap,
      FC: FC,
      sigMethod: sigMethod,
      sigLevel: sigLevel,
      scale: scale,
      data_processing: data_processing,
      subcluster: subcluster,
      clustering_distance: clustering_distance,
      clustering_method: clustering_method,
      base_record: base_record === "origin" ? null : base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "transcriptome"
        });
        this.setState({
          updateing: false
        });
        if (res.data.is_async) {
          message.success(
            `分析任务已提交,请稍后选择刷新,记录号为：${res.data.rnumber}`
          );
        } else {
          this.setState({ recordValue: res.data.rnumber });
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else {
        this.setState({
          updateing: false
        });
        message.error(res.data.message);
      }
    });
  };

  objectOrder(obj) {
    var newkey = Object.keys(obj).sort();
    var newObj = {};
    for (var i = 0; i < newkey.length; i++) {
      newObj[newkey[i]] = obj[newkey[i]];
    }
    return newObj;
  }

  sequence = params => {
    this.setState({
      loading: true,
      isSpin: true
    });
    handleFetchPostJson("trans/trend_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        const response = res.data;
        const table_data = res.data.res.cluster_file.show_data || [];
        const originalResponse = dataReorganization(table_data);
        const plot_data = res.data.res.json_data.broken_line;
        let categories_other = [],
          series_arr = [],
          series_name_arr = [];

        for (let key in this.objectOrder(plot_data)) {
          let obj = {};
          obj.name = key;
          obj.data = [];
          series_name_arr.push(key);
          for (let keys in this.objectOrder(plot_data[key])) {
            categories_other.push(keys);
            obj.data.push(plot_data[key][keys]);
          }
          series_arr.push(obj);
        }
        let categories = [...new Set([...categories_other])];
        let themeSet = this.state.themeSet;
        themeSet.main_title = series_name_arr[0];
        let renameArr = [];
        categories.forEach(item => {
          renameArr.push(item);
        });
        this.setState(
          {
            series_arr: series_arr,
            categories: categories,
            series: series_arr[0],
            series_name_arr: series_name_arr,
            series_name: series_name_arr[0],
            themeSet: themeSet,
            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            xls_url: res.data.res.cluster_file.down_link || "",
            renameArr: renameArr,
            isSpin: false,
            FC: response.FC,
            base_record:
              response.base_record === null ? "origin" : response.base_record,
            clustering_distance: response.clustering_distance,
            clustering_method: response.clustering_method,
            data_processing: response.data_processing,
            scale: response.scale,
            sigLevel: response.sigLevel,
            sigMethod: response.sigMethod,
            subcluster: response.subcluster,
            treat_detail: response.treat_detail
          },
          () => {
            this.setState({
              reSet: false
            });
            this.resizeChange();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  compareChange = value => {
    const { series_arr, themeSet } = this.state;
    let data = [];
    series_arr.forEach(item => {
      if (item.name == value) {
        data = item;
      }
    });
    themeSet.main_title = value;
    this.setState(
      {
        series_name: value,
        series: data,
        themeSet: themeSet
      },
      () => {
        this.resizeChange();
      }
    );
  };

  storageButton = () => {
    const { project_id, recordValue } = this.state;
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: this.state.series_name,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  showRename = obj => {
    this.setState(obj);
    if (obj.renameArr && obj.renameArr.length) {
      const { categories } = this.state;
      obj.renameArr.forEach((item, index) => {
        categories[index] = item;
      });
      this.setState(
        {
          renameArr: obj.renameArr,
          categories: categories
        },
        () => {
          this.resizeChange();
        }
      );
    }
  };

  render() {
    const {
      width,
      height,
      subcluster,
      data_processing,
      clustering_method,
      clustering_method_option,
      clustering_distance,
      clustering_distance_option,
      scale,
      newPlan,
      recordValue,
      refresh,
      updateing,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plainOptions,
      dataSource,
      columns,
      loading,
      sigLevel,
      sigMethod,
      base_record,
      FC,
      recordArr,
      treat_detail,
      isSpin,
      series_name_arr,
      series_name,
      renameVisible,
      renameArr
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="趋势分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-trend">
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
                <div style={{ marginBottom: "15px", position: "relative" }}>
                  <AnalysisRecordComponent
                    {...{
                      refresh: refresh,
                      spinTime: 1000,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      showHideRename: this.showRename,
                      rename: true,
                      renameVisible,
                      renameArr,
                      qzv: false,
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
                  <div className="compare-select">
                    <span>比较方案：</span>
                    <Select
                      style={{ width: "150px" }}
                      value={series_name}
                      onChange={this.compareChange}
                    >
                      {renderOptionMethod(series_name_arr)}
                    </Select>
                  </div>
                </div>
                <div className="project-overview-other chart-container">
                  {isSpin ? (
                    <div
                      className="charts"
                      style={{ paddingTop: "25%" }}
                      key="chart1"
                    >
                      <Spin size="large" tip="loading" />
                    </div>
                  ) : (
                    <div
                      className="charts"
                      id="highcharts-trend"
                      key="chart2"
                      style={{ width: width, height: height }}
                    ></div>
                  )}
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
                    title="趋势分析统计表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="趋势分析统计表(部分)"
                    downloadOptions={[
                      {
                        down_format: "xls",
                        down_url: this.state.xls_url
                      }
                    ]}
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
                  <CollapseComponent collapseData={trend_data} isTrans={true} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="差异结果"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />

                    <AnalysisSetComponentNotDiff treat_detail={treat_detail} />

                    <SelectAnalysisComponent
                      value={sigMethod}
                      labelName="显著性检验"
                      selectOptionsArr={[]}
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={sigLevel}
                      labelName="显著性水平"
                      isDisabled={true}
                    />

                    <InputAnalysisComponent
                      inputValue={FC}
                      labelName="差异倍数"
                      isDisabled={true}
                    />
                    <InputAnalysisComponent
                      inputValue={subcluster}
                      inputAnalysisChange={value =>
                        this.inputAnalysisChange(value, "subcluster")
                      }
                      labelName="subcluster数"
                      placeholder="2~20之间的整数"
                    />
                    <RadioAnalysisComponent
                      labelName="数据处理"
                      radioValue={data_processing}
                      radioList={[
                        { value: false, name: "无" },
                        {
                          value: true,
                          name: "按组求均值"
                        }
                      ]}
                      radioChange={value =>
                        this.radioChange(value, "data_processing")
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={clustering_method}
                      selectOptionsArr={clustering_method_option}
                      labelName="聚类算法"
                      selectChange={value =>
                        this.selectChange("clustering_method", value)
                      }
                      isValue={true}
                    />
                    <SelectAnalysisComponent
                      value={clustering_distance}
                      selectOptionsArr={clustering_distance_option}
                      labelName="距离算法"
                      selectChange={value =>
                        this.selectChange("clustering_distance", value)
                      }
                      isValue={true}
                    />
                    <RadioAnalysisComponent
                      labelName="标准化"
                      radioValue={scale}
                      radioList={[
                        { value: "none", name: "none" },
                        {
                          value: "log10",
                          name: "log10"
                        },
                        {
                          value: "row",
                          name: "row"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "scale")}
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
                          <ColpickComponent
                            bg_color={chartSet.line_color}
                            color_button={"color-button-chartSet"}
                            label_name="图表颜色"
                          />

                          <div className="form-details">
                            <span className="form-label">图表样式</span>
                            <div className="form-element">
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(
                                    e.target.checked,
                                    "add_grid"
                                  )
                                }
                                checked={chartSet.add_grid}
                              >
                                添加网格线
                              </Checkbox>
                            </div>
                          </div>

                          <SelectComponent
                            labelName="线条宽度"
                            selectOptionsArr={[0.4, 0.8, 1.2, 1.6, 2.0, 2.4]}
                            value={chartSet.line_width}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "line_width"
                              )
                            }
                          />

                          <SelectComponent
                            selectOptionsArr={lineShapeArr}
                            value={chartSet.lineShape}
                            labelName="线条形状"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "lineShape"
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
                          isValue={true}
                          inputValue={themeSet.main_title}
                          fontsizeValue={themeSet.main_title_size}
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
                          rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default Trend;
