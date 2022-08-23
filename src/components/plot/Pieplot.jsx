import React, { Component } from "react";
import Highcharts from "highcharts";
import Highcharts3D from "highcharts/highcharts-3d";
import Exporting from "highcharts/modules/exporting";
import { Input, Icon, Select, Checkbox, Radio, message } from "antd";
import {
  columnsData,
  storageFn,
  fontSizeArr,
  colorPrefix
} from "../../utils/utils";
import {
  discreteColorsArr,
  CloudTitleComponent,
  ChartColorsComponent,
  discreteColorsCollection
} from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  setItem,
  getItem,
  removeItem,
  debounceOther
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  TagSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../style/pieplot";

const { Option } = Select;
Exporting(Highcharts);
Highcharts3D(Highcharts);

const fontStyleArr = ["normal", "italic"];

export default class Pieplot extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //图表切换0：图表数据，1：图表调整
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      chartState: 0, //图表类型
      graphState: false, //图表设置
      themeState: false, //主标题设置
      tagState: false, //X轴设置
      legendState: false,
      columns: [], //表格头部
      data: [], //表格内容
      series: [], //
      otherSeries: [], //
      enabled3d: false, //开启3d
      innerSize: 0, //内半径大小
      align: "center", //legend水平方向位置
      layout: "horizontal", //
      verticalAlign: "bottom", //legend垂直方向的位置
      plot_file_path: "", //文件路径
      submitTxt: "提交绘图",
      plot_color: "AAAS", //图表颜色
      plot_style: "0", //图表样式
      show_legend_pos: "true", //显示图注
      legend_pos: "bottom", //图注位置
      maintitle: "", //主标题
      maintitle_font: "Arial", //主标题字体;默认arial
      maintitle_fontsize: "14", //主标题字体大小;默认12
      maintitle_color: "#666666", //主标题颜色支持hex、rgba
      maintitle_colorrgb: "RGB(102, 102, 102)",
      show_class_set: true, //显示类别标签
      class_font: "Arial", //类别字体;默认
      class_font_style: "nomal",
      class_fontsize: "14", //类别字号;默认12
      class_color: "#666666", //类别字体颜色
      class_colorrgb: "RGB(102, 102, 102)",
      show_data_tag: true, //显示数值标签FALSE,TRUE
      tag_font: "Arial", //数值字体;
      tag_fontsize: "14", //数值字体大小;默认12
      tag_style: "noraml",
      tag_color: "#666666", //数值字体颜色
      tag_font: "Arial", //数值字体;
      tag_fontsize: "14", //数值字体大小;默认12
      tag_style: "noraml",
      tag_color: "#666666", //数值字体颜色
      legend_label_font: "Arial", //数值字体;
      legend_label_fontsize: "14", //数值字体大小;默认12
      legend_label_style: "noraml",
      legend_label_color: "#666666", //数值字体颜色
      legend_label_colorrgb: "RGB(102, 102, 102)",
      project_id: "", //项目ID
      tag_colorrgb: "RGB(102, 102, 102)",
      plotColor: ["暂无颜色"], //图表颜色列表
      maintitleFont: [
        { name: "Arial", value: "Arial" },
        { name: "Times New Roman", value: "Times New Roman" },
        { name: "Calibri", value: "Calibri" },
        { name: "verdana", value: "verdana" },
        { name: "宋体", value: "SimSun" },
        { name: "仿宋", value: "FangSong" },
        { name: "楷体", value: "KaiTi" },
        { name: "黑体", value: "SimHei" }
      ], //主标题字体列表
      maintitleFontsize: ["12", "13", "14", "15", "16"], //主标题字体大小;默认14
      legendPosJson: {
        top: {
          align: "center",
          layout: "horizontal",
          verticalAlign: "top"
        },
        bottom: {
          align: "center",
          layout: "horizontal",
          verticalAlign: "bottom"
        },
        right: {
          align: "right",
          layout: "vertical",
          verticalAlign: "middle"
        }
      },
      plotStyle: [
        {
          enabled: false,
          innerSize: 0
        },
        {
          enabled: false,
          innerSize: "35%"
        },
        {
          enabled: true,
          innerSize: 0
        }
      ],
      plotStyleOne: [
        {
          chart: "chart-type-one",
          default: "pie-base",
          active: "pie-based",
          absolute: "absolute-one",
          absoluteOne: "absolute-one-item1",
          absoluteTwo: "absolute-one-item2",
          title: "饼图"
        },
        {
          chart: "chart-type-two",
          default: "pie-annular",
          active: "pie-annulared",
          absolute: "absolute-two",
          absoluteOne: "absolute-two-item1",
          absoluteTwo: "absolute-two-item2",
          title: "圆环图"
        },
        {
          chart: "chart-type-three",
          default: "pie-3dbase",
          active: "pie-3dbased",
          absolute: "absolute-three",
          absoluteOne: "absolute-three-item1",
          absoluteTwo: "absolute-three-item2",
          title: "3D饼图"
        }
      ],
      chartOpen: false
    };
    this.chartInstance = null; //绘图实例
    this.chartPlot = "successed"; //绘图成功
  }

  componentDidMount() {
    // 刷新是调用调用原来的数据
    if (getItem("PiePlot")) {
      this.setState(
        {
          updateState: 2,
          ...getItem("PiePlot").submit,
          ...getItem("PiePlot").other
        },
        () => {
          this.highchartsFn();
          this.colorSelectWrap();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
        this.colorSelectWrap();
      }
    }
  }

  previewData = project_id => {
    handleFetchGet(
      `${cloudApi[location.pathname.split("/")[2]]}/${project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data.result_list[0],
          param_data = res.data.result_list[1].para_list;
        this.setState({
          project_id: project_id
        });
        this.barPlotYun(resource.return_data_path, param_data);
      } else {
        message.warning(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeItem("PiePlot");
    this.chartInstance = null;
  }

  // 绘图方法
  highchartsFn = () => {
    let { plot_color } = this.state;
    Highcharts.error = function () {
      this.chartPlot = "failed";
      Highcharts.charts[0].renderer
        .text("绘图失败，请重新绘图！")
        .attr({
          fill: "#FF5050",
          zIndex: 20
        })
        .css({
          fontSize: 20
        })
        .add()
        .align({
          align: "center",
          verticalAlign: "middle"
        });
    };
    Highcharts.setOptions({
      lang: {
        noData: "暂无数据",
        viewFullscreen: "全屏显示",
        downloadJPEG: "下载 JPEG 图片",
        downloadPDF: "下载 PDF 文件",
        downloadPNG: "下载 PNG 图片",
        downloadSVG: "下载 SVG 文件",
        printChart: "打印图表"
      }
    });
    this.chartPlot = "successed";
    var dafaultMenuItem =
      Highcharts.getOptions().exporting.buttons.contextButton.menuItems;
    this.chartInstance = Highcharts.chart("highcharts-pie", {
      chart: {
        type: "pie",
        options3d: {
          enabled: this.state.enabled3d,
          alpha: 35
        }
      },
      credits: {
        enabled: false
      },

      title: {
        text: this.state.maintitle,
        style: {
          color: this.state.maintitle_color,
          fontSize: this.state.maintitle_fontsize + "px",
          fontFamily: this.state.maintitle_font
        }
      },
      legend: {
        align: this.state.align,
        layout: this.state.layout,
        verticalAlign: this.state.verticalAlign,
        itemStyle: {
          color: this.state.legend_label_color,
          fontFamily: this.state.legend_label_font,
          fontStyle: this.state.legend_label_style,
          fontSize: this.state.legend_label_fontsize + "px"
        }
      },
      colors: discreteColorsCollection[plot_color],
      exporting: {
        filename: "pieplot",
        buttons: {
          contextButton: {
            menuItems: [
              dafaultMenuItem[0],
              dafaultMenuItem[3],
              dafaultMenuItem[4],
              dafaultMenuItem[5],
              dafaultMenuItem[6],
              dafaultMenuItem[1]
            ]
          }
        }
      },
      plotOptions: {
        pie: {
          depth: 25,
          cursor: "pointer",
          allowPointSelect: true,
          innerSize: this.state.innerSize,
          dataLabels: {
            enabled: true,
            format:
              '<span style="' +
              ("fill:" +
                this.state.class_color +
                ";font-size:" +
                this.state.class_fontsize +
                "px;font-family:" +
                this.state.class_font +
                ";font-style:" +
                this.state.class_font_style) +
              '">{point.name}:</span> <span style="' +
              ("fill:" +
                this.state.tag_color +
                ";font-size:" +
                this.state.tag_fontsize +
                "px;font-family:" +
                this.state.tag_font +
                ";font-style:" +
                this.state.tag_style) +
              '">{point.percentage:.1f} %</span>'
          },
          showInLegend: JSON.parse(this.state.show_legend_pos)
        }
      },
      series: [
        {
          data: this.state.series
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

  colorSelectWrap = () => {
    // 主题颜色
    this.colorSelect(".theme-color", ".theme-color-colpick");
    // 显示类别设置
    this.colorSelect(".tag-class-color", ".tag-class-color-colpick");
    // 显示数值标签
    this.colorSelect(".tag-number-color", ".tag-number-color-colpick");
    this.colorSelect(".legend-label-color", ".legend-label-color-colpick");
  };
  //每次选择后颜色固定
  fixColor = val => {
    if (val === ".theme-color") {
      return colorPrefix(this.state.maintitle_color);
    } else if (val === ".tag-class-color") {
      return colorPrefix(this.state.class_color);
    } else if (val === ".tag-number-color") {
      return colorPrefix(this.state.tag_color);
    } else if (val === ".legend-label-color") {
      return colorPrefix(this.state.legend_label_color);
    }
  };

  // 颜色
  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        // 更新颜色
        if (val === ".theme-color") {
          this.setState(
            {
              maintitle_color: "#" + hex,
              maintitle_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.title.update({
                style: {
                  color: this.state.maintitle_color
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".tag-class-color" && this.state.show_class_set) {
          this.setState(
            {
              class_color: "#" + hex,
              class_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                plotOptions: {
                  pie: {
                    dataLabels: {
                      format:
                        '<span style="' +
                        ("fill:" +
                          this.state.class_color +
                          ";font-size:" +
                          this.state.class_fontsize +
                          "px;font-family:" +
                          this.state.class_font +
                          ";font-style:" +
                          this.state.class_font_style) +
                        '">{point.name}:</span> <span style="' +
                        ("fill:" +
                          this.state.tag_color +
                          ";font-size:" +
                          this.state.tag_fontsize +
                          "px;font-family:" +
                          this.state.tag_font +
                          ";font-style:" +
                          this.state.tag_style) +
                        '">{point.percentage:.1f} %</span>'
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".tag-number-color" && this.state.show_data_tag) {
          this.setState(
            {
              tag_color: "#" + hex,
              tag_colorrgb: "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                plotOptions: {
                  pie: {
                    dataLabels: {
                      format:
                        '<span style="' +
                        ("fill:" +
                          this.state.class_color +
                          ";font-size:" +
                          this.state.class_fontsize +
                          "px;font-family:" +
                          this.state.class_font +
                          ";font-style:" +
                          this.state.class_font_style) +
                        '">{point.name}:</span> <span style="' +
                        ("fill:" +
                          this.state.tag_color +
                          ";font-size:" +
                          this.state.tag_fontsize +
                          "px;font-family:" +
                          this.state.tag_font +
                          ";font-style:" +
                          this.state.tag_style) +
                        '">{point.percentage:.1f} %</span>'
                    }
                  }
                }
              });
              this.updateFn();
            }
          );
        } else if (val === ".legend-label-color") {
          this.setState(
            {
              legend_label_color: "#" + hex,
              legend_label_colorrgb:
                "RGB(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")"
            },
            () => {
              this.chartInstance.update({
                legend: {
                  itemStyle: {
                    color: this.state.legend_label_color
                  }
                }
              });
              this.updateFn();
            }
          );
        }
        $(el).colpickHide();
      }
    });
  };

  //通过路径获取数据
  barPlotYun = (path, param_data) => {
    handleFetchPostJson(api.pieplot_yun, { yun_data_path: path }).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        let params = {
          tab: 1,
          submitState: 1,
          series: res.data.plot_data
        };
        param_data.forEach(item => {
          params[item.en_name] =
            item.en_name === "show_class_set" ||
            item.en_name === "show_data_tag"
              ? JSON.parse(item.value)
              : item.value;
        });
        this.setState(
          {
            ...params,
            data: data.data,
            columns: data.columns,
            plot_file_path: res.data.sample_filepath,
            otherSeries: res.data.plot_data
          },
          () => {
            this.highchartsFn();
            this.updateFn();
          }
        );
      }
    });
  };

  //示例文件
  sampleFn = () => {
    handleFetchGet(cloudApi.PiePlot).then(res => {
      if (res.data.code === 2000) {
        var data = columnsData(res.data);
        this.setState(
          {
            submitState: 0,
            data: data.data,
            columns: data.columns,
            series: res.data.plot_data,
            otherSeries: res.data.plot_data,
            plot_file_path: res.data.sample_filepath
          },
          () => {
            this.highchartsFn();
          }
        );
      }
    });
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token") || !this.state.chartOpen) return;
    switch (name) {
      case "graph":
        if (this.state.graphState) {
          this.setState({
            graphState: false
          });
        } else {
          this.setState({
            graphState: true
          });
        }
        break;
      case "theme":
        if (this.state.themeState) {
          this.setState({
            themeState: false
          });
        } else {
          this.setState({
            themeState: true
          });
        }
        break;
      case "tag":
        if (this.state.tagState) {
          this.setState({
            tagState: false
          });
        } else {
          this.setState({
            tagState: true
          });
        }
        break;
      case "legend":
        if (this.state.legendState) {
          this.setState({
            legendState: false
          });
        } else {
          this.setState({
            legendState: true
          });
        }
        break;
    }
  };

  //选择图表颜色
  selectChange = (value, type) => {
    this.setState(
      {
        [type]: value
      },
      () => {
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  // 切换图表样式
  chartTypeFn = index => {
    this.setState(
      {
        plot_style: JSON.stringify(index),
        enabled3d: this.state.plotStyle[index].enabled,
        innerSize: this.state.plotStyle[index].innerSize
      },
      () => {
        this.highchartsFn();
        this.updateFn();
      }
    );
  };

  //显示图注
  showPosition = e => {
    this.setState(
      {
        show_legend_pos: e.target.value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              showInLegend: JSON.parse(this.state.show_legend_pos)
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //主题标题
  themeFn = e => {
    if (e.target.value.length <= 12) {
      this.setState(
        {
          maintitle: e.target.value
        },
        () => {
          this.chartInstance.title.update({
            text: this.state.maintitle,
            style: {
              color: this.state.maintitle_color,
              fontFamily: this.state.maintitle_font,
              fontSize: this.state.maintitle_fontsize + "px"
            }
          });
          this.updateFn();
        }
      );
    }
  };

  //选择主题字体family
  themeFontFn = value => {
    this.setState(
      {
        maintitle_font: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontFamily: this.state.maintitle_font
          }
        });
        this.updateFn();
      }
    );
  };

  //选择主题字体大小
  themeFontsizeFn = value => {
    this.setState(
      {
        maintitle_fontsize: value
      },
      () => {
        this.chartInstance.title.update({
          style: {
            fontSize: this.state.maintitle_fontsize + "px"
          }
        });
        this.updateFn();
      }
    );
  };

  // 显示类别设置
  classCheckFn = e => {
    this.setState(
      {
        show_class_set: e.target.checked
      },
      () => {
        var label = "";
        if (e.target.checked) {
          label =
            '<span style="' +
            ("fill:" +
              this.state.class_color +
              ";font-size:" +
              this.state.class_fontsize +
              "px;font-family:" +
              this.state.class_font +
              ";font-style:" +
              this.state.class_font_style) +
            '">{point.name}:</span>';
        } else {
          label = "";
        }
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  label +
                  ' <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字体
  classFontFn = value => {
    this.setState(
      {
        class_font: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  classFontStyleFn = value => {
    this.setState(
      {
        class_font_style: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //类别字号
  classFontsizeFn = value => {
    this.setState(
      {
        class_fontsize: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  // 显示数值标签
  numberCheckFn = e => {
    this.setState(
      {
        show_data_tag: e.target.checked
      },
      () => {
        var label = "",
          number = "";
        if (e.target.checked) {
          label =
            '<span style="' +
            ("fill:" +
              this.state.class_color +
              ";font-size:" +
              this.state.class_fontsize +
              "px;font-family:" +
              this.state.class_font +
              ";font-style:" +
              this.state.class_font_style) +
            '">{point.name}:</span> ';
          number =
            '<span style="' +
            ("fill:" +
              this.state.tag_color +
              ";font-size:" +
              this.state.tag_fontsize +
              "px;font-family:" +
              this.state.tag_font +
              ";font-style:" +
              this.state.tag_style) +
            '">{point.percentage:.1f} %</span>';
        } else {
          label =
            '<span style="' +
            ("fill:" +
              this.state.class_color +
              ";font-size:" +
              this.state.class_fontsize +
              "px;font-family:" +
              this.state.class_font +
              ";font-style:" +
              this.state.class_font_style) +
            '">{point.name}</span>';
          number = "";
        }
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format: label + number
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //数值字体
  numberFontFn = value => {
    this.setState(
      {
        tag_font: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };
  //数值字体
  numberFontStyleFn = value => {
    this.setState(
      {
        tag_style: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //数值字体大小
  numberFontsizeFn = value => {
    this.setState(
      {
        tag_fontsize: value
      },
      () => {
        this.chartInstance.update({
          plotOptions: {
            pie: {
              dataLabels: {
                format:
                  '<span style="' +
                  ("fill:" +
                    this.state.class_color +
                    ";font-size:" +
                    this.state.class_fontsize +
                    "px;font-family:" +
                    this.state.class_font +
                    ";font-style:" +
                    this.state.class_font_style) +
                  '">{point.name}:</span> <span style="' +
                  ("fill:" +
                    this.state.tag_color +
                    ";font-size:" +
                    this.state.tag_fontsize +
                    "px;font-family:" +
                    this.state.tag_font +
                    ";font-style:" +
                    this.state.tag_style) +
                  '">{point.percentage:.1f} %</span>'
              }
            }
          }
        });
        this.updateFn();
      }
    );
  };

  //图注位置
  legendPos = e => {
    this.setState(
      {
        legend_pos: e.target.value,
        align: this.state.legendPosJson[e.target.value].align,
        layout: this.state.legendPosJson[e.target.value].layout,
        verticalAlign: this.state.legendPosJson[e.target.value].verticalAlign
      },
      () => {
        this.chartInstance.update({
          legend: {
            align: this.state.align,
            layout: this.state.layout,
            verticalAlign: this.state.verticalAlign,
            itemStyle: {
              color: this.state.legend_label_color,
              fontFamily: this.state.legend_label_font,
              fontStyle: this.state.legend_label_style,
              fontSize: this.state.legend_label_fontsize + "px"
            }
          }
        });
        this.updateFn();
      }
    );
  };

  legendFont = (value, name) => {
    this.setState(
      {
        [name]: value
      },
      () => {
        this.chartInstance.update({
          legend: {
            align: this.state.align,
            layout: this.state.layout,
            verticalAlign: this.state.verticalAlign,
            itemStyle: {
              color: this.state.legend_label_color,
              fontFamily: this.state.legend_label_font,
              fontStyle: this.state.legend_label_style,
              fontSize: this.state.legend_label_fontsize + "px"
            }
          }
        });
        this.updateFn();
      }
    );
  };

  // 花瓣图参数
  paramsFn = () => {
    var params = {
      plot_filepath: this.state.plot_file_path,
      project_state: this.chartPlot,
      plot_color: this.state.plot_color,
      plot_style: this.state.plot_style,
      maintitle: this.state.maintitle,
      legend_pos: this.state.legend_pos,
      maintitle_font: this.state.maintitle_font,
      maintitle_fontsize: this.state.maintitle_fontsize,
      maintitle_color: this.state.maintitle_color,
      show_legend_pos: this.state.show_legend_pos,
      show_class_set: JSON.stringify(this.state.show_class_set),
      class_font: this.state.show_class_set ? this.state.class_font : "",
      class_font_style: this.state.show_class_set
        ? this.state.class_font_style
        : "",
      class_fontsize: this.state.show_class_set
        ? this.state.class_fontsize
        : "14",
      class_color: this.state.show_class_set
        ? this.state.class_color
        : "#666666",
      show_data_tag: JSON.stringify(this.state.show_data_tag),
      tag_font: this.state.show_data_tag ? this.state.tag_font : "",
      tag_style: this.state.show_data_tag ? this.state.tag_style : "",
      tag_fontsize: this.state.show_data_tag ? this.state.tag_fontsize : "14",
      tag_color: this.state.show_data_tag ? this.state.tag_color : "#666666"
    };
    return params;
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        data: this.state.data,
        align: this.state.align,
        series: this.state.series,
        columns: this.state.columns,
        enabled3d: this.state.enabled3d,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        legendState: this.state.legendState,
        innerSize: this.state.innerSize,
        project_id: this.state.project_id,
        otherSeries: this.state.otherSeries,
        submitState: this.state.submitState,
        verticalAlign: this.state.verticalAlign,
        maintitle_colorrgb: this.state.maintitle_colorrgb,
        chartOpen: this.state.chartOpen,
        class_colorrgb: this.state.show_class_set
          ? this.state.class_colorrgb
          : "RGB(102, 102, 102)",
        tag_colorrgb: this.state.show_data_tag
          ? this.state.tag_colorrgb
          : "RGB(102, 102, 102)"
      }
    };
    setItem("PiePlot", plotparams);
  };

  //提交绘图
  submitImg = () => {
    this.setState(
      {
        series: this.state.otherSeries,
        submitState: 2,
        chartOpen: true
      },
      () => {
        this.highchartsFn();
        this.updateFn("submit");
      }
    );
  };

  //更新绘图
  updateFn = debounceOther(type => {
    var params;
    if (type[0] == "submit") {
      params = this.paramsFn();
    } else {
      params = Object.assign(this.paramsFn(), {
        project_id: this.state.project_id
      });
    }
    handleFetchPostJson(cloudApi.PiePlot, params).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          project_id: res.data.project_id,
          tab: 1,
          submitState: 1
        });
        this.saveArg();
      } else {
        message.error(res.data.message);
      }
    });
  });

  callBackFile = (obj, type, originData) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      let plot_data = [];
      originData.show_data.forEach((item, index) => {
        if (index > 0) {
          let obj = {};
          obj.name = item[0];
          obj.y = Number(item[1]);
          plot_data.push(obj);
        }
      });

      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,

        series: plot_data,
        otherSeries: plot_data
      });
    }
  };

  render() {
    let { plot_color } = this.state;
    return (
      <div className="plot pie-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <CloudTitleComponent helpBool={true} />
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                <div id="highcharts-pie" className="plot-area"></div>
              </div>
            </div>
          </div>
          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={this.state.tab}
              plot_file_path={this.state.plot_file_path}
              callBackFile={this.callBackFile}
              columns={this.state.columns}
              data={this.state.data}
              submitState={this.state.submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />

                <ItemListContainer tips={this.state.graphState}>
                  {/* 图表颜色 */}
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={false}
                    selectValue={plot_color}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "plot_color")
                    }
                    selectStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    chartColorsBox={{
                      paddingLeft: 0,
                      marginTop: 25,
                      marginBottom: 15
                    }}
                  />
                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top">
                        {this.state.plotStyleOne.map((val, index) => (
                          <div
                            onClick={() => this.chartTypeFn(index)}
                            className={`tooltip-wrap ${val.chart} ${
                              this.state.plot_style == index
                                ? " chart-active"
                                : ""
                            }`}
                            key={val.title}
                          >
                            <div
                              className={`${val.default} ${
                                this.state.plot_style == index ? val.active : ""
                              }`}
                            >
                              <div className={`tooltip ${val.absolute}`}>
                                <div
                                  className={`tooltip-item1 ${val.absoluteOne}`}
                                >
                                  {val.title}
                                </div>
                                <Icon
                                  type="caret-up"
                                  className={`tooltip-item2 ${val.absoluteTwo}`}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  {/* 标题 */}
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={this.state.maintitle}
                      onChange={this.themeFn}
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.maintitle_font}
                      onChange={this.themeFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.maintitle_fontsize}
                      onChange={this.themeFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.maintitle_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.maintitle_colorrgb}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 标签设置 */}
                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />

                <ItemListContainer tips={this.state.tagState}>
                  {/* 显示类别设置 */}
                  <div className="third-title">
                    <label>
                      <span>显示类别设置</span>
                      <Checkbox
                        onChange={this.classCheckFn}
                        checked={this.state.show_class_set}
                      ></Checkbox>
                    </label>
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.class_font}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="family">
                    {/* 字体 */}
                    <div className="family-item1">字形</div>
                    <Select
                      value={this.state.class_font_style}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontStyleFn}
                      className="family-item2"
                    >
                      {fontStyleArr.map(value => (
                        <Option key={value}>{value}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    {/* 字号 */}
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.class_fontsize}
                      disabled={this.state.show_class_set ? false : true}
                      onChange={this.classFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.class_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.class_colorrgb}
                        </div>
                        <div
                          className={`tag-class-color color-template-icon${
                            this.state.show_class_set ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_class_set ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move tag-class-color-colpick"></div>
                  </div>
                  {/* 显示数值标签 */}
                  <div className="third-title">
                    <label>
                      <span>显示数值标签</span>
                      <Checkbox
                        onChange={this.numberCheckFn}
                        checked={this.state.show_data_tag}
                      ></Checkbox>
                    </label>
                  </div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.tag_font}
                      disabled={this.state.show_data_tag ? false : true}
                      onChange={this.numberFontFn}
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="family">
                    <div className="family-item1">字形</div>
                    <Select
                      value={this.state.tag_style}
                      disabled={this.state.show_data_tag ? false : true}
                      onChange={this.numberFontStyleFn}
                      className="family-item2"
                    >
                      {fontStyleArr.map(value => (
                        <Option key={value}>{value}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.tag_fontsize}
                      disabled={this.state.show_data_tag ? false : true}
                      onChange={this.numberFontsizeFn}
                      className="size-item2"
                    >
                      {fontSizeArr.map(val => (
                        <Option key={val}>{val}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.tag_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.tag_colorrgb}
                        </div>
                        <div
                          className={`tag-number-color color-template-icon${
                            this.state.show_data_tag ? " show" : " hide"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                        <div
                          className={`color-template-icon${
                            this.state.show_data_tag ? " hide" : " not-allowed"
                          }`}
                        >
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize tag-number-color-colpick"></div>
                  </div>
                </ItemListContainer>
                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  {/* 显示图注 */}
                  <div className="legend showlegend legend-show">
                    <div className="legend-item1">显示图注</div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.showPosition}
                        value={this.state.show_legend_pos}
                      >
                        <Radio value={"true"}>
                          <span className="span-right">是</span>
                        </Radio>
                        <Radio value={"false"}>
                          <span className="span-right">否</span>
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  {/* 图注位置 */}
                  <div className="legend legend-positon">
                    <div className="legend-item1">图注位置</div>
                    <div className="legend-item2">
                      <Radio.Group
                        onChange={this.legendPos}
                        value={this.state.legend_pos}
                      >
                        <Radio value={"top"}>
                          <span className="span-right">上</span>
                        </Radio>
                        <Radio value={"bottom"}>
                          <span className="span-right">下</span>
                        </Radio>
                        <Radio value={"right"} checked={true}>
                          右
                        </Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  {/* 显示数值标签 */}
                  <div className="third-title">标签样式</div>
                  {/* 字体 */}
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={this.state.legend_label_font}
                      onChange={value =>
                        this.legendFont(value, "legend_label_font")
                      }
                      className="family-item2"
                    >
                      {this.state.maintitleFont.map(val => (
                        <Option key={val.value}>{val.name}</Option>
                      ))}
                    </Select>
                  </div>
                  <div className="family">
                    <div className="family-item1">字形</div>
                    <Select
                      value={this.state.legend_label_style}
                      onChange={value =>
                        this.legendFont(value, "legend_label_style")
                      }
                      className="family-item2"
                    >
                      {fontStyleArr.map(value => (
                        <Option key={value}>{value}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 字号 */}
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={this.state.legend_label_fontsize}
                      onChange={value =>
                        this.legendFont(value, "legend_label_fontsize")
                      }
                      className="size-item2"
                    >
                      {fontSizeArr.map(value => (
                        <Option key={value}>{value}</Option>
                      ))}
                    </Select>
                  </div>
                  {/* 颜色 */}
                  <div className="color-template-box">
                    <div className="color-template">
                      {/* 颜色 */}
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: this.state.legend_label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {this.state.legend_label_colorrgb}
                        </div>
                        <div className="legend-label-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move legend-label-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
