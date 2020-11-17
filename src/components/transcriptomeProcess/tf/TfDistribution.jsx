import React, { Component } from "react";
import { Tabs, Icon, Collapse, Checkbox, message } from "antd";
import $ from "jquery";
import Highcharts from "highcharts";
import Highcharts3D from "highcharts/highcharts-3d";
import Exporting from "highcharts/modules/exporting";
import store from "../../../redux/config/Store";
import { tfDistribution_data } from "../../../utils/collapseData";
import { IconFont } from "../../common/IconFontComponent";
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
  SelectAnalysisComponent,
  InputAnalysisComponent,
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
  dataReorganization
} from "../../../utils/tableMethods";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/transcriptome";
Highcharts3D(Highcharts);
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
  },
  {
    value: "打印图表",
    type: "print"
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
const chartSet = {
  chartBg: "#1890ff",
  option3dBar: false,
  inverted: false,
  labelEnable: true,
  add_grid: 1,
  bar_padding: 0.1,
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
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333"
};

const xAxisSet = {
  x_title: "TF family",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "10",
  x_text_font: "Arial",
  x_text_rotate: "90",
  x_title_color: "#666666",
  x_text_color: "#666666"
};

const yAxisSet = {
  y_title: "Number of Gene",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666"
};

const long_chapter = "9_tf/9.1_tfDistribution";
const chapter = "tfDistribution";
class TfDistribution extends Component {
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
      activeKey: "1",
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      loading: false,
      reSet: false,
      isFold: false
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.tfFn();
  }
  componentWillUnmount() {
    removeColPickMethod();
  }

  // 获取数据
  tfFn = () => {
    handleFetchPostJson(api.tf, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let table = dataReorganization(data.res.TF_table.show_data || []);
          let downloadOptions = [
            {
              down_txt: "下载全部数据（.xls）",
              down_format: "all.TF.xls",
              down_url: data.res.TF_table.down_link
            }
          ];
          this.setState(
            {
              barData: data.res.json_file.plot_data,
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
              this.highchartsBarFn();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  // 绘图方法柱状图
  highchartsBarFn = () => {
    const { chartSet, themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
          formatter: function() {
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
        formatter: function() {
          return `<span>
          <span>X: </span><span style="font-size: 14px; font-weight: bold">${this.key}</span>
          <br />
          <span>Y: </span><span>${this.point.y}</span>
        </span>`;
        }
      },
      plotOptions: {
        column: {
          depth: 25
        },
        series: {
          color: chartSet.chartBg,
          pointPadding: chartSet.bar_padding,
          // groupPadding: 0,
          dataLabels: {
            style: {
              fontSize: "12px",
              fontWeight: "normal",
              color: "#666666"
            },
            format: "{y}",
            enabled: chartSet.labelEnable
          }
        }
      },
      series: [
        {
          data: barData,
          turboThreshold: 20000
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
    const { chartSet, themeSet, xAxisSet, yAxisSet, barData } = this.state;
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
        }
        $(el).colpickHide();
        this.setState({
          chartSet,
          themeSet,
          xAxisSet,
          yAxisSet
        });
        if (barData.length) {
          this.chartInstanceBar.update(params);
        }
      }
    });
  };
  selectChartChange = (value, obj_name, name) => {
    let { chartSet, xAxisSet, barData } = this.state;
    let params = {};
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        params = {
          colors: valueArr[chartSet.color_name]
        };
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
    this.setState({
      chartSet,
      xAxisSet
    });
    if (barData.length) {
      this.chartInstanceBar.update(params);
    }
  };
  // 图表类型
  selectClick = index => {
    let { chartSet, barData } = this.state;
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
    this.setState(
      {
        chartSet
      },
      () => {
        if (barData.length) {
          this.highchartsBarFn();
        }
      }
    );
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
    } else if (obj_name === "yAxisSet") {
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
    if (barData.length) {
      this.chartInstanceBar.update(params);
    }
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
    }
    this.setState({
      themeSet,
      xAxisSet,
      yAxisSet
    });
    if (barData.length) {
      this.chartInstanceBar.update(params);
    }
  };
  // 图表样式
  checkboxChartChange = (value, index) => {
    let params = {};
    const { chartSet, barData } = this.state;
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
    if (barData.length) {
      this.chartInstanceBar.update(params);
    }
  };

  // 绘图导出或打印文件
  exportFile = type => {
    if (!this.state.barData.length) {
      message.error("暂无数据！");
      return;
    }
    if (type === "print") {
      this.chartInstanceBar.print();
    } else {
      const svg = document.querySelector(".highcharts-root");
      if (!svg) return;
      svg.removeAttribute("style");
      svg.removeAttribute("viewBox");
      const width = svg.clientWidth;
      const height = svg.clientHeight;
      downloadImg(
        svg,
        "转录因子家族分布",
        type,
        width,
        height,
        handleFetchPostJson,
        message
      );
    }
  };
  resizeChange = () => {
    const { barData } = this.state;
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth,
            height: clientHeight
          },
          () => {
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
        project_id: this.project_id,
        record_id: "origin",
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: "tfDistribution",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      activeKey,
      columns,
      plainOptions,
      dataSource,
      loading,
      reSet,
      isFold,
      downloadOptions
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="转录因子分析"
          secondTitle="转录因子家族分布"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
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
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="转录因子家族分布表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    downloadOptions={downloadOptions}
                    dataSource={dataSource}
                    reSet={reSet}
                    // fileName="转录因子家族分布"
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
                    collapseData={tfDistribution_data}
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
export default TfDistribution;
