import $ from "jquery";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import Highcharts from "highcharts";
import Exporting from "highcharts/modules/exporting";
import Highcharts3D from "highcharts/highcharts-3d";
import store from "../../../redux/config/Store";
import { SNP_data } from "../../../utils/collapseData";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import SampleListSelect from "../../common/SampleListSelect";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import { handleFetchPostJson } from "../../../request/request";
import api from "../../../fetch/transcriptome";
import {
  ColpickComponent,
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
const long_chapter = "8_variantions/8.1_SNP";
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
const iconSelectedArrMul = [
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

// 转换数据
const transformData = obj => {
  if (!obj) return;
  let plotData = [];
  let sampleObj = {};
  for (let key in obj) {
    plotData.push([key, obj[key].num]);
    sampleObj[key] = obj[key].percent;
  }
  return { plotData, sampleObj };
};
const plotDataObj = {
  S1: {
    downstream: {
      num: 15,
      percent: "10%"
    },
    exonic: {
      num: 4428,
      percent: "10%"
    },
    intergenic: {
      num: 1558,
      percent: "10%"
    },
    splicing: {
      num: 2055,
      percent: "20%"
    }
  },
  S2: {
    downstream: {
      num: 200,
      percent: "10%"
    },
    exonic: {
      num: 4428,
      percent: "10%"
    },
    intergenic: {
      num: 1558,
      percent: "10%"
    },
    splicing: {
      num: 2055,
      percent: "20%"
    }
  },
  S3: {
    downstream: {
      num: 150,
      percent: "10%"
    },
    exonic: {
      num: 4428,
      percent: "10%"
    },
    intergenic: {
      num: 1558,
      percent: "10%"
    },
    splicing: {
      num: 2055,
      percent: "20%"
    }
  }
};

const chartSet = {
  color_name: "first_color",
  chartBg: "#1890ff",
  // option3dMul: false,
  option3d: false,
  // invertedMul: false,
  inverted: false,
  // legendEnable: true,
  // labelMul: true,
  label: true,
  index: 0,
  bar_paddingMul: 0.1,
  bar_padding: 0.1,
  // selectedMul: [true, false],
  selected: [true, false, false, false],
  checkedArrMul: [
    {
      txt: "添加网络线",
      checked: true
    },
    {
      txt: "显示数值",
      checked: true
    }
  ],
  checkedArr: [
    {
      txt: "添加网络线",
      checked: true
    },
    {
      txt: "显示数值",
      checked: true
    },
    {
      txt: "显示百分比",
      checked: false
    }
  ]
};
const themeSet = {
  main_mul_title: "",
  main_mul_title_font: "Arial",
  main_mul_title_size: "14",
  main_mul_title_color: "#333333",
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "14",
  main_title_color: "#333333"
};

const xAxisSet = {
  x_title: "Mutation Type",
  x_title_font: "Arial",
  x_title_size: "14",
  x_text_size: "14",
  x_text_font: "Arial",
  x_text_rotate: "30",
  x_title_color: "#666666",
  x_text_color: "#666666",
  x_mul_title: "Sample",
  x_mul_title_font: "Arial",
  x_mul_title_size: "14",
  x_mul_text_size: "14",
  x_mul_text_font: "Arial",
  x_mul_text_rotate: "0",
  x_mul_title_color: "#666666",
  x_mul_text_color: "#666666"
};

const yAxisSet = {
  y_title: "Variants Counts",
  y_title_font: "Arial",
  y_title_size: "14",
  y_text_size: "14",
  y_text_font: "Arial",
  y_title_color: "#666666",
  y_text_color: "#666666",
  y_mul_title: "Number",
  y_mul_title_font: "Arial",
  y_mul_title_size: "14",
  y_mul_text_size: "14",
  y_mul_text_font: "Arial",
  y_mul_title_color: "#666666",
  y_mul_text_color: "#666666"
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
class Transcript extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        ...JSON.parse(JSON.stringify(chartSet)),
        iconSelectedArrMul: JSON.parse(JSON.stringify(iconSelectedArrMul))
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

      categories: ["S1", "S2", "S3", "S4", "S5"],
      plotDataMul: [
        {
          name: "Hete",
          data: [321, 348, 321, 348, 335]
        },
        {
          name: "Homo",
          data: [321, 348, 321, 348, 335]
        }
      ],
      // sampleList: ["S1", "S2", "S3"],
      // selectValue: "S1",
      sampleList: [],
      selectValue: "",
      plotDataObj,
      plotData: [],
      sampleObj: {},
      // ...transformData(plotDataObj["S1"]),

      activeTab: "firstTab",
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
      renameVisible: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    // this.highchartsMulFn();
    // this.highchartsFn();
    this.snpFn();
  }

  componentWillUnmount() {
    removeColPickMethod();
  }

  // 获取数据
  snpFn = () => {
    handleFetchPostJson(api.snp, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let sampleList = [];
          sampleList = Object.keys(data.res.json_file.distr_plot);
          let table = dataReorganization(data.res.snp_table.show_data || []);
          let downloadOptions = [
            {
              down_txt: "下载全部数据（.xls）",
              down_format: "snp.xls",
              down_url: data.res.snp_table.down_link
            }
          ];
          this.setState(
            {
              ...transformData(data.res.json_file.distr_plot[sampleList[0]]),
              sampleList,
              selectValue: sampleList[0],
              plotDataObj: data.res.json_file.distr_plot,
              plotDataMul: data.res.json_file.type_plot,
              categories: data.res.json_file.categories,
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
              if (
                this.state.activeTab === "secondTab" &&
                !$("#highcharts-bar svg").length
              ) {
                this.highchartsFn();
              }
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };
  // 绘图方法
  highchartsMulFn = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      categories,
      plotDataMul,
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
    this.chartInstanceMul = Highcharts.chart("highcharts-mulBar", {
      chart: {
        type: "column",
        // inverted: chartSet.invertedMul,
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
        text: themeSet.main_mul_title,
        style: {
          color: themeSet.main_mul_title_color,
          fontSize: themeSet.main_mul_title_size + "px",
          fontFamily: themeSet.main_mul_title_font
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
          text: xAxisSet.x_mul_title,
          style: {
            color: xAxisSet.x_mul_title_color,
            fontSize: xAxisSet.x_mul_title_size + "px",
            fontFamily: xAxisSet.x_mul_title_font
          }
        },
        labels: {
          rotation: Number(xAxisSet.x_mul_text_rotate),
          style: {
            color: xAxisSet.x_mul_text_color,
            fontSize: xAxisSet.x_mul_text_size + "px",
            fontFamily: xAxisSet.x_mul_title_font
          }
        },
        lineWidth: 1,
        gridLineWidth: chartSet.checkedArrMul[0].checked,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        title: {
          text: yAxisSet.y_mul_title,
          style: {
            color: yAxisSet.y_mul_title_color,
            fontSize: yAxisSet.y_mul_title_size + "px",
            fontFamily: yAxisSet.y_mul_text_font
          }
        },
        labels: {
          style: {
            color: yAxisSet.y_mul_text_color,
            fontSize: yAxisSet.y_mul_text_size + "px",
            fontFamily: yAxisSet.y_mul_text_font
          },
          formatter: function () {
            return this.value;
          }
        },
        lineWidth: 1,
        gridLineWidth: chartSet.checkedArrMul[0].checked,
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
          turboThreshold: 20000,
          stacking: plotStyle[chartSet.index].stacking
        },
        series: {
          pointPadding: chartSet.bar_paddingMul,
          groupPadding: 0,
          dataLabels: {
            style: {
              fontSize: labelSet.label_font_size + "px",
              fontWeight: labelSet.label_font,
              color: labelSet.label_font_color
            },
            format: "{y}",
            enabled: chartSet.checkedArrMul[1].checked,
            rotation: Number(labelSet.label_rotate)
          }
        }
      },
      series: plotDataMul,
      noData: {
        style: {
          fontWeight: "bold",
          fontSize: "15px",
          color: "#303030"
        }
      }
    });
  };
  // 绘图方法
  highchartsFn = () => {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      labelSet,
      plotData,
      sampleObj
    } = this.state;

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
        inverted: chartSet.inverted,
        options3d: {
          enabled: chartSet.option3d,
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
        column: {
          depth: 25
        },
        series: {
          color: chartSet.chartBg,
          pointPadding: chartSet.bar_padding,
          groupPadding: 0,
          dataLabels: {
            enabled: true,
            x: chartSet.selected[3] ? 10 : 0,
            style: {
              fontSize: labelSet.label_font_size + "px",
              fontWeight: labelSet.label_font,
              color: labelSet.label_font_color,
              textOutline: "none"
            },
            rotation: Number(labelSet.label_rotate),
            formatter: function () {
              return `<span> 
           ${chartSet.checkedArr[1].checked ? this.y : ""}
            <br/>
            ${chartSet.checkedArr[2].checked ? sampleObj[this.key] : ""}
            </span>`;
            }
          }
        }
      },
      series: [
        {
          data: plotData,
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
          "#color-button-themeSet-mul",
          "themeSet",
          "main_mul_title_color"
        );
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
          "#color-button-xAxisSet-title-mul",
          "xAxisSet",
          "x_mul_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxisSet-text-mul",
          "xAxisSet",
          "x_mul_text_color"
        );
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
          "#color-button-yAxisSet-title-mul",
          "yAxisSet",
          "y_mul_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxisSet-text-mul",
          "yAxisSet",
          "y_mul_text_color"
        );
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
    let {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      labelSet,
      plotDataMul,
      plotData,
      activeTab
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: this.state[obj_name][name],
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
            name === "x_title_color" || name === "x_mul_title_color"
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
            name === "y_title_color" || name === "y_mul_title_color"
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
        if (this.state.activeTab === "firstTab" && plotDataMul.length) {
          this.chartInstanceMul.update(params);
        } else if (this.state.activeTab === "secondTab" && plotData.length) {
          this.chartInstance.update(params);
        }
      }
    });
  };

  // 图表类型
  selectClickMul = (index, item) => {
    let { chartSet, plotDataMul } = this.state;
    chartSet.iconSelectedArrMul.forEach((item, i) => {
      chartSet.iconSelectedArrMul[i].selected = false;
    });
    chartSet.iconSelectedArrMul[index].selected = true;
    chartSet.index = index;
    this.setState(
      {
        chartSet
      },
      () => {
        if (plotDataMul.length) {
          this.highchartsMulFn();
        }
      }
    );
  };
  // 图表类型
  selectClick = index => {
    let { chartSet, plotData } = this.state;
    for (let i = 0; i < chartSet.selected.length; i++) {
      chartSet.selected[i] = false;
    }
    chartSet.selected[index] = true;
    if (index === 1) {
      chartSet.inverted = true;
      chartSet.option3d = false;
    } else if (index === 2) {
      chartSet.inverted = false;
      chartSet.option3d = true;
    } else if (index === 3) {
      chartSet.inverted = true;
      chartSet.option3d = true;
    } else {
      chartSet.inverted = false;
      chartSet.option3d = false;
    }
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
    const {
      chartSet,
      plotDataMul,
      plotData,
      sampleObj,
      activeTab
    } = this.state;
    if (activeTab === "firstTab") {
      chartSet.checkedArrMul[index].checked = value;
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
    } else {
      chartSet.checkedArr[index].checked = value;
      params = index
        ? {
            plotOptions: {
              series: {
                dataLabels: {
                  formatter: function () {
                    return `<tspan>
                  ${chartSet.checkedArr[1].checked ? this.y : ""}
                  <br/>
                  ${chartSet.checkedArr[2].checked ? sampleObj[this.key] : ""}
                </tspan>`;
                  }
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
    }
    this.setState({
      chartSet
    });
    if (activeTab === "firstTab" && plotDataMul.length) {
      this.chartInstanceMul.update(params);
    } else if (activeTab === "secondTab" && plotData) {
      this.chartInstance.update(params);
    }
  };

  selectChartChange = (value, obj_name, name) => {
    let params = {};
    const {
      chartSet,
      xAxisSet,
      labelSet,
      activeTab,
      plotDataMul,
      plotData
    } = this.state;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        this.setState({
          chartSet: chartSet
        });
        this.resizeChange("color_name");
      } else if (name === "bar_paddingMul") {
        params = {
          plotOptions: {
            series: {
              pointPadding: value
            }
          }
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
    } else if (obj_name === "labelSet") {
      labelSet[name] = value;
    }

    if (activeTab === "firstTab" && plotDataMul.length) {
      if (name === "label_rotate") {
        this.highchartsMulFn();
      } else {
        this.chartInstanceMul.update(params);
      }
    } else if (activeTab === "secondTab" && plotData.length) {
      if (name === "label_rotate") {
        this.highchartsFn();
      } else {
        this.chartInstance.update(params);
      }
    }
  };
  inputChartChange = (value, obj_name, name) => {
    let params = {};
    const {
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      plotDataMul,
      plotData,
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
    if (activeTab === "firstTab" && plotDataMul.length) {
      this.chartInstanceMul.update(params);
    } else if (activeTab === "secondTab" && plotData.length) {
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
      plotDataMul,
      plotData,
      activeTab
    } = this.state;
    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet[
            activeTab === "firstTab" ? "main_mul_title_font" : "main_title_font"
          ] = value)
        : (themeSet[
            activeTab === "firstTab" ? "main_mul_title_size" : "main_title_size"
          ] = value);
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
          ? (xAxisSet[
              activeTab === "firstTab" ? "x_mul_title_font" : "x_title_font"
            ] = value)
          : (xAxisSet[
              activeTab === "firstTab" ? "x_mul_title_size" : "x_title_size"
            ] = value)
        : style === "tag"
        ? type === "font"
          ? (xAxisSet[
              activeTab === "firstTab" ? "x_mul_text_font" : "x_text_font"
            ] = value)
          : (xAxisSet[
              activeTab === "firstTab" ? "x_mul_text_size" : "x_text_size"
            ] = value)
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
          ? (yAxisSet[
              activeTab === "firstTab" ? "y_mul_title_font" : "y_title_font"
            ] = value)
          : (yAxisSet[
              activeTab === "firstTab" ? "y_mul_title_size" : "y_title_size"
            ] = value)
        : style === "tag"
        ? type === "font"
          ? (yAxisSet[
              activeTab === "firstTab" ? "y_mul_text_font" : "y_text_font"
            ] = value)
          : (yAxisSet[
              activeTab === "firstTab" ? "y_mul_text_size" : "y_text_size"
            ] = value)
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
    if (activeTab === "firstTab" && plotDataMul.length) {
      this.chartInstanceMul.update(params);
    } else if (activeTab === "secondTab" && plotData.length) {
      this.chartInstance.update(params);
    }
  };

  radioChange = params => {
    let updateObj = {};
    const { chartSet, legendSet, plotDataMul } = this.state;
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
    if (plotDataMul.length) {
      this.chartInstanceMul.update(updateObj);
    }
  };

  // 选择样品
  selectListChange = value => {
    const { plotDataObj, chartSet } = this.state;
    const obj = transformData(plotDataObj[value]);

    this.setState({
      selectValue: value,
      ...obj
    });
    this.chartInstance.update({
      series: [
        {
          data: obj.plotData
        }
      ],
      plotOptions: {
        series: {
          dataLabels: {
            formatter: function () {
              return `<span> 
             ${chartSet.checkedArr[1].checked ? this.y : ""}
              <br/>
              ${chartSet.checkedArr[2].checked ? obj.sampleObj[this.key] : ""}
              </span>`;
            }
          }
        }
      }
    });
  };
  // 绘图导出或打印文件
  exportFile = type => {
    let svg;
    const { plotDataMul, plotData, activeTab } = this.state;

    if (activeTab === "firstTab") {
      if (!plotDataMul.length) {
        message.error("暂无数据！");
        return;
      }
      if (type === "print") {
        this.chartInstanceMul.print();
      }
      svg = document.querySelector("#highcharts-mulBar .highcharts-root");
    } else if (activeTab === "secondTab") {
      if (!plotData.length) {
        message.error("暂无数据！");
        return;
      }
      if (type === "print") {
        this.chartInstance.print();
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
      "SNP信息表",
      type,
      width,
      height,
      handleFetchPostJson,
      message
    );
  };

  resizeChange = name => {
    const {
      activeTab,
      plotDataMul,
      plotData,
      chartSet,
      category_color,
      old_obj
    } = this.state;
    const resize_node = document.getElementById("left-process-content");
    let category_arr = [];
    plotDataMul.forEach(item => {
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
            if (plotDataMul.length) {
              this.highchartsMulFn();
            }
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
    const { activeTab } = this.state;
    let svg, image_name;
    if (activeTab === "firstTab") {
      svg = document.querySelector("#highcharts-mulBar .highcharts-root");
      image_name = "default";
    } else if (activeTab === "secondTab") {
      svg = document.querySelector("#highcharts-bar .highcharts-root");
      image_name = this.state.selectValue;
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
        record_id: image_name,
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

  // 显示隐藏重命名弹框
  showRename = obj => {
    let { categories } = this.state;
    if (obj.renameArr && obj.renameArr.length) {
      this.chartInstanceMul.update({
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
      sampleList,
      selectValue,
      isFold,
      activeTab,
      plotData,
      downloadOptions,
      categories,
      renameVisible,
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
        <TranscriptomeHeaderComponent firstTitle="变异检测" secondTitle="SNP" />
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
              onChange={key => {
                this.setState(
                  {
                    activeTab: key
                  },
                  () => {
                    if (
                      plotData.length &&
                      key === "secondTab" &&
                      !$("#highcharts-bar svg").length
                    ) {
                      this.highchartsFn();
                    }
                  }
                );
              }}
            >
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    SNP类型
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
                    // height: "calc(100% - 35px)",
                    overflow: "auto"
                  }}
                >
                  {/* <div style={{ marginBottom: 20 }}> */}
                  <AnalysisRecordComponent
                    {...{
                      // long_chapter: long_chapter,
                      // chapter: chapter,
                      // newPlan: newPlan,
                      // rename: true,
                      // recordValue: recordValue,
                      // project_id: this.project_id,
                      // recordSelect: this.recordSelect,
                      rename: true,
                      recordBool: true,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      renameArr: categories,
                      renameVisible,
                      showHideRename: this.showRename
                    }}
                  />
                  {/* </div> */}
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
                  <div
                    id="highcharts-mulBar"
                    style={{
                      position: "absolute",
                      width: "100%",
                      // height: "100%"
                      height: "calc(100% - 35px)"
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
                    SNP分布
                  </span>
                }
                key="secondTab"
                forceRender={true}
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
                  <div style={{ marginBottom: 20 }}>
                    <SampleListSelect
                      {...{
                        selectValue,
                        selectList: sampleList,
                        selectListChange: this.selectListChange,
                        exportFile: this.exportFile,
                        exportArr
                      }}
                    />
                  </div>
                  <div
                    id="highcharts-bar"
                    style={{
                      position: "absolute",
                      width: "100%",
                      height: "calc(100% - 52px)"
                      // paddingBottom: 20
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
                    title="SNP信息表(部分)"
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
                  <CollapseComponent collapseData={SNP_data} isTrans={true} />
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
                          <div
                            className={`${
                              activeTab === "firstTab" ? "" : " hide"
                            }`}
                          >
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
                                  selected={chartSet.selectedMul}
                                  iconSelectedArr={iconSelectedArrMul}
                                />
                              </div>
                            </div> */}
                            <ChartSwitch
                              labelName="图表类型"
                              chartArr={chartSet.iconSelectedArrMul}
                              chartChange={this.selectClickMul}
                              chartContainer={{ marginTop: 15 }}
                            />
                            <MultiCheckboxComponent
                              labelName="图表样式"
                              checkedArr={chartSet.checkedArrMul}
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
                                value={chartSet.bar_paddingMul}
                                labelName="条形间距"
                                selectChartChange={value =>
                                  this.selectChartChange(
                                    value,
                                    "chartSet",
                                    "bar_paddingMul"
                                  )
                                }
                              />
                            </div>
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
                            inputValue={themeSet.main_mul_title}
                            bg_color={themeSet.main_mul_title_color}
                            color_button={"color-button-themeSet-mul"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "themeSet",
                                "main_mul_title"
                              )
                            }
                            fontsizeValue={themeSet.main_mul_title_size}
                            fontValue={themeSet.main_mul_title_font}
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
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div
                          className={`${
                            activeTab === "firstTab" ? "" : " hide"
                          }`}
                        >
                          <TitleModalComponent
                            modalTitle="标题样式"
                            isValue={true}
                            inputValue={xAxisSet.x_mul_title}
                            bg_color={xAxisSet.x_mul_title_color}
                            color_button={"color-button-xAxisSet-title-mul"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSet",
                                "x_mul_title"
                              )
                            }
                            fontsizeValue={xAxisSet.x_mul_title_size}
                            fontValue={xAxisSet.x_mul_title_font}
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
                            bg_color={xAxisSet.x_mul_text_color}
                            color_button={"color-button-xAxisSet-text-mul"}
                            type="tag"
                            isRotate={true}
                            rotateValue={xAxisSet.x_mul_text_rotate}
                            fontsizeValue={xAxisSet.x_mul_text_size}
                            fontValue={xAxisSet.x_mul_text_font}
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
                                "x_mul_text_rotate"
                              )
                            }
                          />
                        </div>
                        <div
                          className={`${
                            activeTab === "secondTab" ? "" : " hide"
                          }`}
                        >
                          <TitleModalComponent
                            modalTitle="标题样式"
                            isValue={true}
                            inputValue={xAxisSet.x_title}
                            bg_color={xAxisSet.x_title_color}
                            color_button={"color-button-xAxisSet-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "xAxisSet",
                                "x_title"
                              )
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
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div
                          className={`${
                            activeTab === "firstTab" ? "" : " hide"
                          }`}
                        >
                          <TitleModalComponent
                            modalTitle="标题样式"
                            isValue={true}
                            inputValue={yAxisSet.y_mul_title}
                            bg_color={yAxisSet.y_mul_title_color}
                            color_button={"color-button-yAxisSet-title-mul"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSet",
                                "y_mul_title"
                              )
                            }
                            fontsizeValue={yAxisSet.y_mul_title_size}
                            fontValue={yAxisSet.y_mul_title_font}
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
                            bg_color={yAxisSet.y_mul_text_color}
                            color_button={"color-button-yAxisSet-text-mul"}
                            type="tag"
                            rotateValue={yAxisSet.y_mul_text_rotate}
                            fontsizeValue={yAxisSet.y_mul_text_size}
                            fontValue={yAxisSet.y_mul_text_font}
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
                        <div
                          className={`${
                            activeTab === "secondTab" ? "" : " hide"
                          }`}
                        >
                          <TitleModalComponent
                            modalTitle="标题样式"
                            isValue={true}
                            inputValue={yAxisSet.y_title}
                            bg_color={yAxisSet.y_title_color}
                            color_button={"color-button-yAxisSet-title"}
                            inputChartChange={value =>
                              this.inputChartChange(
                                value,
                                "yAxisSet",
                                "y_title"
                              )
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
export default Transcript;
