import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import Highcharts3D from "highcharts/highcharts-3d";
import store from "../../../redux/config/Store";
import { InDel_data } from "../../../utils/collapseData";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import api from "../../../fetch/transcriptome";
import {
  MultiCheckboxComponent,
  SelectComponent,
  IconFoldComponent,
  valueArr,
  coloArr,
  RadioWordwrap,
  SelectIconColumnComponent,
  ChartSwitch
} from "../../common/analysisCommon/FormComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
Exporting(Highcharts);
Highcharts3D(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "8_variantions/8.2_InDel";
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

const iconSelectedArr = [
  {
    icon: "icon-g_histogram",
    iconActive: "icon-histogram",
    name: "多个垂直柱状图",
    title: "多个垂直柱状图",
    selected: true
  },
  {
    icon: "icon-g_accumulation",
    iconActive: "icon-accumulation",
    name: "垂直堆积柱状图",
    title: "垂直堆积柱状图",
    selected: false
  },
  {
    icon: "icon-g_percentage",
    iconActive: "icon-percentage",
    name: "垂直百分比堆积图",
    title: "垂直百分比堆积图",
    selected: false
  },
  {
    icon: "icon-g_cluster",
    iconActive: "icon-cluster",
    name: "多个水平柱状图",
    title: "多个水平柱状图",
    selected: false
  },
  {
    icon: "icon-g_percentage_accumulation",
    iconActive: "icon-percentage_accumulation",
    name: "水平堆积柱状图",
    title: "水平堆积柱状图",
    selected: false
  },
  {
    icon: "icon-g_strip",
    iconActive: "icon-strip",
    name: "水平百分比堆积图",
    title: "水平百分比堆积图",
    selected: false
  },
  {
    icon: "icon-g_three_clusters",
    iconActive: "icon-three_clusters",
    name: "3D柱状图",
    title: "3D柱状图",
    selected: false
  },
  {
    icon: "icon-g_sacked_cluster",
    iconActive: "icon-sacked_cluster",
    name: "3D堆积柱状图",
    title: "3D堆积柱状图",
    selected: false
  },
  {
    icon: "icon-g_hundred",
    iconActive: "icon-hundred",
    name: "3D百分比堆积图",
    title: "3D百分比堆积图",
    selected: false
  }
];
const plotStyle = [
  {
    inverted: false,
    enabled: false,
    stacking: null
  },
  {
    inverted: false,
    enabled: false,
    stacking: "normal"
  },
  {
    inverted: false,
    enabled: false,
    stacking: "percent"
  },
  {
    inverted: true,
    enabled: false,
    stacking: null
  },
  {
    inverted: true,
    enabled: false,
    stacking: "normal"
  },
  {
    inverted: true,
    enabled: false,
    stacking: "percent"
  },
  {
    inverted: false,
    enabled: true,
    stacking: null
  },
  {
    inverted: false,
    enabled: true,
    stacking: "normal"
  },
  {
    inverted: false,
    enabled: true,
    stacking: "percent"
  }
];
const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
const chartSet = {
  color_name: "first_color",
  index: 0,
  // option3d: false,
  // inverted: false,
  // legendEnable: true,
  // label: true,
  bar_padding: 0.1,
  // selected: [true, false],
  checkedArr: [
    {
      txt: "添加网络线",
      checked: true
    },
    {
      txt: "显示数值",
      checked: true
    }
  ]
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
  y_title: "Number",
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
  position: "right"
};

const labelSet = {
  label_rotate: "0",
  label_font: "Arial",
  label_font_size: "13",
  label_font_color: "#000000"
};
class InDel extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        ...JSON.parse(JSON.stringify(chartSet)),
        iconSelectedArr: JSON.parse(JSON.stringify(iconSelectedArr))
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
      labelSet: {
        ...labelSet
      },

      categories: [],
      // categories: ["S1", "S2", "S3", "S4", "S5"],
      plotData: [
        // {
        //   name: "Hete",
        //   data: [321, 348, 321, 348, 335]
        // },
        // {
        //   name: "Homo",
        //   data: [321, 348, 321, 348, 335]
        // }
      ],

      activeKey: "1",
      columns_backend: [],
      plainOptions: [],
      originalData: [],
      dataSource: [],
      columns: [],
      reSet: false,
      loading: false,
      searchValue: "",
      isFold: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.indelFn();
  }

  componentWillUnmount() {
    removeColPickMethod();
  }

  // 获取数据
  indelFn = () => {
    handleFetchPostJson(api.indel, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let table = dataReorganization(data.res.indel_table.show_data || []);
          let downloadOptions = [
            {
              down_txt: "下载全部数据（.xls）",
              down_format: "indel.xls",
              down_url: data.res.indel_table.down_link
            }
          ];
          this.setState(
            {
              plotData: data.res.json_file.plot_data.type_plot,
              categories: data.res.json_file.plot_data.categories,
              downloadOptions,
              columns: table.columns,
              originalData: table.data,
              dataSource: table.data,
              columns_backend: table.columns,
              plainOptions: table.plainOptions,
              reSet: true
            },
            () => {
              this.setState({
                reSet: false
              });
              this.resizeChange("color_name");
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  // 绘图方法
  highchartsFn = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      categories,
      plotData,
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
    this.chartInstance = Highcharts.chart("highcharts-bar", {
      chart: {
        type: "column",
        inverted: plotStyle[chartSet.index].inverted,
        options3d: {
          enabled: plotStyle[chartSet.index].enabled,
          alpha: 10,
          beta: 25,
          depth: 70
        }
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
      legend: {
        enabled: true,
        ...legendPos[legendSet.position],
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
      exporting: {
        enabled: false
      },
      xAxis: {
        categories: categories,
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
        gridLineWidth: chartSet.checkedArr[0].checked,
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
          formatter: function () {
            return this.value;
          }
        },
        lineWidth: 1,
        gridLineWidth: chartSet.checkedArr[0].checked,
        minorGridLineWidth: 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      // tooltip: {
      //   formatter: function() {
      //     return `<span>
      //   <span>X: </span><span style="font-size: 14px; font-weight: bold">${this.key}</span>
      //   <br />
      //   <span>Y: </span><span>${this.point.y}</span>
      // </span>`;
      //   }
      // },
      plotOptions: {
        column: {
          stacking: plotStyle[chartSet.index].stacking
        },
        series: {
          pointPadding: chartSet.bar_padding,
          groupPadding: 0,
          dataLabels: {
            style: {
              fontSize: labelSet.label_font_size + "px",
              fontWeight: labelSet.label_font,
              color: labelSet.label_font_color
            },
            format: "{y}",
            rotation: Number(labelSet.label_rotate),
            enabled: chartSet.checkedArr[1].checked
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
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-type",
          "chartSet",
          "chartBg"
        );
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-themeSet",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxisSet-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxisSet-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxisSet-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxisSet-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legendSet-title",
          "legendSet",
          "l_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legendSet-text",
          "legendSet",
          "l_text_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-labelSet",
          "labelSet",
          "label_font_color"
        );
      });
    }
  };
  bindColpickMethods = (type, obj_name, name) => {
    let params = {};
    const obj = this.state;
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      plotData
    } = this.state;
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
        } else if (obj_name === "legendSet") {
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
        } else {
          labelSet[name] = `#${hex}`;
          params = {
            plotOptions: {
              series: {
                dataLabels: {
                  style: {
                    color: `#${hex}`
                  }
                }
              }
            }
          };
        }
        $(el).colpickHide();
        this.setState({
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet,
          legendSet,
          labelSet
        });

        if (plotData.length) {
          this.chartInstance.update(params);
        }
      }
    });
  };

  // 图表类型
  selectClick = (index, obj) => {
    let { chartSet, plotData } = this.state;
    chartSet.iconSelectedArr.forEach((item, i) => {
      chartSet.iconSelectedArr[i].selected = false;
    });
    chartSet.iconSelectedArr[index].selected = true;
    chartSet.index = index;
    this.setState(
      {
        chartSet
      },
      () => {
        if (plotData.length) {
          this.highchartsFn();
        }
      }
    );
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    let params = {};
    const { chartSet, plotData } = this.state;
    chartSet.checkedArr[index].checked = value;
    params = index
      ? {
          plotOptions: {
            series: {
              dataLabels: {
                enabled: value
              }
            }
          }
        }
      : {
          xAxis: {
            gridLineWidth: value ? 1 : 0
          },
          yAxis: {
            gridLineWidth: value ? 1 : 0
          }
        };

    this.setState({
      chartSet
    });
    if (plotData.length) {
      this.chartInstance.update(params);
    }
  };

  selectChartChange = (value, obj_name, name) => {
    let params = {};
    const { chartSet, xAxisSet, labelSet, plotData } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        this.setState({
          chatSet: chartSet
        });
        this.resizeChange("color_name");
      } else {
        params = {
          plotOptions: {
            series: {
              pointPadding: value
            }
          }
        };
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      params = {
        xAxis: {
          labels: {
            rotation: Number(value)
          }
        }
      };
    } else if (obj_name === "labelSet") {
      labelSet[name] = value;
    }
    if (plotData.length) {
      if (name === "label_rotate") {
        this.highchartsFn();
      } else {
        if (name !== "color_name") {
          this.chartInstance.update(params);
        }
      }
    }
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
    if (plotData.length) {
      this.chartInstance.update(params);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      plotData
    } = this.state;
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
    } else if (obj_name === "legendSet") {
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
    } else {
      type === "font"
        ? (labelSet["label_font"] = value)
        : (labelSet["label_font_size"] = value);
      params = {
        plotOptions: {
          series: {
            dataLabels: {
              style: {
                [type === "font" ? "fontFamily" : "fontSize"]:
                  value + (type === "font" ? "" : "px")
              }
            }
          }
        }
      };
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet
    });
    if (plotData.length) {
      this.chartInstance.update(params);
    }
  };

  radioChange = params => {
    let updateObj = {};
    const { chartSet, legendSet, plotData } = this.state;
    if (params.type === "legendEnable") {
      chartSet[params.type] = params.value;
      updateObj = {
        legend: {
          enabled: params.value
        }
      };
    } else {
      legendSet[params.type] = params.value;
      updateObj = {
        legend: {
          ...legendPos[params.value]
        }
      };
    }
    this.setState({
      chartSet,
      legendSet
    });
    if (plotData.length) {
      this.chartInstance.update(updateObj);
    }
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
        "InDel信息表",
        type,
        width,
        height,
        handleFetchPostJson,
        message
      );
    }
  };

  resizeChange = name => {
    const { plotData, chartSet, category_color, old_obj } = this.state;
    const resize_node = document.getElementById("left-process-content");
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

          let color_arr = valueArr[chartSet.color_name];
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            color_arr,
            chartSet.color_name
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 1.0,
            height: clientHeight * 0.8
          },
          () => {
            if (plotData.length) {
              this.highchartsFn();
            }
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
    let svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    let width = svg.clientWidth;
    let height = svg.clientHeight;
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: "origin",
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "InDel",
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
      this.chartInstance.update({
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
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      plainOptions,
      columns,
      dataSource,
      reSet,
      loading,
      activeKey,
      selectValue,
      isFold,
      activeTab,
      plotData,
      downloadOptions,
      renameVisible,
      categories,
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
        <TranscriptomeHeaderComponent
          firstTitle="变异检测"
          secondTitle="InDel"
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
            <Tabs defaultActiveKey="firstTab">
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
                    position: "relative",
                    minHeight: 480,
                    overflow: "auto"
                  }}
                >
                  {/* <div
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      zIndex: 1
                    }}
                  >
                    <DownloadBtn
                      downloadArr={exportArr}
                      exportFile={this.exportFile}
                    />
                  </div> */}
                  <AnalysisRecordComponent
                    {...{
                      rename: true,
                      recordBool: true,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameArr: categories,
                      renameVisible,
                      showHideRename: this.showRename
                    }}
                  />
                  <div
                    id="highcharts-bar"
                    style={{
                      width: "auto",
                      height: "calc(100% - 35px)"
                      // marginTop: 35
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
                    title="InDel信息表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    // fileName="变异检测"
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
              isFold={isFold}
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
                  <CollapseComponent collapseData={InDel_data} isTrans={true} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div style={{ color: "#ccc", textAlign: "center" }}>
                  暂无设置
                </div>
                {/* <div className="right-process-overview">
                  <div className="form-container"></div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    // onClick={this.submitClick}
                  >
                    运行
                  </div>
                </div> */}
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
                          {/* <div className="form-details">
                            <span
                              className="form-label"
                              style={{ verticalAlign: "super" }}
                            >
                              图表类型
                            </span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={chartSet.selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div> */}
                          <ChartSwitch
                            labelName="图表类型"
                            chartArr={chartSet.iconSelectedArr}
                            chartChange={this.selectClick}
                            chartContainer={{ marginTop: 15 }}
                          />
                          <MultiCheckboxComponent
                            labelName="图表样式"
                            checkedArr={chartSet.checkedArr}
                            checkboxChartChange={this.checkboxChartChange}
                            checkedContainer={{ marginTop: 8 }}
                            checkedStyle={{ marginLeft: 34 }}
                            checkboxStyle={{
                              marginBottom: 8,
                              marginRight: 5
                            }}
                          />
                          <div style={{ marginTop: 5 }}>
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
                          color_button={"color-button-themeSet"}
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
                          color_button={"color-button-xAxisSet-title"}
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
                          color_button={"color-button-xAxisSet-text"}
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
                          color_button={"color-button-yAxisSet-title"}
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
                          color_button={"color-button-yAxisSet-text"}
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
                          isValue={true}
                          inputValue={legendSet.l_title}
                          bg_color={legendSet.l_title_color}
                          color_button={"color-button-legendSet-title"}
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
                          color_button={"color-button-legendSet-text"}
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
                        <RadioWordwrap
                          labelName="图注位置"
                          type="position"
                          value={legendSet.position}
                          radioArr={[
                            { name: "上", value: "top" },
                            { name: "下", value: "bottom" },
                            { name: "左", value: "left" },
                            { name: "右", value: "right" }
                          ]}
                          radioChange={this.radioChange}
                          labelNameStyle={{
                            color: "rgba(0, 0, 0, 0.6)",
                            fontFamily: "PingFang",
                            marginRight: 34
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          type="tag"
                          isRotate={true}
                          modalTitle="数值样式"
                          bg_color={labelSet.label_font_color}
                          color_button={"color-button-labelSet"}
                          fontValue={labelSet.label_font}
                          rotateValue={labelSet.label_rotate}
                          fontsizeValue={labelSet.label_font_size}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "labelSet",
                              "tag"
                            );
                          }}
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "labelSet",
                              "label_rotate"
                            )
                          }
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
                {/* <div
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
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default InDel;
