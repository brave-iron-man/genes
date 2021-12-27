import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, Checkbox, message } from "antd";
import Highcharts from "highcharts";
import { history } from "./../../../App";
import {
  IconFont //IconFontSymbol
} from "../../common/IconFontComponent";
// import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  // SelectIconColumnComponent,
  IconFoldComponent,
  // valueArr,
  // coloArr,
  SelectAnalysisComponent,
  InputAnalysisComponent,
  ColpickComponent
} from "../../common/analysisCommon/FormComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization
  // getOldMethod,
  // getCategoryMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import { diffStats_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import AnalysisSetComponentNotDiff from "../../common/AnalysisSetComponentNotDiff";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
const fcRe = /^(([1-9][0-9]?)?|([1-9][0-9]?)(\.?|(\.[0-9])?)|100)$/;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "5_diffExp/5.2_diffStats";
const chapter = "diffStats";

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

const iconSelectedArr = [
  {
    icon: "icon-g_histogram",
    iconActive: "icon-histogram",
    name: "垂直柱状图"
  },
  {
    icon: "icon-g_cluster",
    iconActive: "icon-cluster",
    name: "水平柱状图"
  },
  {
    icon: "icon-g_accumulation",
    iconActive: "icon-accumulation",
    name: "垂直堆积柱状图"
  },
  {
    icon: "icon-g_percentage_accumulation",
    iconActive: "icon-percentage_accumulation",
    name: "水平堆积柱状图"
  }
];

Highcharts.setOptions({
  lang: {
    thousandsSep: ""
  }
});

