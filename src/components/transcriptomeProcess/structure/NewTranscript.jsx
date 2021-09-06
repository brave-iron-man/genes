import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import $ from "jquery";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import Highcharts3D from "highcharts/highcharts-3d";
import store from "../../../redux/config/Store";
import { newTranscript_data } from "../../../utils/collapseData";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import TableComponent from "../../common/analysisCommon/TableComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  SelectIconColumnComponent,
  SelectComponent,
  IconFoldComponent,
  valueArr,
  coloArr,
  RadioWordwrap,
  ColpickComponent,
  MultiCheckboxComponent,
  DownloadBtn
} from "../../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  checkBoxChangeMethod,
  searchMethod,
  debounce,
  dataReorganization,
  getOldMethod
} from "../../../utils/tableMethods";
import { handleFetchPostJson } from "../../../request/request";
import api from "../../../fetch/transcriptome";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
Exporting(Highcharts);
Highcharts3D(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;

const long_chapter = "7_structure/7.2_newTranscript";
const fileNameArr = [
  "新转录本注释",
  "新转录本注释统计",
  "新转录本序列",
  "新转录本结构"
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
  },
  {
    value: "打印图表",
    type: "print"
  }
];
const iconSelectedPieArr = [
  {
    icon: "icon-g_pie_chart",
    iconActive: "icon-pie_chart",
    name: "饼图"
  },
  {
    icon: "icon-g_circular_graph1",
    iconActive: "icon-circular_graph1",
    name: "圆环图"
  },
  {
    icon: "icon-g_3d_pie_chart",
    iconActive: "icon-3d_pie_chart",
    name: "3D饼图"
  },
  {
    icon: "icon-3d_g_rging_graph",
    iconActive: "icon-3d_ring_graph",
    name: "3D圆环图"
  }
];
const iconSelectedBarArr = [
  {
    icon: "icon-single_horizontal_histogram",
    iconActive: "icon-single_histogram",
    name: "垂直柱状图"
  },
  {
    icon: "icon-g_single_horizontal_histogram",
    iconActive: "icon-g_single_histogram",
    name: "水平柱状图"
  },
  {
    icon: "icon-g_s_histogram",
    iconActive: "icon-s_histogram",
    name: "3D垂直柱状图"
  },
  {
    icon: "icon-G_vertical_column_chart",
    iconActive: "icon-Vertical_column_chart",
    name: "3D垂水平柱状图"
  }
];
const barPaddingArr = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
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
  chartBg: "#1890ff",
  innerSize: "0",
  option3dPie: false,
  option3dBar: false,
  inverted: false,
  legendEnable: true,
  labelEnable: true,
  add_grid: 1,
  bar_padding: 0.1,
  selectPie: [true, false, false],
  selectBar: [true, false, false, false],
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
  main_title: "New Transcript Class Code Distribution",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333",
  main_bar_title: "",
  main_bar_title_font: "Arial",
  main_bar_title_size: "14",
  main_bar_title_color: "#333333"
};

const xAxisSet = {
  x_title: "Database",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "14",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#666666",
  x_text_color: "#666666"
};

const yAxisSet = {
  y_title: "Sequence number",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666"
};
const legendSet = {
  l_title: "Class code",
  l_title_font: "Arial",
  l_title_size: "14",
  l_text_size: "14",
  l_text_font: "Arial",
  l_title_color: "#666666",
  l_text_color: "#666666",
  position: "right"
};

