import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import Highcharts3D from "highcharts/highcharts-3d";
import store from "../../../redux/config/Store";
import { annovar_data } from "../../../utils/collapseData";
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
  valueArr,
  coloArr,
  DownloadBtn,
  UpdownLinkage,
  SelectComponent,
  IconFoldComponent,
  MultiCheckboxComponent,
  SelectIconColumnComponent
} from "../../common/analysisCommon/FormComponent";
import {
  debounce,
  searchMethod,
  dataReorganization,
  removeColPickMethod,
  checkBoxChangeMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { handleFetchPostJson } from "../../../request/request";
import api from "../../../fetch/transcriptome";
Exporting(Highcharts);
Highcharts3D(Highcharts);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "8_variantions/8.3_annovar";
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
  color_name: "first_color",
  inverted: false,
  option3dBar: false,
  selected: [true, false, false, false],
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false
    },
    {
      txt: "显示数值",
      checked: true
    },
    // {
    //   txt: "显示饼状图",
    //   checked: false
    // },
    {
      txt: "X轴升序",
      checked: false
    }
  ],
  upArr: [{ value: "显示饼状图", checked: false }],
  downArr: [
    { value: "显示名称", checked: false, disabled: true },
    { value: "显示数值", checked: false, disabled: true }
  ],
  visible: true,
  bar_padding: 0.1
};
const themeSet = {
  main_title: "",
  main_title_color: "#000000",
  main_title_size: "12",
  main_title_font: "Arial"
};
const xAxisSet = {
  x_title: "Genome Region",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "45",
  x_title_color: "#000000",
  x_text_color: "#000000"
};
const yAxisSet = {
  y_title: "Variants Counts",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#000000",
  y_text_color: "#000000"
};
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

