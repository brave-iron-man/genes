import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import PubSub from "pubsub-js";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioWordwrap,
  ColpickComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  customPanelStyle,
  downloadImg,
  recordMsgSuccess
} from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import $ from "jquery";
import { history } from "../../../App";
import { sequenceLength_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson, handleFetchPost } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
Exporting(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const yAxisTitle = ["Number of Sequences", "Percent of Sequences(%)"];
const iconSelectedArr = [
  {
    icon: "icon-single_horizontal_histogram",
    iconActive: "icon-single_histogram",
    name: "垂直柱状图"
  },
  {
    icon: "icon-g_single_horizontal_histogram",
    iconActive: "icon-g_single_histogram",
    name: "水平柱状图"
  }
];

const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];

const downloadType = {
  png: {
    type: "image/png",
    filename: "序列长度分布"
  },
  pdf: {
    type: "application/pdf",
    filename: "序列长度分布"
  },
  svg: {
    type: "image/svg+xml",
    filename: "序列长度分布"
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
const chartSet = {
  color: "#1890ff",
  type: "v",
  add_grid: true,
  bar_padding: 0.1
};
const themeSet = {
  main_title: "Length Distribution",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333"
};

const xAxisSet = {
  x_title: "Length",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "14",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#666666",
  x_text_color: "#666666"
};

const yAxisSet = {
  y_title: "Number of Sequences",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666"
};
const long_chapter = "1_seq_process/1.2_seq_length";
const chapter = "seq_length";

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      // downloadOptions: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      loading: false,
      plotData: [],
      selected: [true, false],
      selectedValue: ["v", "h"],
      reSet: false,

      recordValue:
        this.props.location.state &&
        this.props.location.state.state === "successful"
          ? this.props.location.state.name
          : "origin",
      newPlan: true,
      activeKey: "1",
      propertion: "FALSE",
      process: "None",
      treat: "",
      resultArr: [],
      runBool: false,
      isFold: false,
      delGroup: "",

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
      }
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
    this.sequence({
      ...requestParams,
      project_id: this.project_id
    });
    this.seqLengthPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
        project_id: this.project_id
      });
      // }
    });
  }

  componentWillUnmount() {
    PubSub.unsubscribe(this.seqLengthPubSub);
    removeColPickMethod();
  }

  // 绘图方法
  highchartsFn = index => {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;
    console.log(this.state.plotData);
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
    this.chartInstance = Highcharts.chart("highcharts-sequence", {
      chart: {
        type: "column",
        inverted: chartSet.type === "v" ? false : true
      },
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
      legend: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      xAxis: {
        type: "category",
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
        gridLineWidth: chartSet.add_grid ? 1 : 0,
        minorGridLineWidth: 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      tooltip: {
        formatter: function() {
          return `<span>
          <span>X: </span><span style="font-size: 14px; font-weight: bold">${this.key}</span>
          <br />
          <span>Y: </span><span>${this.point.y}</span>
        </span>`;
        }
        // headerFormat:
        //   '<span style="font-size: 14px; font-weight: bold">{point.key}</span><br/>',
        // pointFormat: '<b style="font-weight: normal">{point.y}</b>'
      },
      plotOptions: {
        // column: {
        //   colorByPoint: true
        // },
        series: {
          // pointWidth: 20,
          color: chartSet.color,
          pointPadding: chartSet.bar_padding,
          groupPadding: 0
        }
      },
      series: [
        {
          data: this.state.plotData,
          turboThreshold: 10000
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
    // if (name === "color_name") return;
    if (name === "bar_padding") {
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
    const { themeSet, xAxisSet, yAxisSet, plotData } = this.state;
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
    if (!plotData.length) return;
    this.chartInstance.update(params);
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, plotData } = this.state;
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
    if (!plotData.length) return;
    this.chartInstance.update(params);
  };

  bindColpickMethods = (type, obj_name, name) => {
    let _this = this;
    let params = {};
    const obj = this.state;
    const { chartSet, themeSet, xAxisSet, yAxisSet, plotData } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          params = {
            plotOptions: {
              series: {
                color: `#${hex}`
              }
            }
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
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet
        });
        $(el).colpickHide();
        if (!plotData.length) return;
        _this.chartInstance.update(params);
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-title",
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
    let { propertion, process, treat, resultArr, runBool } = this.state;
    if (!resultArr.length || runBool) return;

    let arr = [...JSON.parse(JSON.stringify(resultArr))];
    let jmap = {
      propertion: propertion,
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
    if (!arr.length) {
      message.warn("对应分组不能为空！");
      return;
    }
    this.setState({
      runBool: true
    });
    handleFetchPostJson(processApi.asequences, {
      project_id: this.project_id,
      treat: treat,
      chapter: chapter,
      smap: smap,
      jmap: jmap,
      propertion: propertion,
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
            // message.success(
            //   <span
            //     style={{
            //       display: "inline-block",
            //       textAlign: "left",
            //       verticalAlign: "top"
            //     }}
            //   >
            //     分析任务已提交，请稍后选择刷新！ <br />
            //     <span style={{ marginLeft: -25 }}>
            //       记录号为：{res.data.rnumber}
            //     </span>
            //   </span>
            // );
          } else {
            this.setState({
              recordValue: res.data.rnumber
            });
            message.success(`分析成功！记录号为：${res.data.rnumber}`);
            this.sequence(
              {
                project_id: this.project_id,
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
        message.error("运行失败，请重新提交！");
      });
  };

  // 获取绘图数据
  sequence = (params, type) => {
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
            // y_title:
            //   yAxisTitle.indexOf(this.state.yAxisSet.y_title) === -1
            //     ? this.state.yAxisSet.y_title
            //     : this.state.propertion === "TRUE"
            //     ? "Percent of Sequences(%)"
            //     : "Number of Sequences"
          }
        }
      : {};

    handleFetchPostJson(processApi.sequence, params)
      .then(res => {
        if (res.data && res.data.code === 2000) {
          if (res.data.table && res.data.table.messages) {
            message.error(res.data.table.messages);
            return;
          }
          let table_data = res.data.table.table_data || [];
          let originalResponse = dataReorganization(table_data);
          if (type && this.propertion) {
            obj.yAxisSet.y_title =
              this.propertion === "TRUE"
                ? "Percent of Sequences(%)"
                : "Number of Sequences";
          }
          this.setState(
            {
              ...obj,
              columns: originalResponse.columns,
              originalData: originalResponse.data,
              columns_backend: originalResponse.columns,
              plainOptions: originalResponse.plainOptions,
              // downloadOptions: res.data.table.down_table,
              dataSource: originalResponse.data,
              plotData: res.data.table.plot_data.plot,
              loading: false,
              reSet: true
            },
            () => {
              this.setState({
                reSet: false
              });
              this.highchartsFn();
            }
          );
          if (!res.data.table.plot_data.plot.length) {
            message.error("分组或样品数据不满足要求！");
          }
        } else if (res.data.code === 4009) {
          message.warning(`${res.data.message}！`);
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败!");
      });
  };

  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { set, arr, ...other } = params;
    let obj =
      params.process || set
        ? {}
        : {
            process: "None",
            propertion: "FALSE"
          };

    this.propertion = set
      ? null
      : obj.propertion
      ? obj.propertion
      : other.propertion;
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
    this.sequence(params, "record");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    if (!this.state.plotData.length) {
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
        "序列长度分布",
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

  // 纵坐标和数据处理
  // params => value || obj
  propertionProcess = params => {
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
    const xml = new XMLSerializer().serializeToString(svg);
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        source: xml,
        prefix: "序列长度分布",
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
      // activeKey: "2",
      // recordValue: "origin",
      selected: [true, false]
    });
    this.sequence(params, "delete");
  };

  render() {
    const {
      columns,
      plainOptions,
      dataSource,
      // downloadOptions,
      loading,
      selected,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      reSet,
      newPlan,
      recordValue,
      propertion,
      process,
      resultArr,
      activeKey,
      runBool,
      delGroup
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列长度分布"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div
            className="left-process-content"
            id="left-process-content"
            style={{ paddingBottom: 0 }}
          >
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs
              defaultActiveKey="firstTab"
              // style={{ height: "100%" }}
              className="lp-content-center"
              // className="tabs-height"
            >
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
                    minHeight: 480,
                    overflow: "auto"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        delGroup,
                        refresh: true,
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr,
                        analysisType: "diversity"
                      }}
                    />
                  </div>
                  <div
                    id="highcharts-sequence"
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
                    title="序列长度表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    // downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName="序列长度表"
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
              // defaultActiveKey="1"
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sequenceLength_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2" forceRender={true}>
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
                    <RadioWordwrap
                      {...{
                        type: "propertion",
                        labelName: "纵坐标",
                        radioArr: [
                          { name: "序列数目", value: "FALSE" },
                          { name: "百分比", value: "TRUE" }
                        ],
                        value: propertion,
                        radioStyle: {
                          marginTop: 13
                        },
                        labelNameStyle: {
                          color: "rgba(0, 0, 0, 0.4)"
                        },
                        radioGroupStyle: {
                          marginLeft: 57
                        },
                        radioGroupSubSpanStyle: {
                          verticalAlign: "middle"
                        },
                        radioChange: this.propertionProcess
                      }}
                    />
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
                          marginBottom: 25
                        },
                        radioGroupSubSpanStyle: {
                          verticalAlign: "middle"
                        },
                        radioGroupSubArrStyle: [
                          { marginRight: 50 },
                          { marginRight: 0 },
                          { marginRight: 0 }
                        ],
                        radioChange: this.propertionProcess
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
                          {/* <SelectComponent
                            selectOptionsArr={plotColor}
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
                          /> */}
                          <ColpickComponent
                            label_name="图表颜色"
                            bg_color={chartSet.color}
                            color_button="color-button-chartSet-title"
                            // bg_color={xAxisSet.x_title_color}
                            // color_button={"color-button-xAxis-title"}
                          />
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

export default SequentialDenoising;
