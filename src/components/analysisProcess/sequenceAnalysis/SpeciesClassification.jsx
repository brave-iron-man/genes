import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import {
  customPanelStyle,
  downloadImg,
  recordMsgSuccess
} from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  SelectAnalysisComponent,
  RadioWordwrap,
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import { speciesClassification_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import $ from "jquery";
import { history } from "../../../App";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
Exporting(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  {
    icon: "icon-gary_species_accumulation",
    iconActive: "icon-species_accumulation",
    name: "垂直堆积柱状图"
  },
  {
    icon: "icon-gary_species_accumulation1",
    iconActive: "icon-species_accumulation1",
    name: "水平堆积柱状图"
  }
];

const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];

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
  },
  {
    value: "打印图表",
    type: "print"
  }
];

const legendPos = {
  right: {
    layout: "vertical",
    align: "right",
    verticalAlign: "middle"
  },
  top: {
    layout: "horizontal",
    align: "center",
    verticalAlign: "top"
  },
  left: {
    layout: "vertical",
    align: "left",
    verticalAlign: "middle"
  },
  bottom: {
    layout: "horizontal",
    align: "center",
    verticalAlign: "bottom"
  }
};
const chartSet = {
  color_name: "first_color",
  type: "v",
  add_grid: true,
  bar_padding: 0.1
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333"
};
const xAxisSet = {
  x_title: "Sample",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "14",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#666666",
  x_text_color: "#666666"
};
const yAxisSet = {
  y_title: "The Number of ASVs/OTUs",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666"
};
const legendSet = {
  l_title: "",
  l_title_font: "Arial",
  l_title_size: "14",
  l_text_size: "14",
  l_text_font: "Arial",
  l_title_color: "#666666",
  l_text_color: "#666666",
  legend_pos: "right"
};
const long_chapter = "1_seq_process/1.3_annotate";
const chapter = "annotate";
class SpeciesClassification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      selected: [true, false],
      selectedValue: ["v", "h"],
      analysisVisible: false,
      groupVisible: false,
      reSet: false,
      runBool: false,
      isFold: false,

      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      xAxisSet: {
        ...xAxisSet
      },
      yAxisSet: {
        ...yAxisSet
      },
      legendSet: {
        ...legendSet
      },

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      level: "species",
      process: "None",
      treat: "",
      resultArr: [],
      plotData: [],
      levelArr: [
        "domain",
        "phylum",
        "class",
        "order",
        "family",
        "genus",
        "species"
      ],
      renameArr: [],
      renameVisible: false,
      downloadUrl: "",
      delGroup: "",

      category_color: [],
      modalVisible: false,
      old_obj: {}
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
    this.levelTable();
    this.annotatePlot({
      ...requestParams,
      project_id: this.project_id
    });
    this.annotatePubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.annotatePlot({
        ...requestParams,
        project_id: this.project_id
      });
    });
    window.addEventListener("resize", this.resizeChange);
  }
  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.annotatePubSub);
  }

  // 绘图方法
  highchartsFn = index => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      plotData,
      renameArr,
      category_color
    } = this.state;

    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    Highcharts.error = function (code) {
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: "20px"
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    this.chartInstance = Highcharts.chart("highcharts-species", {
      chart: {
        type: "column",
        inverted: chartSet.type === "v" ? false : true
      },
      colors: colors,
      credits: {
        enabled: false
      },
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size + "px",
          fontFamily: themeSet.main_title_font
        }
      },
      exporting: {
        enabled: false
      },
      xAxis: {
        title: {
          text: xAxisSet.x_title,
          style: {
            color: xAxisSet.x_title_color,
            fontSize: xAxisSet.x_title_size + "px",
            fontFamily: xAxisSet.x_title_font
          }
        },
        labels: {
          rotation: Number(xAxisSet.x_text_rotate),
          style: {
            color: xAxisSet.x_text_color,
            fontSize: xAxisSet.x_text_size + "px",
            fontFamily: xAxisSet.x_title_font
          }
        },
        categories: renameArr,
        lineWidth: 1,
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
            fontSize: yAxisSet.y_title_size + "px",
            fontFamily: yAxisSet.y_text_font
          }
        },
        labels: {
          style: {
            color: yAxisSet.y_text_color,
            fontSize: yAxisSet.y_text_size + "px",
            fontFamily: yAxisSet.y_text_font
          },
          formatter: function () {
            return this.value;
          }
        },
        lineWidth: 1,
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      tooltip: {
        headerFormat:
          '<span style="font-size: 14px; font-weight: bold">{point.key}</span><br/>',
        pointFormat:
          '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b>' +
          "({point.percentage:.0f}%)<br/>",
        shared: true
      },
      plotOptions: {
        column: {
          stacking: "normal"
        },
        series: {
          borderWidth: 0,
          pointPadding: chartSet.bar_padding,
          groupPadding: 0
        }
      },
      legend: {
        enabled: true,
        reversed: true,
        ...legendPos[legendSet.legend_pos],
        title: {
          text: legendSet.l_title,
          style: {
            color: legendSet.l_title_color,
            fontSize: legendSet.l_title_size + "px",
            fontFamily: legendSet.l_title_font
          }
        },
        itemStyle: {
          color: legendSet.l_text_color,
          fontSize: legendSet.l_text_size + "px",
          fontFamily: legendSet.l_text_font
        },
        navigation: {
          activeColor: "#3E576F",
          animation: true,
          arrowSize: 12,
          inactiveColor: "#CCC",
          style: {
            fontWeight: "bold",
            color: "#333",
            fontSize: "12px"
          }
        }
      },
      series: plotData,
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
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

  selectClick = index => {
    let { selected, selectedValue, chartSet, plotData } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartSet["type"] = selectedValue[selected.indexOf(true)];
    this.setState({
      selected,
      chartSet
    });
    if (!plotData.length) return;
    this.chartInstance.update({
      chart: {
        inverted: index ? true : false
      }
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let params = {};
    const { chartSet, xAxisSet, plotData } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
    }
    if (name === "color_name") {
      this.resizeChange("color_name");
    } else if (name === "bar_padding") {
      params = {
        plotOptions: {
          series: {
            pointPadding: value
          }
        }
      };
    } else if (name === "x_text_rotate") {
      params = {
        xAxis: {
          labels: {
            rotation: Number(value)
          }
        }
      };
    }
    this.setState({
      chartSet,
      xAxisSet
    });
    if (!plotData.length) return;
    this.chartInstance.update(params);
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet
    });
    if (!this.state.plotData.length) return;
    this.chartInstance.update({
      xAxis: {
        gridLineWidth: value ? 1 : 0
      },
      yAxis: {
        gridLineWidth: value ? 1 : 0
      }
    });
  };

  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, legendSet, plotData } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      params = {
        title: {
          text: value
        }
      };
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      params = {
        xAxis: {
          title: {
            text: value
          }
        }
      };
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
      params = {
        yAxis: {
          title: {
            text: value
          }
        }
      };
    } else {
      legendSet[name] = value;
      params = {
        legend: {
          title: {
            text: value
          }
        }
      };
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    });
    if (!plotData.length) return;
    this.chartInstance.update(params);
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, legendSet, plotData } = this.state;

    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
      params = {
        title: {
          style: {
            [type === "font" ? "fontFamily" : "fontSize"]:
              value + (type === "font" ? "" : "px")
          }
        }
      };
    } else if (obj_name === "xAxisSet") {
      style === "title"
        ? type === "font"
          ? (xAxisSet["x_title_font"] = value)
          : (xAxisSet["x_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet["x_text_font"] = value)
          : (xAxisSet["x_text_size"] = value)
        : "";
      params =
        style === "title"
          ? {
              xAxis: {
                title: {
                  style: {
                    [type === "font" ? "fontFamily" : "fontSize"]:
                      value + (type === "font" ? "" : "px")
                  }
                }
              }
            }
          : {
              xAxis: {
                labels: {
                  style: {
                    [type === "font" ? "fontFamily" : "fontSize"]:
                      value + (type === "font" ? "" : "px")
                  }
                }
              }
            };
    } else if (obj_name === "yAxisSet") {
      style === "title"
        ? type === "font"
          ? (yAxisSet["y_title_font"] = value)
          : (yAxisSet["y_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet["y_text_font"] = value)
          : (yAxisSet["y_text_size"] = value)
        : "";

      params =
        style === "title"
          ? {
              yAxis: {
                title: {
                  style: {
                    [type === "font" ? "fontFamily" : "fontSize"]:
                      value + (type === "font" ? "" : "px")
                  }
                }
              }
            }
          : {
              yAxis: {
                labels: {
                  style: {
                    [type === "font" ? "fontFamily" : "fontSize"]:
                      value + (type === "font" ? "" : "px")
                  }
                }
              }
            };
    } else {
      style === "title"
        ? type === "font"
          ? (legendSet["l_title_font"] = value)
          : (legendSet["l_title_size"] = value)
        : style === "tag"
        ? type === "font"
          ? (legendSet["l_text_font"] = value)
          : (legendSet["l_text_size"] = value)
        : "";

      params =
        style === "title"
          ? {
              legend: {
                title: {
                  style: {
                    [type === "font" ? "fontFamily" : "fontSize"]:
                      value + (type === "font" ? "" : "px")
                  }
                }
              }
            }
          : {
              legend: {
                itemStyle: {
                  [type === "font" ? "fontFamily" : "fontSize"]:
                    value + (type === "font" ? "" : "px")
                }
              }
            };
    }

    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    });
    if (!plotData.length) return;
    this.chartInstance.update(params);
  };

  radioChartChange = value => {
    const { legendSet, plotData } = this.state;
    legendSet["legend_pos"] = value;
    this.setState({
      legendSet
    });
    if (!plotData.length) return;
    this.chartInstance.update({
      legend: {
        ...legendPos[value]
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    let _this = this;
    let params = {};
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet, plotData } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          params = {
            title: {
              style: {
                color: `#${hex}`
              }
            }
          };
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          params =
            name === "x_title_color"
              ? {
                  xAxis: {
                    title: {
                      style: {
                        color: `#${hex}`
                      }
                    }
                  }
                }
              : {
                  xAxis: {
                    labels: {
                      style: {
                        color: `#${hex}`
                      }
                    }
                  }
                };
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          params =
            name === "y_title_color"
              ? {
                  yAxis: {
                    title: {
                      style: {
                        color: `#${hex}`
                      }
                    }
                  }
                }
              : {
                  yAxis: {
                    labels: {
                      style: {
                        color: `#${hex}`
                      }
                    }
                  }
                };
        } else {
          legendSet[name] = `#${hex}`;
          params =
            name === "l_title_color"
              ? {
                  legend: {
                    title: {
                      style: {
                        color: `#${hex}`
                      }
                    }
                  }
                }
              : {
                  legend: {
                    itemStyle: {
                      color: `#${hex}`
                    }
                  }
                };
        }
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet,
          legendSet
        });
        $(el).colpickHide();
        if (!plotData.length) return;
        _this.chartInstance.update(params);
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
          "l_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "l_text_color"
        );
      });
    }
  };

  submitClick = () => {
    let smap = [];
    let { level, process, treat, resultArr, runBool } = this.state;
    if (!resultArr.length || runBool) return;

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      level: level,
      process: process,
      treat: treat,
      arr: resultArr
    };
    arr = arr.filter((item, index) => item.status === true);
    arr.forEach((item, index) => {
      item.list.forEach((val, i) => {
        if (val.status) {
          smap.push(val.value);
        }
      });
    });
    if (!smap.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.annotate, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      level: level,
      process: process
    })
      .then(res => {
        if (res && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            this.setState({
              runBool: false
            });
            return;
          }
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
            this.setState({
              recordValue: res.data.rnumber
            });
            this.annotatePlot(
              {
                project_id: this.project_id,
                record: res.data.rnumber,
                selected: [true, false]
              },
              "run"
            );
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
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

  // 获取绘图、表格数据
  annotatePlot = (params, type) => {
    this.setState({
      loading: true
    });
    let obj = type
      ? {
          chartSet: {
            ...chartSet
          },
          themeSet: {
            ...themeSet
          },
          xAxisSet: {
            ...xAxisSet
          },
          yAxisSet: {
            ...yAxisSet
          },
          legendSet: {
            ...legendSet
          }
        }
      : {};
    handleFetchPostJson(processApi.annotate_plot, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            return;
          }
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              ...obj,
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              dataSource: originalResponse.data,
              plotData: [
                ...JSON.parse(JSON.stringify(res.data.table.plot_data.series))
              ],
              renameArr: res.data.table.plot_data.xAxis,
              loading: false,
              reSet: true
            },
            () => {
              this.setState({
                reSet: false
              });
              this.resizeChange("color_name");
            }
          );
          if (!res.data.table.plot_data.series.length) {
            message.error("分组或样品数据不满足要求！");
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 分类水平总表下载链接
  levelTable = () => {
    handleFetchPostJson(processApi.level_table, {
      project_id: this.project_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            downloadUrl: res.data.file_path
          });
        }
      })
      .catch(err => {});
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { set, arr, ...other } = params;
    let obj =
      params.process || set
        ? {}
        : {
            level: "species",
            process: "None"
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
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value,
      selected: [true, false]
    });
    this.annotatePlot(params, "record");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    if (!this.state.dataSource.length) {
      message.error("暂无数据！");
      return;
    }
    if (type === "print") {
      this.chartInstance.print();
    } else {
      const svg = document.querySelector(".highcharts-root");
      if (!svg) return;
      svg.removeAttribute("style");
      svg.removeAttribute("viewBox");
      const width = svg.clientWidth;
      const height = svg.clientHeight;
      downloadImg(
        svg,
        "物种分类学注释",
        type,
        width,
        height,
        handleFetchPostJson,
        message
      );
    }
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 分类水平
  selectChange = value => {
    this.setState({
      level: value
    });
  };
  // 数据处理
  processData = params => {
    this.setState({
      [params.type]: params.value
    });
  };

  // 显示隐藏重命名弹框
  showRename = obj => {
    this.setState(obj);
    if (obj.renameArr && obj.renameArr.length) {
      this.chartInstance.update({
        xAxis: {
          categories: obj.renameArr
        }
      });
    }
  };
  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    const { plotData, chartSet, category_color, old_obj } = this.state;
    let category_arr = [];
    plotData.forEach(item => {
      category_arr.push(item.name);
    });
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          category_arr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let pick_color = "";
          category_color1.forEach(item => {
            if (item.selected) {
              pick_color = item.color;
            }
          });
          if (!old_obj.pick_color) {
            let column_color = [];
            valueArr[chartSet.color_name].forEach(item => {
              let obj = {};
              obj.color = item;
              if (pick_color == item) {
                obj.selected = true;
              } else {
                obj.selected = false;
              }
              column_color.push(obj);
            });
            old_obj.category_color = category_color1;
            old_obj.pick_color = pick_color;
            old_obj.checkAll = false;
            old_obj.color_name = chartSet.color_name;
            old_obj.column_color = column_color;
          }

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_obj
            },
            () => {
              this.setState({ resetColor: false });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 1.0,
            height: clientHeight * 0.8
          },
          () => {
            this.highchartsFn();
          }
        );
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
    const { recordValue } = this.state;
    const svg = document.querySelector(".highcharts-root");
    if (!svg) return;
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        source: xml,
        prefix: "物种分类学注释",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  // 删除分组
  delGroupFn = value => {
    let params = {
      project_id: this.project_id
    };
    this.setState({
      delGroup: value,
      selected: [true, false]
    });
    this.annotatePlot(params, "record");
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      columns,
      dataSource,
      plainOptions,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      reSet,
      newPlan,
      recordValue,
      level,
      process,
      activeKey,
      levelArr,
      renameVisible,
      renameArr,
      runBool,
      downloadUrl,
      delGroup,
      modalVisible,
      category_color,
      old_obj,
      resetColor
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="物种分类学注释"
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
                    minHeight: "480px",
                    overflow: "auto"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        renameVisible: renameVisible,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        rename: true,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        renameArr,
                        showHideRename: this.showRename,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  <div
                    id="highcharts-species"
                    style={{
                      width: "auto",
                      height: "calc(100% - 52px)",
                      paddingBottom: 20
                    }}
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
                    title="物种分类学注释结果统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={reSet}
                    fileName="物种分类学注释结果统计表"
                  />
                  <TableComponent dataSource={dataSource} columns={columns} />
                  <div style={{ position: "relative", top: -150 }}>
                    <a
                      onClick={() => {
                        if (downloadUrl) {
                          location.href = downloadUrl;
                        } else {
                          message.error("暂无各分类学水平下的分类单元丰度表！");
                        }
                      }}
                    >
                      点击下载
                    </a>
                    各分类学水平下的分类单元丰度表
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
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={speciesClassification_data}
                  />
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
                    <div style={{ marginTop: 25 }}>
                      <SelectAnalysisComponent
                        {...{
                          isValue: true,
                          value: level,
                          labelName: "分类水平",
                          selectOptionsArr: levelArr,
                          selectChange: this.selectChange
                        }}
                      />
                    </div>
                    <RadioWordwrap
                      {...{
                        type: "process",
                        labelName: "数据处理",
                        radioArr: [
                          { name: "无", value: "None" },
                          { name: "组内样本求均值", value: "Sepr_Avg" },
                          { name: "按组求总体平均值", value: "Oa_Avg" }
                        ],
                        value: process,
                        radioStyle: {
                          marginTop: 25
                        },
                        radioGroupStyle: {
                          marginLeft: 43
                        },
                        labelNameStyle: {
                          color: "rgba(0, 0, 0, 0.4)"
                        },
                        radioGroupSubStyle: {
                          marginBottom: 10
                        },
                        radioGroupSubSpanStyle: {
                          verticalAlign: "middle"
                        },
                        radioGroupSubArrStyle: [
                          { marginRight: 50 },
                          { marginRight: 0 },
                          { marginRight: 0 }
                        ],
                        radioChange: this.processData
                      }}
                    />
                  </div>
                </div>
                <div className="button-container">
                  <Button
                    className="button-container-custom"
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
                  </Button>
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
                          <div className="modal-content-new-container">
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
                              onClick={this.modalContent}
                            />
                          </div>
                          <div className="form-details">
                            <span className="form-label">图表类型</span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />
                          <SelectComponent
                            selectOptionsArr={barPaddingArr}
                            value={chartSet.bar_padding}
                            labelName="条形间距"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_padding"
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
                          modalTitle="文本样式"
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
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          isValue={true}
                          inputValue={xAxisSet.x_title}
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
                          isValue={true}
                          inputValue={yAxisSet.y_title}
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
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.l_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "legendSet", "l_title")
                          }
                          fontsizeValue={legendSet.l_title_size}
                          fontValue={legendSet.l_title_font}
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
                          bg_color={legendSet.l_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          rotateValue={legendSet.l_text_rotate}
                          fontsizeValue={legendSet.l_text_size}
                          fontValue={legendSet.l_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "tag"
                            );
                          }}
                        />
                        <div className="adjustment-form-container">
                          <RadioComponent
                            radioArr={[
                              { value: "top", name: "上" },
                              { value: "bottom", name: "下" },
                              { value: "left", name: "左" },
                              { value: "right", name: "右" }
                            ]}
                            value={legendSet.legend_pos}
                            labelName="图注位置"
                            radioChartChange={this.radioChartChange}
                          />
                        </div>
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

export default SpeciesClassification;