class NewTranscript extends Component {
  constructor(props) {
    super(props);
    this.state = {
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

      pieData: [],
      barData: [],
      activeTab: "firstTab",
      activeKey: "1",
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      loading: false,
      reSet: false,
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
    this.newTranscriptFn();
  }
  componentWillUnmount() {
    removeColPickMethod();
  }

  // 新转录本分析
  newTranscriptFn = () => {
    handleFetchPostJson(api.newTranscript, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let table = dataReorganization(
            data.res.Transcript_table.show_data || []
          );
          let downloadOptions = [];

          Object.keys(data.res).forEach((item, index) => {
            if (index <= 3)
              downloadOptions.push({
                down_txt: `下载${fileNameArr[index]}文件`,
                down_format: fileNameArr[index],
                down_url: data.res[item].down_link
              });
          });
          this.setState(
            {
              downloadOptions,
              columns: table.columns,
              originalData: table.data,
              dataSource: table.data,
              columns_backend: table.columns,
              plainOptions: table.plainOptions,
              pieData: data.res.json_file.plot_data.pie_plot,
              barData: data.res.json_file.plot_data.bar_plot
            },
            () => {
              // this.highchartsPieFn();
              // this.highchartsBarFn();
              this.resizeChange("color_name");
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  // 绘图方法饼图
  highchartsPieFn = () => {
    const {
      chartSet,
      themeSet,
      legendSet,
      pieData,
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
    this.chartInstancePie = Highcharts.chart("highcharts-pie", {
      chart: {
        type: "pie",
        options3d: {
          enabled: chartSet.option3dPie,
          alpha: 45,
          beta: 0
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
        enabled: chartSet.legendEnable,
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
      tooltip: {
        pointFormat: "{series.name}: <b>{point.percentage:.1f}%</b>"
      },
      plotOptions: {
        pie: {
          innerSize: chartSet.innerSize,
          allowPointSelect: true,
          cursor: "pointer",
          showInLegend: true,
          depth: 35,
          dataLabels: {
            enabled: true,
            style: {
              fontSize: "12px",
              fontWeight: "normal",
              color: "#666666"
            },
            format: "<b>{point.name}</b>: {point.percentage:.1f} %"
          }
        }
      },
      series: [
        {
          name: "Brands",
          data: pieData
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

  // 绘图方法柱状图
  highchartsBarFn = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
    this.chartInstanceBar = Highcharts.chart("highcharts-bar", {
      chart: {
        type: "column",
        inverted: chartSet.inverted,
        options3d: {
          enabled: chartSet.option3dBar,
          alpha: 10,
          beta: 25,
          depth: 70
        }
      },
      credits: {
        enabled: false
      },
      title: {
        text: themeSet.main_bar_title,
        style: {
          color: themeSet.main_bar_title_color,
          fontSize: themeSet.main_bar_title_size + "px",
          fontFamily: themeSet.main_bar_title_font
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
        gridLineWidth: chartSet.add_grid,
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
        gridLineWidth: chartSet.add_grid,
        minorGridLineWidth: 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      tooltip: {
        formatter: function () {
          return `<span>
          <span>X: </span><span style="font-size: 14px; font-weight: bold">${this.key}</span>
          <br />
          <span>Y: </span><span>${this.point.y}</span>
        </span>`;
        }
      },
      plotOptions: {
        series: {
          color: chartSet.chartBg,
          pointPadding: chartSet.bar_padding,
          // groupPadding: 0,
          depth: 25,
          dataLabels: {
            style: {
              fontSize: "12px",
              fontWeight: "normal",
              color: "#666666"
            },
            enabled: chartSet.labelEnable,
            format: "{y}"
          }
        }
      },
      series: [
        {
          data: barData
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
        this.bindColpickMethods(
          "#color-button-themeSet-bar",
          "themeSet",
          "main_bar_title_color"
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
      activeTab,
      pieData,
      barData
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
        $(el).colpickHide();
        this.setState({
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet,
          legendSet
        });
        if (this.state.activeTab === "firstTab" && pieData.length) {
          this.chartInstancePie.update(params);
        } else if (this.state.activeTab === "secondTab" && barData.length) {
          this.chartInstanceBar.update(params);
        }
      }
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let { chartSet, xAxisSet, activeTab, pieData, barData } = this.state;
    let params = {};
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        this.setState({
          chartSet: chartSet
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
    }

    if (activeTab === "firstTab" && pieData.length && name === "color_name") {
      this.chartInstancePie.update(params);
    } else if (activeTab === "secondTab" && barData.length) {
      this.chartInstanceBar.update(params);
    }
  };
  // 图表类型
  selectClick = index => {
    let params = {};
    let { chartSet, activeTab, pieData, barData } = this.state;
    if (activeTab === "firstTab") {
      chartSet.selectPie.forEach((value, i) => {
        chartSet.selectPie[i] = false;
      });
      chartSet.selectPie[index] = true;
      if (index === 1) {
        chartSet.innerSize = "50%";
        chartSet.option3dPie = false;
      } else if (index === 2) {
        chartSet.innerSize = 0;
        chartSet.option3dPie = true;
      } else if (index === 3) {
        chartSet.innerSize = "50%";
        chartSet.option3dPie = true;
      } else {
        chartSet.innerSize = 0;
        chartSet.option3dPie = false;
      }
    } else if (activeTab === "secondTab") {
      chartSet.selectBar.forEach((value, i) => {
        chartSet.selectBar[i] = false;
      });
      chartSet.selectBar[index] = true;
      if (index === 1) {
        chartSet.inverted = true;
        chartSet.option3dBar = false;
      } else if (index === 2) {
        chartSet.inverted = false;
        chartSet.option3dBar = true;
      } else if (index === 3) {
        chartSet.inverted = true;
        chartSet.option3dBar = true;
      } else {
        chartSet.inverted = false;
        chartSet.option3dBar = false;
      }
    }
    this.setState(
      {
        chartSet
      },
      () => {
        if (activeTab === "firstTab" && pieData.length) {
          this.highchartsPieFn();
        } else if (activeTab === "secondTab" && barData.length) {
          this.highchartsBarFn();
        }
      }
    );
  };

  radioChange = params => {
    let updateObj = {};
    const { chartSet, legendSet, pieData } = this.state;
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
    if (pieData.length) {
      this.chartInstancePie.update(updateObj);
    }
  };

  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      pieData,
      barData,
      activeTab
    } = this.state;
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
    } else if (obj_name === "legendSet") {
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
    if (activeTab === "firstTab" && pieData.length) {
      this.chartInstancePie.update(params);
    } else if (activeTab === "secondTab" && barData.length) {
      this.chartInstanceBar.update(params);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      pieData,
      barData,
      activeTab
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
    if (activeTab === "firstTab" && pieData.length) {
      this.chartInstancePie.update(params);
    } else if (activeTab === "secondTab" && barData.length) {
      this.chartInstanceBar.update(params);
    }
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    let params = {};
    const { chartSet, barData, activeTab } = this.state;
    chartSet.checkedArr[index].checked = value;
    chartSet.add_grid = value ? 1 : 0;
    this.setState({
      chartSet
    });
    if (index) {
      params = {
        plotOptions: {
          series: {
            dataLabels: {
              enabled: value
            }
          }
        }
      };
    } else {
      params = {
        xAxis: {
          gridLineWidth: value ? 1 : 0
        },
        yAxis: {
          gridLineWidth: value ? 1 : 0
        }
      };
    }
    if (activeTab === "secondTab" && barData.length) {
      this.chartInstanceBar.update(params);
    }
  };

  // 绘图导出或打印文件
  exportFile = type => {
    let svg;
    const { barData, pieData, activeTab } = this.state;

    if (activeTab === "firstTab") {
      if (!pieData.length) {
        message.error("暂无数据！");
        return;
      }
      if (type === "print") {
        this.chartInstancePie.print();
      }
      svg = document.querySelector("#highcharts-pie .highcharts-root");
    } else if (activeTab === "secondTab") {
      if (!barData.length) {
        message.error("暂无数据！");
        return;
      }
      if (type === "print") {
        this.chartInstanceBar.print();
      }
      svg = document.querySelector("#highcharts-bar .highcharts-root");
    }

    if (!svg) return;
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    downloadImg(
      svg,
      "新转录本分析",
      type,
      width,
      height,
      handleFetchPostJson,
      message
    );
  };
  resizeChange = name => {
    const { pieData, barData, category_color, chartSet, old_obj } = this.state;
    const resize_node = document.getElementById("left-process-content");
    let category_arr = [];
    pieData.forEach(item => {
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
            "color_name"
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
            width: clientWidth,
            height: clientHeight
          },
          () => {
            if (pieData.length) {
              this.highchartsPieFn();
            }
            if (barData.length) {
              this.highchartsBarFn();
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
    const { activeTab } = this.state;
    let svg;
    if (activeTab === "firstTab") {
      svg = document.querySelector("#highcharts-pie .highcharts-root");
    } else if (activeTab === "secondTab") {
      svg = document.querySelector("#highcharts-bar .highcharts-root");
    } else {
      return false;
    }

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
        prefix: activeTab,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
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
    let {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      activeKey,
      columns,
      plainOptions,
      dataSource,
      loading,
      reSet,
      activeTab,
      isFold,
      downloadOptions,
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
          firstTitle="结构分析"
          secondTitle="新转录本分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs
              defaultActiveKey="firstTab"
              onChange={key => {
                this.setState({
                  activeTab: key
                });
              }}
            >
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    饼图
                  </span>
                }
                key="firstTab"
              >
                <div
                  className={`project-overview${
                    activeTab === "firstTab" ? "" : " hide"
                  }`}
                  style={{
                    position: "relative",
                    minHeight: 480,
                    overflow: "auto"
                  }}
                >
                  <div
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
                  </div>
                  <div
                    id="highcharts-pie"
                    style={{
                      width: "auto",
                      height: "calc(100% - 35px)",
                      marginTop: 35
                    }}
                  ></div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    柱状图
                  </span>
                }
                forceRender={true}
                key="secondTab"
              >
                <div
                  className={`project-overview${
                    activeTab === "secondTab" ? "" : " hide"
                  }`}
                  style={{
                    position: "relative",
                    minHeight: 480,
                    overflow: "auto"
                  }}
                >
                  <div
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
                  </div>
                  <div
                    id="highcharts-bar"
                    style={{
                      width: "auto",
                      height: "calc(100% - 35px)",
                      marginTop: 35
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
                key="thirdTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="新转录本分析表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    // fileName="新转录本分析"
                    downloadOptions={downloadOptions}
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
                  <CollapseComponent
                    collapseData={newTranscript_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div
                    className="form-container"
                    style={{ textAlign: "center", color: "#ccc" }}
                  >
                    暂无设置
                  </div>
                </div>
                {/* <div className="button-container">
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
                          <div
                            className={`${
                              activeTab === "firstTab" ? "" : " hide"
                            }`}
                          >
                            <div className="modal-content-new-container">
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
                              <IconFontSymbol
                                icon={"icon-add_group"}
                                iconClass="icon-new-svg"
                                onClick={this.modalContent}
                              />
                            </div>

                            <div className="form-details">
                              <span
                                className="form-label"
                                style={{ verticalAlign: "super" }}
                              >
                                图表类型
                              </span>
                              <div className="form-element">
                                <SelectedIcon
                                  selectClick={this.selectClick}
                                  selected={chartSet.selectPie}
                                  iconSelectedArr={iconSelectedPieArr}
                                />
                              </div>
                            </div>
                            <RadioWordwrap
                              labelName="显示图注"
                              type="legendEnable"
                              value={chartSet.legendEnable}
                              radioArr={[
                                { name: "是", value: true },
                                { name: "否", value: false }
                              ]}
                              radioChange={this.radioChange}
                              labelNameStyle={{
                                color: "rgba(0, 0, 0, 0.6)",
                                fontFamily: "PingFang",
                                marginRight: 34
                              }}
                            />
                          </div>
                          <div
                            className={`${
                              activeTab === "secondTab" ? "" : " hide"
                            }`}
                          >
                            <ColpickComponent
                              label_name="图表颜色"
                              bg_color={chartSet.chartBg}
                              color_button="color-button-chartSet-type"
                            />
                            <div className="form-details">
                              <span
                                className="form-label"
                                style={{ verticalAlign: "super" }}
                              >
                                图表类型
                              </span>
                              <div className="form-element">
                                <SelectedIcon
                                  selectClick={this.selectClick}
                                  selected={chartSet.selectBar}
                                  iconSelectedArr={iconSelectedBarArr}
                                />
                              </div>
                            </div>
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
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div
                          className={`${
                            activeTab === "firstTab" ? "" : " hide"
                          }`}
                        >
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
                        <div
                          className={`${
                            activeTab === "secondTab" ? "" : " hide"
                          }`}
                        >
                          <TitleModalComponent
                            modalTitle="文本样式"
                            isValue={true}
                            inputValue={themeSet.main_bar_title}
                            bg_color={themeSet.main_bar_title_color}
                            color_button={"color-button-themeSet-bar"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "themeSet",
                                "main_bar_title"
                              )
                            }
                            fontsizeValue={themeSet.main_bar_title_size}
                            fontValue={themeSet.main_bar_title_font}
                            selecteOtherChange={(value, type) => {
                              this.selecteOtherChange(value, type, "themeSet");
                            }}
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                      className={`${activeTab === "secondTab" ? "" : " hide"}`}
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
                      className={`${activeTab === "secondTab" ? "" : " hide"}`}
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
                      className={`${activeTab === "firstTab" ? "" : " hide"}`}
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
export default NewTranscript;
