import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Button, Select } from "antd";
import Highcharts from "highcharts";
import HighchartsMore from "highcharts/highcharts-more";
import Exporting from "highcharts/modules/exporting";
import $ from "jquery";
import PubSub from "pubsub-js";
import { history } from "../../../App";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import { IconFont } from "../../common/IconFontComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { speciesAccumulationCurve_data } from "../../../utils/collapseData";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  SelectComponent,
  ColpickComponent,
  RadioComponent,
  Transparency,
  CheckboxComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
HighchartsMore(Highcharts);
Exporting(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const downloadType = {
  png: {
    type: "image/png",
    filename: "物种累积曲线"
  },
  pdf: {
    type: "application/pdf",
    filename: "物种累积曲线"
  },
  svg: {
    type: "image/svg+xml",
    filename: "物种累积曲线"
  }
};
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

const chartType = {
  boxplot: {
    visible: "boxplotVisible",
    color: "boxplotColor",
    opacity: "boxplotOpacity",
    rgba: "boxplotRgba"
  },
  line: {
    visible: "lineVisible",
    color: "lineColor",
    opacity: "lineOpacity",
    rgba: "lineRgba"
  },
  arearange: {
    visible: "arearangeVisible",
    color: "arearangeColor",
    opacity: "arearangeOpacity",
    rgba: "arearangeRgba"
  }
};
const chartArr = [
  {
    name: "盒形图",
    value: "boxplot"
  },
  {
    name: "趋势线",
    value: "line"
  },
  {
    name: "置信区间",
    value: "arearange"
  }
];

const chartSet = {
  type: "boxplot",
  add_grid: true,
  boxplotVisible: true,
  lineVisible: true,
  arearangeVisible: true,
  boxplotColor: "#ffff00",
  lineColor: "#000000",
  arearangeColor: "#7cb5ec",
  lineWidth: 1,
  arearangeRgba: "rgba(124, 181, 236, 0.3)",
  boxplotRgba: "rgba(255, 255, 0, 1)",
  lineRgba: "rgba(0, 0, 0, 1)",
  arearangeOpacity: 0.3,
  boxplotOpacity: 1,
  lineOpacity: 1
};
const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333"
};
const xAxisSet = {
  x_title: "number of samples",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "14",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#666666",
  x_text_color: "#666666"
};
const yAxisSet = {
  y_title: "number of species",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666"
};
const long_chapter = "3_alpha_div/3.3_specaccum";
const chapter = "specaccum";
class SpeciesAccumulationCurve extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadOptions: [],
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      reSet: false,
      arange_data: [],
      line_data: [],
      boxplot_data: [],
      visible: true,
      color: "#ffff00",
      opacity: 1,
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
    this.specaccumPlot({
      ...requestParams,
      project_id: this.project_id
    });
    this.specaccumPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
      this.specaccumPlot({
        ...requestParams,
        project_id: this.project_id
      });
      // }
    });
  }

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.specaccumPubSub);
  }
  // 绘图方法
  highchartsFn = () => {
    let {
      arange_data,
      line_data,
      boxplot_data,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet
    } = this.state;
    Highcharts.error = function(code) {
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
    this.chartInstance = Highcharts.chart("highcharts-accumlation", {
      title: {
        text: themeSet.main_title,
        style: {
          color: themeSet.main_title_color,
          fontSize: themeSet.main_title_size + "px",
          fontFamily: themeSet.main_title_font
        }
      },
      xAxis: {
        min: 1,
        // max: 32,
        allowDecimals: false,
        // tickInterval: 1,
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
        lineWidth: 1,
        tickWidth: 1,
        gridLineWidth: chartSet.add_grid ? 1 : 0,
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
          formatter: function() {
            return this.value;
          }
        },
        lineWidth: 1,
        tickWidth: 1,
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        lineColor: "#666",
        tickColor: "#666"
      },
      title: {
        text: ""
      },
      legend: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      credits: {
        enabled: false
      },
      series: [
        {
          type: "line",
          name: "回归线",
          color: chartSet.lineRgba,
          legend: false,
          zIndex: 1,
          lineWidth: 1,
          visible: chartSet.lineVisible,
          data: line_data,
          marker: {
            enabled: false
          },
          states: {
            hover: {
              lineWidth: 0
            }
          },
          enableMouseTracking: false
        },
        {
          type: "boxplot",
          name: "物种数箱线图",
          color: "black",
          fillColor: chartSet.boxplotRgba,
          zIndex: 2,
          visible: chartSet.boxplotVisible,
          data: boxplot_data,
          tooltip: {
            headerFormat: "<em>样本数： {point.key}</em><br/>"
          }
        },
        {
          name: "物种数范围",
          data: arange_data,
          type: "arearange",
          lineWidth: 0,
          visible: chartSet.arearangeVisible,
          linkedTo: ":previous", // 与上一个数据列进行关联，或者直接赋值 0
          // color: "rgba(0, 0, 0, 0)",
          // fillColor: "rgba(0, 0, 0, 0.1)",
          fillColor: chartSet.arearangeRgba,
          // fillOpacity: chartSet.arearangeOpacity,
          zIndex: 0,
          marker: {
            enabled: false
          }
        }
      ],
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };

  // 获取数据
  specaccumPlot = (params, type) => {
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
          visible: true,
          color: "#ffff00",
          opacity: 1
        }
      : {};
    handleFetchPostJson(processApi.specaccum_plot, params)
      .then(res => {
        if (res && res.data.code === 2000) {
          let table = res.data.table.replace(/NaN/g, null);
          let tableObj = JSON.parse(table);
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            return;
          }
          // let table_data = res.data.xls.show_data || [];
          // let originalResponse = dataReorganization(table_data);
          this.setState(
            {
              ...tableObj,
              ...obj,
              // columns: originalResponse.columns,
              // originalData: originalResponse.data,
              // columns_backend: originalResponse.columns,
              // plainOptions: originalResponse.plainOptions,
              // downloadOptions: [
              //   {
              //     down_format: "xls",
              //     down_url: res.data.xls.down_url
              //   }
              // ],
              // dataSource: originalResponse.data,
              reSet: true,
              loading: false
            },
            () => {
              this.setState({
                reSet: false
              });
              this.highchartsFn();
            }
          );
          if (!tableObj.arange_data.length) {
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

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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

  checkboxChartChange = value => {
    const { chartSet, boxplot_data } = this.state;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet
    });
    if (!boxplot_data.length) return;
    this.chartInstance.update({
      xAxis: {
        gridLineWidth: value ? 1 : 0
      },
      yAxis: {
        gridLineWidth: value ? 1 : 0
      }
    });
  };
  selectChartChange = (value, obj_name, name) => {
    // console.log(value);
    // console.log(obj_name);
    // console.log(name);
    let params = {};
    const { chartSet, xAxisSet, boxplot_data } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "type") {
        this.setState({
          visible: chartSet[chartType[value].visible],
          color: chartSet[chartType[value].color],
          opacity: chartSet[chartType[value].opacity]
        });
        return;
      } else if (name === "lineWidth") {
        params = {
          series: [
            {
              type: "line",
              name: "回归线",
              lineWidth: value
            },
            {
              type: "boxplot",
              name: "回归线"
            },
            {
              name: "物种数范围",
              type: "arearange"
            }
          ]
        };
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      if (name === "x_text_rotate") {
        params = {
          xAxis: {
            labels: {
              rotation: Number(value)
            }
          }
        };
      }
    }
    this.setState({
      chartSet,
      xAxisSet
    });
    if (!boxplot_data.length) return;
    this.chartInstance.update(params);
  };

  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, boxplot_data } = this.state;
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
    } else {
      yAxisSet[name] = value;
      params = {
        yAxis: {
          title: {
            text: value
          }
        }
      };
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
    if (!boxplot_data.length) return;
    this.chartInstance.update(params);
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, boxplot_data } = this.state;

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
    } else {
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
    }

    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
    if (!boxplot_data.length) return;
    this.chartInstance.update(params);
  };

  radioChartChange = value => {
    let params = {};
    let { chartSet, boxplot_data } = this.state;
    chartSet[chartType[chartSet.type].visible] = value;
    this.setState({
      visible: value,
      chartSet
    });
    params = {
      series: [
        {
          type: "line",
          name: "回归线",
          visible: chartSet.lineVisible
        },
        {
          type: "boxplot",
          name: "回归线",
          visible: chartSet.boxplotVisible
        },
        {
          name: "物种数范围",
          type: "arearange",
          visible: chartSet.arearangeVisible
        }
      ]
    };
    if (!boxplot_data.length) return;
    this.chartInstance.update(params);
  };

  transparencyChange = value => {
    let params = {};
    let { chartSet, boxplot_data } = this.state;
    let color = chartSet[chartType[chartSet.type].rgba];
    let index = color.lastIndexOf(",");
    color = color.substr(0, index) + ", " + value + ")";
    chartSet[chartType[chartSet.type].opacity] = value;
    chartSet[chartType[chartSet.type].rgba] = color;
    this.setState({
      opacity: value,
      chartSet
    });
    params = {
      series: [
        {
          type: "line",
          name: "回归线",
          color: chartSet.lineRgba
        },
        {
          type: "boxplot",
          name: "回归线",
          fillColor: chartSet.boxplotRgba
        },
        {
          name: "物种数范围",
          type: "arearange",
          fillColor: chartSet.arearangeRgba
        }
      ]
    };
    if (!boxplot_data.length) return;
    this.chartInstance.update(params);
  };

  bindColpickMethods = (type, obj_name, name) => {
    let _this = this;
    let colors = {};
    let params = {};
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet, boxplot_data } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          colors.color = `#${hex}`;
          chartSet[chartType[chartSet.type].color] = `#${hex}`;
          chartSet[chartType[chartSet.type].rgba] = `rgba(${rgb.r}, ${rgb.g}, ${
            rgb.b
          }, ${chartSet[chartType[chartSet.type].opacity]})`;
          params = {
            series: [
              {
                type: "line",
                name: "回归线",
                color: chartSet.lineRgba
              },
              {
                type: "boxplot",
                name: "回归线",
                fillColor: chartSet.boxplotRgba
              },
              {
                name: "物种数范围",
                type: "arearange",
                fillColor: chartSet.arearangeRgba
              }
            ]
          };
        } else if (obj_name === "themeSet") {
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
        } else {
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
        }
        this.setState({
          ...colors,
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet
        });
        $(el).colpickHide();
        if (!boxplot_data.length) return;
        _this.chartInstance.update(params);
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-type",
          "chartSet",
          "color"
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
  };

  submitClick = () => {
    let smap = [];
    let { treat, resultArr, runBool } = this.state;
    if (!resultArr.length || runBool) return;
    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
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
    handleFetchPostJson(processApi.new_specaccum, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap
    })
      .then(res => {
        if (res && res.data.code === 2000) {
          PubSub.publish("delRecordAnalysis", {
            analysisType: "diversity"
          });
          // if (res.data.table && res.data.table.messages) {
          //   this.setState({
          //     runBool: false
          //   });
          //   message.error(res.data.table.messages);
          //   return;
          // }
          // this.setState({
          //   recordValue: res.data.rnumber
          // });
          // this.specaccumPlot(
          //   {
          //     project_id: this.project_id,
          //     record: res.data.rnumber
          //   },
          //   "run"
          // );
          // message.success(`分析成功！记录号为：${res.data.rnumber}`);
          if (res.data.is_async) {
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
            this.setState({
              recordValue: res.data.rnumber
            });
            this.specaccumPlot(
              {
                project_id: this.project_id,
                record: res.data.rnumber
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

  // 保留分析设置参数
  saveAnalysisSet = params => {
    // console.log(params);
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
    this.specaccumPlot(params, "record");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { arange_data, line_data, boxplot_data } = this.state;
    if (!arange_data.length && !line_data.length && !boxplot_data.length) {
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
        "物种累积曲线",
        type,
        width,
        height,
        handleFetchPostJson,
        message
      );
      // this.chartInstance.exportChart(downloadType[type]);
    }
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 纵坐标和数据处理
  // params => value || obj
  propertionProcess = params => {
    // console.log(params);
    this.setState({
      [params.type]: params.value
    });
  };

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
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
        prefix: "物种累积曲线",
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
      delGroup: value
    });
    this.specaccumPlot(params, "delete");
  };

  render() {
    const {
      loading,
      plainOptions,
      downloadOptions,
      columns,
      dataSource,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      reSet,
      newPlan,
      recordValue,
      activeKey,
      visible,
      color,
      opacity,
      runBool,
      delGroup
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Alpha多样性分析"
          secondTitle="物种累积曲线"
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
                    minHeight: "480px",
                    overflow: "auto"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        refresh: true,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  {/* <div className="charts"> */}
                  <div
                    id="highcharts-accumlation"
                    style={{
                      width: "auto",
                      height: "calc(100% - 52px)",
                      paddingBottom: 10
                    }}
                  ></div>
                  {/* </div> */}
                </div>
              </TabPane>
              {/* <TabPane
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
                    title="物种累积曲线表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                    fileName="物种累积曲线表"
                    isQuestion={true}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane> */}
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
                    collapseData={speciesAccumulationCurve_data}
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
                  </div>
                </div>
                <div className="button-container">
                  <Button
                    // className="form-content-button"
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
                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
                          />
                          <SelectComponent
                            selectOptionsArr={chartArr}
                            value={chartSet.type}
                            labelName="图形选择"
                            selectChartChange={value =>
                              this.selectChartChange(value, "chartSet", "type")
                            }
                          />
                          <RadioComponent
                            radioArr={[
                              { value: true, name: "是" },
                              { value: false, name: "否" }
                            ]}
                            value={visible}
                            labelName="图形显示"
                            radioChartChange={this.radioChartChange}
                          />
                          <ColpickComponent
                            disabled={visible ? false : true}
                            bg_color={color}
                            color_button="color-button-chartSet-type"
                          />
                          <Transparency
                            {...{
                              min: 0,
                              max: 1,
                              step: 0.01,
                              value: opacity,
                              disabled: visible ? false : true,
                              onChange: this.transparencyChange,
                              iconStyle: {
                                marginLeft: 48
                              }
                            }}
                          />
                          <div
                            className={`${
                              chartSet.type === "line" ? "" : "hide"
                            }`}
                          >
                            <SelectComponent
                              selectOptionsArr={[1, 2, 3, 4, 5]}
                              value={chartSet.lineWidth}
                              labelName="宽度"
                              disabled={visible ? false : true}
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "lineWidth"
                                )
                              }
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
export default SpeciesAccumulationCurve;