class DiffStats extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().transcriptome.transcriptome_data &&
        store.getState().transcriptome.transcriptome_data.project_id,
      activeKey: "1",
      selected: [true, false, false, false],
      selectedValue: ["v", "h", "v", "h"],
      chartSet: {
        // color_name: "first_color",
        type: "v",
        add_grid: true,
        number: true,
        bar_width: "0.4",
        down_color: "#0000FF",
        up_color: "#FF0000"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_rotate: "0",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Number of gene",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_size: "12",
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      isFold: false,
      categories: [],
      categories_other: [],
      series: [],
      series_other: [],
      chart_type: true,
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      file_list: [],
      recordValue: "origin",
      newPlan: true,
      base_record: "",
      recordArr: [],
      treat_detail: [],
      record_list: [],
      compare_name: "",
      compare_detail: [],
      method: "",
      sigMethod: "pvalue",
      sigMethod_option: ["pvalue", "padjust"],
      sigLevel: 0.05,
      FC: 2,
      renameVisible: false,
      refresh: true,
      updateing: false
      // category_color: [],
      // modalVisible: false,
      // old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getDetailList();
    this.diffStatsPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    handleFetchPostJson("trans/exp_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        const record_list = res.data.record_list || [];
        let recordArr = [];
        record_list.forEach(item => {
          recordArr.push(item.record);
        });
        this.setState({
          recordArr: recordArr,
          base_record: recordArr[0] ? recordArr[0] : "",
          treat_detail: res.data.record_list[0]
            ? res.data.record_list[0].treat_detail
            : [],
          record_list: res.data.record_list || [],
          compare_name: record_list[0] ? record_list[0].compare_name : "",
          compare_detail: record_list[0] ? record_list[0].compare_detail : [],
          method: record_list[0] ? record_list[0].method : ""
        });
        if (params) {
          this.sequence(params);
        } else if (state && state.state !== "failed") {
          this.setState({
            activeKey: "2",
            recordValue: state.record || state.name
          });
          this.sequence({
            project_id: this.state.project_id,
            record: state.record || state.name
          });
          history.push(location.pathname);
        } else {
          this.sequence({ project_id: this.state.project_id });
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content-stats");
    // const { series, chartSet, category_color, old_obj } = this.state;
    // let category_arr = [];
    // series.forEach(item => {
    //   category_arr.push(item.name);
    // });
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        // if (category_color.length == 0 || name == "color_name") {
        //   let color_arr = valueArr[chartSet.color_name];
        //   const category_color_arr = getCategoryMethod(
        //     category_arr,
        //     color_arr,
        //     false
        //   );
        //   const old_data = getOldMethod(
        //     category_color_arr,
        //     old_obj,
        //     color_arr,
        //     chartSet.color_name
        //   );
        //   this.setState(
        //     {
        //       category_color: category_color_arr,
        //       resetColor: true,
        //       old_obj: old_data
        //     },
        //     () => {
        //       this.setState({
        //         resetColor: false
        //       });
        //     }
        //   );
        // }
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.78
          },
          () => {
            this.drawDiffStats();
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  drawDiffStats = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      categories,
      series,
      chart_type
      // category_color
    } = this.state;
    let colors = [chartSet.up_color, chartSet.down_color];
    // category_color.forEach(item => {
    //   colors.push(item.color);
    // });
    this.diffStatsCharts = Highcharts.chart("highcharts-diffStats", {
      chart: {
        type: "column",
        inverted: chartSet.type === "v" ? false : true
      },
      colors: colors,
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
        min: 0,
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
        column: {
          dataLabels: {
            enabled: chartSet.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          pointPadding: 0
        },
        series: {
          stacking: chart_type ? null : "normal"
        }
      },
      legend: {
        layout: "vertical",
        align: "right",
        verticalAlign: "top",
        x: -40,
        y: 50,
        symbolHeight: 10,
        symbolRadius: 0,
        itemMarginBottom: 3,
        floating: false,
        title: {
          text: legendSet.legend_title,
          style: {
            color: legendSet.legend_title_color,
            fontSize: legendSet.legend_title_size,
            fontFamily: legendSet.legend_title_font
          }
        },
        itemStyle: {
          color: legendSet.legend_text_color,
          fontSize: legendSet.legend_text_size,
          fontFamily: legendSet.legend_text_font
        }
      },
      series: series
    });
  };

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
      prefix: "差异表达结果",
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

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    if (obj_name == "chartSet") {
      const chartSet = this.state.chartSet;
      chartSet[name] = value;
      this.setState({
        chartSet: chartSet
      });
      this.resizeChange("color_name");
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

  onChangeCheck = (value, name) => {
    let { chartSet } = this.state;
    chartSet[name] = value;
    this.setState({
      chartSet: chartSet
    });
    if (name == "number") {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            dataLabels: {
              enabled: value
            }
          },
          bar: {
            dataLabels: {
              enabled: value
            }
          }
        }
      });
    } else {
      this.diffStatsCharts.update({
        yAxis: {
          gridLineWidth: value ? 1 : 0
        },
        xAxis: {
          gridLineWidth: value ? 1 : 0
        }
      });
    }
  };

  selectClick = index => {
    let { selected, selectedValue, chartSet } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet["type"] = selectedValue[selected.indexOf(true)];
    this.setState(
      {
        selected,
        chartSet,
        chart_type: index === 0 || index === 1 ? true : false
      },
      () => {
        this.drawDiffStats();
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
    } else {
      legendSet[name] = value;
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
      },
      legend: {
        title: {
          text: legendSet.legend_title
        }
      }
    });
    this.setState({
      yAxisSet: yAxisSet
    });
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
      },
      legend: {
        title: {
          style: {
            fontSize: legendSet.legend_title_size,
            fontFamily: legendSet.legend_title_font
          }
        },
        itemStyle: {
          fontSize: legendSet.legend_text_size,
          fontFamily: legendSet.legend_text_font
        }
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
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
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
        } else {
          legendSet[name] = `#${hex}`;
        }

        if (obj_name === "chartSet") {
          this.drawDiffStats();
        } else {
          this.diffStatsCharts.update({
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
            },
            legend: {
              title: {
                style: {
                  color: legendSet.legend_title_color
                }
              },
              itemStyle: {
                color: legendSet.legend_text_color
              }
            }
          });
        }

        this.setState({
          chartSet: chartSet,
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

    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "down_color"
        );
        this.bindColpickMethods(
          "#color-button-chartSet3",
          "chartSet",
          "up_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.diffStatsPubSub);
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
    if (name == "base_record") {
      let treat_detail, compare_name, compare_detail, method;
      this.state.record_list.forEach(item => {
        if (item.record === value) {
          treat_detail = item.treat_detail;
          compare_name = item.compare_name;
          compare_detail = item.compare_detail;
          method = item.method;
        }
      });
      this.setState({
        treat_detail: treat_detail,
        compare_name: compare_name,
        compare_detail: compare_detail,
        method: method
      });
    }
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = (value, name) => {
    if (name === "FC" && !fcRe.test(value)) return;
    this.setState({
      [name]: value
    });
  };

  submitClick = () => {
    const {
      method,
      compare_name,
      compare_detail,
      FC,
      sigMethod,
      sigLevel,
      base_record,
      project_id
    } = this.state;

    let planValue = "",
      groupArr = [],
      smap = [];

    let three = /^-?\d+(\.\d{1,3})?$/;
    if (three.test(sigLevel) == false) {
      message.warning("差异倍数最多三位小数！");
      return false;
    }
    if (Number(FC) > 100 || Number(FC) < 1) {
      message.warning("有无范围上下限制1-100！");
      return false;
    }
    let type = Object.prototype.toString.call(this.state.treat_detail),
      treat_detail = this.state.treat_detail;
    if (type === "[object Array]") {
      let keys = Object.keys(treat_detail[0]);
      let newArr = treat_detail[0][keys[0]];
      let groupArrOther = [];
      newArr.forEach(item => {
        let obj = {};
        obj["list"] = [];
        obj["group"] = Object.keys(item)[0];
        obj["status"] = true;
        groupArrOther.push(obj);
        item[Object.keys(item)[0]].forEach((items, index) => {
          let objs = {};
          objs["value"] = items;
          objs["status"] = true;
          obj["list"].push(objs);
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
      compare_name: compare_name,
      compare_detail: compare_detail,
      base_record: base_record
    };

    this.setState({
      updateing: true
    });

    handleFetchPostJson("trans/diffStats/", {
      project_id: project_id,
      treat: planValue,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      method: method,
      compare_name: compare_name,
      compare_detail: compare_detail,
      FC: FC,
      sigMethod: sigMethod,
      sigLevel: sigLevel,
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

  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("trans/diffStats_record/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        let resource = res.data;
        const plot_data = resource.res.json_data.plot_data || {};
        const table_data = resource.res.json_data.table_data || [];
        const originalResponse = dataReorganization(table_data);
        let categories = [],
          series = [];
        categories = Object.keys(plot_data);
        let first_key = categories[0];
        for (let key in plot_data[first_key]) {
          let obj = {};
          obj["name"] = key;
          obj["data"] = [];
          for (let keys in plot_data) {
            obj["data"].push(plot_data[keys][key]);
          }
          series.push(obj);
        }
        this.selectChange(
          "base_record",
          resource.base_record !== null ? resource.base_record : "origin"
        );
        this.setState(
          {
            categories: categories,
            series: series,
            base_record:
              resource.base_record !== null ? resource.base_record : "origin",
            compare_name: resource.compare_name,
            compare_detail: resource.compare_detail,
            method: resource.method,
            sigLevel: resource.sigLevel,
            sigMethod: resource.sigMethod,
            FC: resource.FC,

            loading: false,
            reSet: true,
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            file_list: resource.res.file_list || []
          },
          () => {
            this.resizeChange("color_name");
            this.setState({
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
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

  downClick = url => {
    window.location.href = url;
  };

  storageButton = () => {
    const { recordValue, project_id } = this.state;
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
        prefix: "diffStats",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 显示隐藏重命名弹框
  showRename = obj => {
    let { categories } = this.state;
    if (obj.renameArr && obj.renameArr.length) {
      this.diffStatsCharts.update({
        xAxis: {
          categories: obj.renameArr
        }
      });
      categories = JSON.parse(JSON.stringify(obj.renameArr));
    }
    this.setState({
      ...obj,
      categories
    });
  };

  // modalContent = value => {
  //   this.setState({
  //     modalVisible: value
  //   });
  // };

  // handleOk = old_obj => {
  //   const chartSet = this.state.chartSet;
  //   chartSet.color_name = old_obj.color_name;
  //   this.setState(
  //     {
  //       chartSet: chartSet,
  //       modalVisible: false,
  //       category_color: old_obj.category_color,
  //       old_obj: old_obj
  //     },
  //     () => {
  //       this.resizeChange();
  //     }
  //   );
  // };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      selected,
      width,
      height,
      sigMethod,
      sigMethod_option,
      sigLevel,
      FC,
      plainOptions,
      dataSource,
      columns,
      loading,
      recordValue,
      newPlan,
      recordArr,
      base_record,
      treat_detail,
      compare_detail,
      compare_name,
      method,
      refresh,
      updateing,
      categories,
      renameVisible
      // modalVisible,
      // category_color,
      // old_obj,
      // resetColor
    } = this.state;
    return (
      <div className="analysis-container">
        {/* <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        /> */}
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="差异表达结果统计"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-stats">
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
                      rename: true,
                      qzv: false,
                      renameArr: categories,
                      renameVisible,
                      showHideRename: this.showRename,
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
                <div className="project-overview-other chart-container">
                  <div
                    className="charts"
                    id="highcharts-diffStats"
                    style={{ width: width, height: height }}
                  ></div>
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
                    title="差异表达结果统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="差异表达结果统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />

                  <div className="result-file-download">
                    <div className="top-title">
                      <IconFont
                        icon="icon-result1"
                        style={{ marginRight: "5px" }}
                      />
                      <span className="title-tips">结果文件下载</span>
                    </div>
                    <div className="bottom-detail">
                      {this.state.file_list.map((item, index) => {
                        return (
                          <div key={index}>
                            <a onClick={() => this.downClick(item.down_url)}>
                              {item.file_name}
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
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
                  <CollapseComponent
                    collapseData={diffStats_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="差异数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                    />

                    <AnalysisSetComponentNotDiff
                      treat_detail={treat_detail}
                      compare_name={compare_name}
                      compare_detail={compare_detail}
                    />

                    <SelectAnalysisComponent
                      value={method}
                      selectOptionsArr={[]}
                      labelName="分析方法"
                      isDisabled={true}
                    />

                    <SelectAnalysisComponent
                      value={sigMethod}
                      selectOptionsArr={sigMethod_option}
                      labelName="显著性检验"
                      selectChange={value =>
                        this.selectChange("sigMethod", value)
                      }
                      isValue={true}
                    />

                    <InputAnalysisComponent
                      inputValue={sigLevel}
                      inputAnalysisChange={value =>
                        this.inputAnalysisChange(value, "sigLevel")
                      }
                      labelName="显著性水平"
                      placeholder="[0,1] 最多三位小数"
                    />

                    <InputAnalysisComponent
                      inputValue={FC}
                      inputAnalysisChange={value =>
                        this.inputAnalysisChange(value, "FC")
                      }
                      labelName="差异倍数"
                      tipContents="处理组/对照组的表达差异倍数"
                      placeholder="有无范围上下限制1-100"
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
                            bg_color={chartSet.up_color}
                            color_button={"color-button-chartSet3"}
                            label_name="Up"
                          />

                          <ColpickComponent
                            bg_color={chartSet.down_color}
                            color_button={"color-button-chartSet"}
                            label_name="Down"
                          />
                          {/* <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.color_name}
                              isValue={true}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={() => this.modalContent(true)}
                            />
                          </div> */}
                          <div
                            className="form-details"
                            style={{ paddingTop: 10, paddingBottom: 10 }}
                          >
                            <span
                              className="form-label"
                              style={{ position: "relative", top: -5 }}
                            >
                              图表类型
                            </span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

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
                              <Checkbox
                                onChange={e =>
                                  this.onChangeCheck(e.target.checked, "number")
                                }
                                checked={chartSet.number}
                              >
                                显示数值
                              </Checkbox>
                            </div>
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
                          isValue={true}
                          inputValue={yAxisSet.y_title}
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
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default DiffStats;