class Annovar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        ...JSON.parse(JSON.stringify(chartSet))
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
      barData: [],
      ascBarData: [],
      pieData: [],
      ascPieData: [],

      activeKey: "1",
      isFold: false,
      columns_backend: [],
      plainOptions: [],
      originalData: [],
      dataSource: [],
      columns: [],
      reSet: false,
      loading: false,
      searchValue: "",
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };

    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.annovarFn();
  }
  componentWillUnmount() {
    removeColPickMethod();
  }

  // 获取数据
  annovarFn = () => {
    handleFetchPostJson(api.annovar, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let ascBarData = [];
          let ascPieData = [];
          let table = dataReorganization(data.res.table_data || []);

          if (data.res.plot_data && data.res.plot_data.bar_plot.length) {
            ascBarData = JSON.parse(
              JSON.stringify(data.res.plot_data.bar_plot)
            );
            ascBarData.sort(function (a, b) {
              return a[1] - b[1];
            });
          }

          if (data.res.plot_data && data.res.plot_data.pie_plot.length) {
            ascPieData = JSON.parse(
              JSON.stringify(data.res.plot_data.pie_plot)
            );
            ascPieData.sort(function (a, b) {
              return a.y - b.y;
            });
          }
          this.setState(
            {
              ascBarData,
              ascPieData,
              barData: data.res.plot_data.bar_plot,
              pieData: data.res.plot_data.pie_plot,
              columns: table.columns,
              dataSource: table.data,
              originalData: table.data,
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
      barData,
      pieData,
      ascBarData,
      ascPieData,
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
    this.chartInstance = Highcharts.chart("highcharts-mixture", {
      chart: {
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
      colors: colors,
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
        gridLineWidth: chartSet.checkedArr[0].checked ? 1 : 0,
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
        gridLineWidth: chartSet.checkedArr[0].checked ? 1 : 0,
        minorGridLineWidth: 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      // tooltip: {
      //   formatter: function() {
      //     return `<span>
      //     <span>X: </span><span style="font-size: 14px; font-weight: bold">${this.key}</span>
      //     <br />
      //     <span>Y: </span><span>${this.point.y}</span>
      //   </span>`;
      //   }
      // },
      plotOptions: {
        series: {
          pointPadding: chartSet.bar_padding,
          groupPadding: 0,
          dataLabels: {
            style: {
              fontSize: "12px",
              fontWeight: "normal",
              color: "#666666"
            }
          }
        },
        column: {
          depth: 25,
          dataLabels: {
            format: "{y}",
            enabled: chartSet.checkedArr[1].checked
          }
        },
        pie: {
          dataLabels: {
            enabled: chartSet.downArr[0].checked || chartSet.downArr[1].checked,
            format: `<b>${
              chartSet.downArr[0].checked ? "{point.name}" : ""
            }</b>${
              chartSet.downArr[0].checked && chartSet.downArr[1].checked
                ? ":"
                : ""
            } ${chartSet.downArr[1].checked ? "{point.percentage:.1f}%" : ""}`
          }
        }
      },
      series: [
        {
          name: "Brands",
          type: "column",
          colorByPoint: true,
          data: chartSet.checkedArr[2].checked ? ascBarData : barData
        },
        {
          name: "Brands",
          type: "pie",
          slicedOffset: 20,
          center: [100, 60],
          size: "20%",
          zIndex: 10,
          visible: chartSet.upArr[0].checked,
          data: chartSet.checkedArr[2].checked ? ascPieData : pieData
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
  };
  bindColpickMethods = (type, obj_name, name) => {
    let params = {};
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
        $(el).colpickHide();
        this.setState({
          themeSet,
          xAxisSet,
          yAxisSet
        });
        if (!barData.length) return;
        this.chartInstance.update(params);
      }
    });
  };

  // 图表类型
  selectClick = index => {
    let { chartSet, barData } = this.state;
    for (let i = 0; i < chartSet.selected.length; i++) {
      chartSet.selected[i] = false;
    }
    chartSet.selected[index] = true;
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
    this.setState(
      {
        chartSet
      },
      () => {
        if (!barData.length) return;
        this.highchartsFn();
      }
    );
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    let params = {};
    let { chartSet, barData, pieData } = this.state;
    chartSet.checkedArr[index].checked = value;
    params =
      index === 1
        ? {
            plotOptions: {
              column: {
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

    this.setState(
      {
        chartSet
      },
      () => {
        if (index === 2 && barData.length) {
          this.highchartsFn();
        }
      }
    );
    if (!barData.length) return;
    if (index !== 3) {
      this.chartInstance.update(params);
    }
  };

  upChange = (e, index) => {
    let { chartSet, barData } = this.state;
    chartSet.upArr[index].checked = e.target.checked;
    chartSet.downArr.forEach((item, i) => {
      chartSet.downArr[i].disabled = !e.target.checked;
    });
    this.setState(
      {
        chartSet
      },
      () => {
        if (barData.length) {
          this.highchartsFn();
        }
      }
    );
  };

  downChange = (e, index) => {
    let { chartSet } = this.state;
    if (!chartSet.upArr[0].checked) return;
    chartSet.downArr[index].checked = e.target.checked;
    this.setState({
      chartSet
    });
    this.chartInstance.update({
      plotOptions: {
        pie: {
          dataLabels: {
            enabled: chartSet.downArr[0].checked || chartSet.downArr[1].checked,
            format: `<b>${
              chartSet.downArr[0].checked ? "{point.name}" : ""
            }</b>${
              chartSet.downArr[0].checked && chartSet.downArr[1].checked
                ? ":"
                : ""
            } ${chartSet.downArr[1].checked ? "{point.percentage:.1f}%" : ""}`
          }
        }
      }
    });
  };

  selectChartChange = (value, obj_name, name) => {
    let params = {};
    const { chartSet, xAxisSet, barData } = this.state;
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
    if (!barData.length) return;
    this.chartInstance.update(params);
  };

  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
    if (!barData.length) return;
    this.chartInstance.update(params);
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    let params = {};
    const { themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
    if (!barData.length) return;
    this.chartInstance.update(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    if (!this.state.barData.length) {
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
        "注释信息表",
        type,
        width,
        height,
        handleFetchPostJson,
        message
      );
    }
  };

  resizeChange = name => {
    const { barData, chartSet, category_color, old_obj } = this.state;
    let category_arr = [];
    barData.forEach(item => {
      category_arr.push(item[0]);
    });
    const resize_node = document.getElementById("left-process-content");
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
        prefix: "annovar",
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
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      plainOptions,
      columns,
      dataSource,
      reSet,
      loading,
      activeKey,
      isFold,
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
          secondTitle="Annovar注释"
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
                    id="highcharts-mixture"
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
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="注释信息表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    // downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName="注释信息表"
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
                    collapseData={annovar_data}
                    isTrans={true}
                  />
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
                                selected={chartSet.selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>
                          <MultiCheckboxComponent
                            labelName="图表样式"
                            checkedArr={chartSet.checkedArr}
                            checkboxChartChange={this.checkboxChartChange}
                            checkedContainer={{ marginTop: 8 }}
                            checkedStyle={{ marginLeft: 34 }}
                            checkboxStyle={{ marginBottom: 8, marginRight: 5 }}
                          />

                          <UpdownLinkage
                            labelName="饼状图样式"
                            upArr={chartSet.upArr}
                            downArr={chartSet.downArr}
                            upChange={this.upChange}
                            downChange={this.downChange}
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
export default Annovar;
