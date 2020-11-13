import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Radio,
  Tabs
} from "antd";
import Highcharts from "highcharts";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import Uploadfile from "../common/plotCommon/Uploadfile";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  heatMapcoloArr,
  coloArr,
  valueArr,
  heatMapColor
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import api from "../../fetch/fetch";
import "../../style/InteStripBarplot";
import "../../style/flowerplot";

import KeggEnrichmentData from "./keggEnrichmentData.json";

let plot_data = KeggEnrichmentData.json_data;

const { Option } = Select;
const { TabPane } = Tabs;
const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
const maintitleFontsize = [
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];

class KeggEnrichmentPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      imageType: true, //factor=>false   bar=>true
      downloadUrl2: "",
      project_id: "",
      plotTitle: "KEGG富集分析示例",
      tab: -1,
      plot_file_path: "",
      plot_file_path2: "", // 分组文件显示的string
      select: false,
      select2: false,
      error: "",
      error2: "",
      cloudFile: false,
      cloudFile2: false,
      fileState: 0,
      fileState2: 0,
      submitState: 0,
      uploadState: false,
      uploadState2: false,
      columns: [],
      columns2: [],
      dataSource: [],
      dataSource2: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      isFontweight2: false,
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      parameterState: false,

      chartParam: {
        color_name: "first_color",
        color_name2: "first_color",
        add_grid: false,
        number: false,
        type: "v",
        isPvalue: "Pvalue",
        chart_type: true
      },
      parameterParam: {
        cor_method: "pearson",
        clustering_method: "complete",
        clustering_distance: "euclidean",
        scale: "none"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000",
        main_title2: "",
        main_title_font2: "Arial",
        main_title_size2: "12",
        main_title_color2: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        x_text_rotate: "-60",
        x_title2: "",
        x_title_font2: "Arial",
        x_title_size2: "12",
        x_title_color2: "#000000",
        x_text_font2: "Arial",
        x_text_size2: "12",
        x_text_color2: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000",
        y_title2: "",
        y_title_font2: "Arial",
        y_title_size2: "12",
        y_title_color2: "#000000",
        y_text_font2: "Arial",
        y_text_size2: "12",
        y_text_color2: "#000000"
      },
      legendParam: {
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: "12",
        legend_text_color2: "#000000"
      },

      container_width: 0,
      width: 0,
      widthSecond: 0,
      middleRect: 180,
      height: 0,
      margin: {
        top: 40,
        left: 80,
        bottom: 50,
        right: 100
      },
      newArr: [],
      Pathway: [],
      chart_data: [],
      second_x_max: 0,
      second_x_min: 0,
      second_y_max_length: 0,
      adjustPvalue: [],
      number: [],
      rich: [],
      Pvalue: [],
      iconSelectedArr: [
        {
          icon: "icon-g_histogram",
          iconActive: "icon-histogram",
          name: "垂直柱状图"
        },
        {
          icon: "icon-g_cluster",
          iconActive: "icon-cluster",
          name: "水平柱状图"
        }
      ],
      selected: [true, false],
      selectedValue: ["v", "h"]
    };
    this.chartOpen = true; //原来是false
    this.uploadTimeout = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("KeggEnrichmentPlot")) {
      // var plot = JSON.parse(storageFn("KeggEnrichmentPlot"));
      // this.chartOpen = plot.noState.chartOpen;
      // this.setState(
      //   {
      //     ...plot.submit,
      //     ...plot.other
      //   },
      //   () => {
      //     this.resizeChange();
      //   }
      // );
    } else {
      if (this.props.location.state) {
        //此处为项目中心的详情跳转过来的 需要进行一些调整
        this.chartOpen = true;
        //   let {
        //     chartParam,
        //     themeParam,
        //     xaxisParam,
        //     yaxisParam,
        //     parameterParam
        //   } = this.state;
        //   let param = {
        //     chartParam: chartParam,
        //     themeParam: themeParam,
        //     xaxisParam: xaxisParam,
        //     yaxisParam: yaxisParam,
        //     parameterParam: parameterParam
        //   };
        //   let project_id = this.props.location.state.project_id;
        //   handleFetchPostJson("/plottool/icormap_preview/", {
        //     project_id: project_id
        //   }).then(res => {
        //     if (res.data.code === 2000) {
        //       let data_file = res.data.data_file,
        //         group_file = res.data.group_file,
        //         param_data = res.data.param_data,
        //         plot_data = res.data.plot_data;
        //       for (let key in param_data) {
        //         let value = param_data[key];
        //         if (
        //           key == "color_name" ||
        //           key == "group_color" ||
        //           key == "type" ||
        //           key == "rows_name" ||
        //           key == "cols_name" ||
        //           key == "show_group" ||
        //           key == "show_name" ||
        //           key == "clustering" ||
        //           key == "latin_italics"
        //         ) {
        //           param["chartParam"][key] = value;
        //         }
        //         if (key.split("_")[0] == "main") {
        //           param["themeParam"][key] = value;
        //         }
        //         if (key.split("_")[0] == "x") {
        //           param["xaxisParam"][key] = value;
        //         }
        //         if (key.split("_")[0] == "y") {
        //           param["yaxisParam"][key] = value;
        //         }
        //         if (
        //           key == "cor_method" ||
        //           key == "clustering_method" ||
        //           key == "clustering_distance" ||
        //           key == "scale"
        //         ) {
        //           param["parameterParam"][key] = value;
        //         }
        //       }
        //       let data1 = dataReorganization(data_file.show_data);
        //       let data2 = dataReorganization(group_file.show_data);
        //       let dataJson = plot_data;
        //       let data;
        //       if (dataJson.grouporder) {
        //         data = dataJsonMethod(dataJson, dataJson.grouporder);
        //       } else {
        //         data = dataJsonMethod(dataJson);
        //       }
        //       let yLabel_length = [],
        //         xLabel_length = [];
        //       data.yLabel.forEach(item => {
        //         yLabel_length.push(item.length);
        //       });
        //       data.xLabel.forEach(item => {
        //         xLabel_length.push(item.length);
        //       });
        //       let max_length = d3.max(yLabel_length, d => {
        //         return d;
        //       });
        //       let max_x_length = d3.max(xLabel_length, d => {
        //         return d;
        //       });
        //       let group_max_length = d3.max(data.groupArr, d => {
        //         return d.group.length;
        //       });
        //       this.state.margin.right =
        //         max_length * 10 + group_max_length * 16 + 100;
        //       this.state.margin.bottom = max_x_length * 10 + 50;
        //       chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
        //       this.setState(
        //         {
        //           ...param,
        //           submitState: 1,
        //           project_id: project_id,
        //           plot_file_path: data_file.path,
        //           plot_file_path2: group_file.path,
        //           dataSource: data1.data,
        //           columns: data1.columns,
        //           dataSource2: data2.data,
        //           columns2: data2.columns,
        //           tab: 1,
        //           yLines: data.yLabel,
        //           xLines: data.xLabel,
        //           heatMapData: data.heatMapData,
        //           colJSON: data.colJSON,
        //           rowJSON: data.rowJSON,
        //           groupArr: data.groupArr,
        //           uniqueArr: data.uniqueArr,
        //           max_length: max_length,
        //           max_x_length: max_x_length,
        //           group_max_length: group_max_length,
        //           renameArr: data.xLabel,
        //           chartParam: chartParam,
        //           is_group: dataJson.group.length == 0 ? true : false,
        //           groupHeight: dataJson.group.length == 0 ? -2 : 20
        //         },
        //         () => {
        //           this.resizeChange();
        //         }
        //       );
        //     } else {
        //       message.warning(res.data.message);
        //     }
        //   });
      } else {
        // this.sampleFn(false);
        const Pathway = plot_data.Pathway,
          Pvalue = plot_data.Pvalue,
          category = plot_data.category,
          number = plot_data.number,
          adjustPvalue = plot_data.adjustPvalue,
          rich = plot_data.rich,
          logPvalue = plot_data.logPvalue;
        let chart_data = [];
        Pathway.forEach((item, index) => {
          let obj = {};
          obj["Pathway"] = item;
          obj["category"] = category[index];
          obj["Pvalue"] = Pvalue[index];
          obj["logPvalue"] = logPvalue[index];
          chart_data.push(obj);
        });
        const newArr = [...new Set([...category])];
        const second_x_min = d3.min(rich, item => {
          return item;
        });
        const second_x_max = d3.max(rich, item => {
          return item;
        });
        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });

        this.setState(
          {
            newArr: newArr,
            chart_data: chart_data,
            Pathway: Pathway,
            second_x_min: second_x_min,
            second_x_max: second_x_max,
            second_y_max_length: second_y_max_length,
            adjustPvalue: adjustPvalue,
            Pvalue: Pvalue,
            number: number,
            rich: rich
          },
          () => {
            this.resizeChange();
          }
        );
      }
    }
  }

  resizeChange = () => {
    const { second_y_max_length, imageType, middleRect } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.margin.left = second_y_max_length * 8;
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.85,
            container_width: clientWidth * 0.95,
            widthSecond:
              second_y_max_length * 8 + middleRect + this.state.margin.right
          },
          () => {
            if (imageType) {
              this.createBar();
            } else {
              this.createFactor();
            }
          }
        );
      }
    }
  };

  tabChange = value => {
    this.setState(
      {
        imageType: value == "first-image" ? true : false
      },
      () => {
        this.resizeChange();
      }
    );
  };

  componentDidUpdate() {
    // if (this.state.cloudFile && this.props.args.path) {
    //   this.setState(
    //     {
    //       cloudFile: false,
    //       submitState: 0,
    //       plot_file_path: this.props.args.path
    //     },
    //     () => {
    //       this.getShowTable(this.props.args.path, "data_file");
    //     }
    //   );
    // }
    // if (this.state.cloudFile2 && this.props.args.path) {
    //   this.setState(
    //     {
    //       cloudFile2: false,
    //       submitState: 0,
    //       plot_file_path2: this.props.args.path
    //     },
    //     () => {
    //       this.getShowTable(this.props.args.path, "group_file");
    //     }
    //   );
    // }
  }

  // getShowTable = (path, tips) => {
  //   handleFetchPostJson("plot/show_file/", { path: path }).then(res => {
  //     if (res.data.code === 2000) {
  //       if (tips === "data_file") {
  //         let data1 = dataReorganization(
  //           res.data.show_data.length > 51
  //             ? res.data.show_data.slice(0, 51)
  //             : res.data.show_data
  //         );
  //         this.setState(
  //           {
  //             dataSource: data1.data,
  //             columns: data1.columns,
  //             error: "文件上传成功",
  //             uploadState: true,
  //             isFontweight: true
  //           },
  //           () => {
  //             this.uploadTimeout = setTimeout(() => {
  //               this.setState({
  //                 uploadState: false,
  //                 error: ""
  //               });
  //             }, 3000);
  //           }
  //         );
  //       } else {
  //         let data2 = dataReorganization(
  //           res.data.show_data.length > 51
  //             ? res.data.show_data.slice(0, 51)
  //             : res.data.show_data
  //         );
  //         this.setState(
  //           {
  //             dataSource2: data2.data,
  //             columns2: data2.columns,
  //             error2: "文件上传成功",
  //             uploadState2: true,
  //             isFontweight2: true
  //           },
  //           () => {
  //             this.uploadTimeout = setTimeout(() => {
  //               this.setState({
  //                 uploadState2: false,
  //                 error2: ""
  //               });
  //             }, 3000);
  //           }
  //         );
  //       }
  //     } else {
  //       message.error(res.data.message);
  //     }
  //   });
  // };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("KeggEnrichmentPlot");
    clearTimeout(this.uploadTimeout);
  }

  sampleFn = isFontweight => {
    // GETSERIALIZE("/plottool/icormap_sample/").then(res => {
    //   if (res.data.code === 2000) {
    //     let data_origin = { show_data: res.data.data.show_data };
    //     let data_origin2 = { show_data: res.data.group.show_group };
    //     let data1 = dataReorganization(
    //       data_origin.show_data.length > 51
    //         ? data_origin.show_data.slice(0, 51)
    //         : data_origin.show_data
    //     );
    //     let data2 = dataReorganization(
    //       data_origin2.show_data.length > 51
    //         ? data_origin2.show_data.slice(0, 51)
    //         : data_origin2.show_data
    //     );
    //     let dataJson = res.data.json;
    //     let data;
    //     if (dataJson.grouporder) {
    //       data = dataJsonMethod(dataJson, dataJson.grouporder);
    //     } else {
    //       data = dataJsonMethod(dataJson);
    //     }
    //     let yLabel_length = [],
    //       xLabel_length = [];
    //     data.yLabel.forEach(item => {
    //       yLabel_length.push(item.length);
    //     });
    //     data.xLabel.forEach(item => {
    //       xLabel_length.push(item.length);
    //     });
    //     let max_length = d3.max(yLabel_length, d => {
    //       return d;
    //     });
    //     let max_x_length = d3.max(xLabel_length, d => {
    //       return d;
    //     });
    //     let group_max_length = d3.max(data.groupArr, d => {
    //       return d.group.length;
    //     });
    //     this.state.margin.right = max_length * 10 + group_max_length * 16 + 100;
    //     this.state.margin.bottom = max_x_length * 10 + 50;
    //     let chartParam = this.state.chartParam;
    //     chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
    //     this.setState(
    //       {
    //         yLines: data.yLabel,
    //         xLines: data.xLabel,
    //         heatMapData: data.heatMapData,
    //         colJSON: data.colJSON,
    //         rowJSON: data.rowJSON,
    //         groupArr: data.groupArr,
    //         uniqueArr: data.uniqueArr,
    //         max_length: max_length,
    //         max_x_length: max_x_length,
    //         group_max_length: group_max_length,
    //         renameArr: data.xLabel,
    //         chartParam: chartParam,
    //         is_group: dataJson.group.length == 0 ? true : false,
    //         groupHeight: dataJson.group.length == 0 ? -2 : 20,
    //         dataSource: data1.data,
    //         columns: data1.columns,
    //         dataSource2: data2.data,
    //         columns2: data2.columns,
    //         plot_file_path: res.data.data.data_path,
    //         plot_file_path2: res.data.group.group_path, //分组文件显示的string
    //         submitState: 0,
    //         error: "",
    //         error2: "",
    //         downloadUrl: res.data.data.data_path,
    //         downloadUrl2: res.data.group.group_path, //分组文件下载示例
    //         isFontweight: isFontweight,
    //         isFontweight2: isFontweight
    //       },
    //       () => {
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     this.setState({
    //       downloadUrl: "",
    //       downloadUrl2: "",
    //       error: (res && res.data && res.data.message) || "示例文件出错啦",
    //       error2: (res && res.data && res.data.message) || "示例文件出错啦"
    //     });
    //   }
    // });
  };

  showUpload = () => {
    const select = this.state.select;
    this.setState({
      select: select ? false : true,
      error: ""
    });
  };

  showUpload2 = () => {
    const select2 = this.state.select2;
    this.setState({
      select2: select2 ? false : true,
      error2: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      fileState2: index,
      select2: false
    });
  };

  paramsFn = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam,
      plot_file_path,
      plot_file_path2
    } = this.state;
    let params = {};
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    );
    params["data_file"] = plot_file_path;
    params["group_file"] = plot_file_path2; // group获取绘图数据加的参数
    params["plot_param"] = plot_param;
    return params;
  };

  submitFn = () => {
    // let params;
    // params = this.paramsFn();
    // this.setState({
    //   submitState: 2,
    //   submitTxt: "绘图中..."
    // });
    // handleFetchPostJson("/plottool/icormap/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.state.project_id = res.data.project_id;
    //     let dataJson = res.data.plot_data || {};
    //     let data;
    //     if (dataJson.grouporder) {
    //       data = dataJsonMethod(dataJson, dataJson.grouporder);
    //     } else {
    //       data = dataJsonMethod(dataJson);
    //     }
    //     let yLabel_length = [],
    //       xLabel_length = [];
    //     data.yLabel.forEach(item => {
    //       yLabel_length.push(item.length);
    //     });
    //     data.xLabel.forEach(item => {
    //       xLabel_length.push(item.length);
    //     });
    //     let max_length = d3.max(yLabel_length, d => {
    //       return d;
    //     });
    //     let max_x_length = d3.max(xLabel_length, d => {
    //       return d;
    //     });
    //     let group_max_length = d3.max(data.groupArr, d => {
    //       return d.group.length;
    //     });
    //     this.state.margin.right = max_length * 10 + group_max_length * 16 + 100;
    //     this.state.margin.bottom = max_x_length * 10 + 50;
    //     this.chartOpen = true;
    //     let chartParam = this.state.chartParam;
    //     chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
    //     this.setState(
    //       {
    //         yLines: data.yLabel,
    //         xLines: data.xLabel,
    //         heatMapData: data.heatMapData,
    //         colJSON: data.colJSON,
    //         rowJSON: data.rowJSON,
    //         groupArr: data.groupArr,
    //         uniqueArr: data.uniqueArr,
    //         max_length: max_length,
    //         max_x_length: max_x_length,
    //         group_max_length: group_max_length,
    //         renameArr: data.xLabel,
    //         chartParam: chartParam,
    //         is_group: dataJson.group.length == 0 ? true : false,
    //         groupHeight: dataJson.group.length == 0 ? -2 : 20,
    //         plotTitle: "KEGG富集分析",
    //         submitState: 1,
    //         submitTxt: "提交绘图",
    //         tab: 1
    //       },
    //       () => {
    //         this.saveArg();
    //         this.resizeChange();
    //       }
    //     );
    //   } else {
    //     this.setState({
    //       submitState: 0,
    //       submitTxt: "提交绘图"
    //     });
    //     message.error(res.data.message);
    //   }
    // });
  };

  updateFn = debounceOther(() => {
    // const {
    //   chartParam,
    //   themeParam,
    //   xaxisParam,
    //   yaxisParam,
    //   project_id,
    //   parameterParam,
    //   isParameter
    // } = this.state;
    // let params = {};
    // params["project_id"] = project_id;
    // let plot_param = Object.assign(
    //   {},
    //   chartParam,
    //   themeParam,
    //   xaxisParam,
    //   yaxisParam,
    //   parameterParam
    // );
    // params["plot_param"] = plot_param;
    // handleFetchPostJson("/plottool/icormap_update/", params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.state.project_id = res.data.project_id;
    //     let dataJson = res.data.plot_data || {};
    //     let data;
    //     if (dataJson.grouporder) {
    //       data = dataJsonMethod(dataJson, dataJson.grouporder);
    //     } else {
    //       data = dataJsonMethod(dataJson);
    //     }
    //     let yLabel_length = [],
    //       xLabel_length = [];
    //     data.yLabel.forEach(item => {
    //       yLabel_length.push(item.length);
    //     });
    //     data.xLabel.forEach(item => {
    //       xLabel_length.push(item.length);
    //     });
    //     let max_length = d3.max(yLabel_length, d => {
    //       return d;
    //     });
    //     let max_x_length = d3.max(xLabel_length, d => {
    //       return d;
    //     });
    //     let group_max_length = d3.max(data.groupArr, d => {
    //       return d.group.length;
    //     });
    //     this.state.margin.right = max_length * 10 + group_max_length * 16 + 100;
    //     this.state.margin.bottom = max_x_length * 10 + 50;
    //     this.chartOpen = true;
    //     let chartParam = this.state.chartParam;
    //     if (isParameter) {
    //       chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
    //     }
    //     this.setState(
    //       {
    //         yLines: data.yLabel,
    //         xLines: data.xLabel,
    //         heatMapData: data.heatMapData,
    //         colJSON: data.colJSON,
    //         rowJSON: data.rowJSON,
    //         groupArr: data.groupArr,
    //         uniqueArr: data.uniqueArr,
    //         max_length: max_length,
    //         max_x_length: max_x_length,
    //         group_max_length: group_max_length,
    //         renameArr: data.xLabel,
    //         chartParam: chartParam,
    //         is_group: dataJson.group.length == 0 ? true : false,
    //         groupHeight: dataJson.group.length == 0 ? -2 : 20,
    //         plotTitle: "KEGG富集分析",
    //         submitState: 1,
    //         tab: 1
    //       },
    //       () => {
    //         this.saveArg();
    //         if (isParameter) {
    //           this.resizeChange();
    //         }
    //       }
    //     );
    //   } else {
    //     message.error(res.data.message);
    //   }
    // });
  });

  saveArg = () => {
    // let state = this.state;
    // let plotparams = {
    //   submit: {
    //     chartParam: state.chartParam,
    //     themeParam: state.themeParam,
    //     xaxisParam: state.xaxisParam,
    //     yaxisParam: state.yaxisParam,
    //     parameterParam: state.parameterParam
    //   },
    //   other: {
    //     dataSource: state.dataSource,
    //     columns: state.columns,
    //     dataSource2: state.dataSource2,
    //     columns2: state.columns2,
    //     yLines: state.yLines,
    //     xLines: state.xLines,
    //     heatMapData: state.heatMapData,
    //     colJSON: state.colJSON,
    //     rowJSON: state.rowJSON,
    //     groupArr: state.groupArr,
    //     uniqueArr: state.uniqueArr,
    //     max_length: state.max_length,
    //     max_x_length: state.max_x_length,
    //     group_max_length: state.group_max_length,
    //     renameArr: state.xLines,
    //     plotTitle: state.plotTitle,
    //     fileState: state.fileState,
    //     fileState2: state.fileState2,
    //     graphState: state.graphState,
    //     themeState: state.themeState,
    //     xaxisState: state.xaxisState,
    //     yaxisState: state.yaxisState,
    //     parameterState: state.parameterState,
    //     submitState: state.submitState,
    //     project_id: state.project_id,
    //     is_group: state.is_group
    //   },
    //   noState: {
    //     chartOpen: this.chartOpen
    //   }
    // };
    // storageFn("KeggEnrichmentPlot", JSON.stringify(plotparams));
  };

  submitImg = () => {
    // if (!storageFn("token")) {
    //   this.props.args.showPopup(1);
    //   return false;
    // } else if (this.state.submitState) {
    //   return false;
    // }
    // this.submitFn();
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: !graphState
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: !themeState
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: !xaxisState
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: !yaxisState
        }));
        break;
      case "parameter":
        this.setState(() => ({
          parameterState: !parameterState
        }));
        break;
    }
  };

  formValueChange = (value, name, param, imageTypes, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (imageTypes == "bar") {
        this.createBar();
      } else {
        this.createFactor();
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param, imageTypes);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param, imageTypes);
      if (types == "tag") {
        this.updateMethodTag(param, imageTypes);
      }
    } else {
      yaxisParam[name] = value;
      this.updateMethod(param, imageTypes);
      if (types == "tag") {
        this.updateMethodTag(param, imageTypes);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      () => {
        // this.updateFn();
      }
    );
  };

  selectClick = index => {
    let { selected, selectedValue, chartParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartParam["type"] = selectedValue[selected.indexOf(true)];
    chartParam["chart_type"] =
      selectedValue[selected.indexOf(true)] == "v" ? true : false;
    this.setState(
      {
        selected,
        chartParam
      },
      () => {
        this.createBar();
      }
    );
  };

  updateMethodTag = (param, imageTypes) => {
    const { xaxisParam, yaxisParam } = this.state;
    if (param == "xaxisParam") {
      if (imageTypes == "factor") {
        d3.select(".xAxis-container")
          .selectAll("text")
          .attr("fill", xaxisParam.x_text_color2)
          .attr("font-size", xaxisParam.x_text_size2)
          .attr("font-family", xaxisParam.x_text_font2);
      } else {
        this.diffStatsCharts.update({
          xAxis: {
            labels: {
              // rotation: Number(xAxisSet.x_text_rotate),
              style: {
                color: xaxisParam.x_title_color,
                fontSize: xaxisParam.x_text_size,
                fontFamily: xaxisParam.x_text_font
              }
            }
          }
        });
      }
    } else {
      if (imageTypes == "factor") {
        d3.select(".yAxis-container")
          .selectAll("text")
          .attr("fill", yaxisParam.y_text_color2)
          .attr("font-size", yaxisParam.y_text_size2)
          .attr("font-family", yaxisParam.y_text_font2);
      } else {
        this.diffStatsCharts.update({
          yAxis: {
            labels: {
              style: {
                color: yaxisParam.y_text_color,
                fontSize: yaxisParam.y_text_size,
                fontFamily: yaxisParam.y_text_font
              }
            }
          }
        });
      }
    }
  };

  updateMethod = (param, imageTypes) => {
    const { themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "themeParam") {
      if (imageTypes == "factor") {
        d3.select(".main-title-container")
          .selectAll("text")
          .text(themeParam.main_title2)
          .attr("fill", themeParam.main_title_color2)
          .attr("font-size", themeParam.main_title_size2)
          .attr("font-family", themeParam.main_title_font2);
      } else {
        this.diffStatsCharts.update({
          title: {
            text: themeParam.main_title,
            style: {
              color: themeParam.main_title_color,
              fontSize: themeParam.main_title_size,
              fontFamily: themeParam.main_title_font
            }
          }
        });
      }
    } else if (param == "xaxisParam") {
      if (imageTypes == "factor") {
        d3.select(".xAxis-title-container")
          .selectAll("text")
          .text(xaxisParam.x_title2)
          .attr("fill", xaxisParam.x_title_color2)
          .attr("font-size", xaxisParam.x_title_size2)
          .attr("font-family", xaxisParam.x_title_font2);
      } else {
        this.diffStatsCharts.update({
          xAxis: {
            title: {
              text: xaxisParam.x_title,
              style: {
                color: xaxisParam.x_title_color,
                fontSize: xaxisParam.x_title_size,
                fontFamily: xaxisParam.x_title_font
              }
            }
          }
        });
      }
    } else {
      if (imageTypes == "factor") {
        d3.select(".yAxis-title-container")
          .selectAll("text")
          .text(yaxisParam.y_title2)
          .attr("fill", yaxisParam.y_title_color2)
          .attr("font-size", yaxisParam.y_title_size2)
          .attr("font-family", yaxisParam.y_title_font2);
      } else {
        this.diffStatsCharts.update({
          yAxis: {
            title: {
              text: yaxisParam.y_title,
              style: {
                color: yaxisParam.y_title_color,
                fontSize: yaxisParam.y_title_size,
                fontFamily: yaxisParam.y_title_font
              }
            }
          }
        });
      }
    }
  };

  plotStyleFn = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        // this.updateFn();
      }
    );

    if (name == "add_grid") {
      this.diffStatsCharts.update({
        yAxis: {
          gridLineWidth: chartParam.add_grid ? 1 : 0
        },
        xAxis: {
          gridLineWidth: chartParam.add_grid ? 1 : 0
        }
      });
    } else {
      this.diffStatsCharts.update({
        plotOptions: {
          column: {
            dataLabels: {
              enabled: chartParam.number
            }
          },
          bar: {
            dataLabels: {
              enabled: chartParam.number
            }
          }
        }
      });
    }
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.createFactor();
        // this.updateFn();
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".chartparam-color", ".chartparamcolor-colpick");
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    if (val == ".theme-color") {
      return colorPrefix(this.state.themeParam.main_title_color);
    } else if (val == ".chartparam-color") {
      return colorPrefix(this.state.chartParam.text_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(this.state.xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(this.state.yaxisParam.y_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(this.state.xaxisParam.x_text_color);
    } else {
      return colorPrefix(this.state.yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const imageType = this.state.imageType;
        if (val == ".theme-color") {
          const themeParam = this.state.themeParam;
          themeParam[imageType ? "main_title_color" : "main_title_color2"] =
            "#" + hex;
          this.setState({
            themeParam: themeParam
          });
          this.updateMethod("themeParam", imageType ? "bar" : "factor");
        } else if (val == ".chartparam-color") {
          const chartParam = this.state.chartParam;
          chartParam[imageType ? "text_color" : "text_color2"] = "#" + hex;
          this.setState({
            chartParam: chartParam
          });
          this.updateMethod("chartParam", imageType ? "bar" : "factor");
        } else if (val == ".xaxis-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam[imageType ? "x_title_color" : "x_title_color2"] =
            "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateMethod("xaxisParam", imageType ? "bar" : "factor");
        } else if (val == ".yaxis-color") {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam[imageType ? "y_title_color" : "y_title_color2"] =
            "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateMethod("yaxisParam", imageType ? "bar" : "factor");
        } else if (val == ".xaxis-text-color") {
          const xaxisParam = this.state.xaxisParam;
          xaxisParam[imageType ? "x_text_color" : "x_text_color2"] = "#" + hex;
          this.setState({
            xaxisParam: xaxisParam
          });
          this.updateMethodTag("xaxisParam", imageType ? "bar" : "factor");
        } else {
          const yaxisParam = this.state.yaxisParam;
          yaxisParam[imageType ? "y_text_color" : "y_text_color2"] = "#" + hex;
          this.setState({
            yaxisParam: yaxisParam
          });
          this.updateMethodTag("yaxisParam", imageType ? "bar" : "factor");
        }
        // this.setState(
        //   {
        //     isParameter: false
        //   },
        //   () => {
        //     this.updateFn();
        //   }
        //);
        $(el).colpickHide();
      }
    });
  };

  downloadButton = value => {
    // const { width, height, toRight, toBottom } = this.state;
    // const svg = document.querySelector("#heatmap_chart");
    // const xml = new XMLSerializer().serializeToString(svg);
    // if (svg == null) {
    //   message.info("绘图失败，暂不支持下载！");
    //   return;
    // }
    // handleFetchPostJson("transformer/svg", {
    //   source: xml,
    //   prefix: "相关系数图",
    //   type: value,
    //   size: [width + toRight, height + toBottom]
    // })
    //   .then(res => {
    //     if (res.data.errMsg == "ok") {
    //       window.location.href = res.data.file_url;
    //     } else {
    //       message.error("下载失败！");
    //     }
    //   })
    //   .catch(() => {
    //     message.error("下载失败！");
    //   });
  };

  createBar = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      chart_data,
      newArr,
      Pathway
    } = this.state;
    const series = [],
      colorArr = valueArr[chartParam.color_name],
      series_data = [],
      legendStyleDetail = `display:inline-block;width:10px;height:10px;margin-right:5px`,
      legendStyleContainer = `display:flex;align-items:center;padding-top:5px`;
    Pathway.length = 0;
    newArr.forEach(item => {
      chart_data.forEach(data => {
        if (item === data.category) {
          series_data.push(data);
        }
      });
    });
    series_data.forEach(item => {
      let obj = {};
      obj["y"] = item.logPvalue;
      obj["color"] = colorArr[newArr.indexOf(item.category)];
      obj["category"] = item.category;
      obj["Pathway"] = item.Pathway;
      obj["Pvalue"] = item.Pvalue;
      series.push(obj);
      Pathway.push(item.Pathway);
    });

    this.diffStatsCharts = Highcharts.chart("highcharts-diffStats", {
      chart: {
        type: "column",
        inverted: chartParam.type === "v" ? false : true
      },
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      xAxis: {
        categories: Pathway,
        title: {
          text: xaxisParam.x_title,
          style: {
            color: xaxisParam.x_title_color,
            fontSize: xaxisParam.x_title_size,
            fontFamily: xaxisParam.x_title_font
          }
        },
        labels: {
          rotation: Number(xaxisParam.x_text_rotate),
          autoRotationLimit: 60,
          style: {
            color: xaxisParam.x_text_color,
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartParam.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      yAxis: {
        min: 0,
        title: {
          text: yaxisParam.y_title,
          style: {
            color: yaxisParam.y_title_color,
            fontSize: yaxisParam.y_title_size,
            fontFamily: yaxisParam.y_text_font
          }
        },
        labels: {
          style: {
            color: yaxisParam.y_text_color,
            fontSize: yaxisParam.y_text_size,
            fontFamily: yaxisParam.y_text_font
          }
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: chartParam.add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666"
      },
      plotOptions: {
        column: {
          dataLabels: {
            enabled: chartParam.number,
            style: {
              fontWeight: 0,
              fontSize: "12px",
              color: "#000000"
            }
          },
          pointPadding: 0
        },

        series: {
          stacking: chartParam.chart_type ? null : "normal",
          events: {
            legendItemClick: function () {
              return false;
            }
          }
        }
      },
      tooltip: {
        useHTML: true,
        formatter: function () {
          let style = "line-height: 30px;display: block;";
          return `<div style=${style}>${this.x}</div>
          <div style=${style}><span>category: </span>${this.point.options.category}</div>
          <div style=${style}><span>Pvalue: </span>${this.point.options.Pvalue}</div>`;
        }
      },
      legend: {
        layout: "vertical",
        align: "right",
        verticalAlign: "top",
        floating: false,
        x: -40,
        y: 50,
        useHTML: true,
        symbolWidth: 0.001,
        symbolHeight: 0.001,
        symbolRadius: 0.001,
        labelFormatter() {
          let str = "";
          newArr.forEach(item => {
            str += `<div style=${legendStyleContainer}><span style=${
              legendStyleDetail +
              ";background:" +
              colorArr[newArr.indexOf(item)]
            }></span>${item}</div>`;
          });
          return str;
        }
      },
      series: [{ name: "Pvalue", data: series }]
    });
  };

  createFactor = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      widthSecond,
      height,
      margin,
      Pathway,
      adjustPvalue,
      Pvalue,
      second_x_max,
      number,
      rich,
      middleRect
    } = this.state;

    //基准大小为4
    const point_size = 8;
    const colors = heatMapColor[chartParam.color_name2];
    const data_tip = [0, 0.5, 1];
    const colorScale = d3.scaleLinear().domain(data_tip).range(colors);
    const point_data = [];

    let max_number1 = 0,
      max_number2 = 0,
      max_number3 = 0;
    let max = d3.max(number, d => {
      return d;
    });
    if (max <= 9) {
      max_number3 = max.toFixed(1);
      max_number2 = (max * (2 / 3)).toFixed(1);
      max_number1 = (max * (1 / 3)).toFixed(1);
    } else if (max >= 10 && max <= 99) {
      max_number3 = Math.ceil(max / 10) * 10;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 10) * 10;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 10) * 10;
    } else if (max >= 100 && max <= 999) {
      max_number3 = Math.ceil(max / 100) * 100;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 100) * 100;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 100) * 100;
    } else if (max >= 1000 && max <= 9999) {
      max_number3 = Math.ceil(max / 1000) * 1000;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 1000) * 1000;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 1000) * 1000;
    } else {
      max_number3 = Math.ceil(max / 10000) * 10000;
      max_number2 = Math.ceil((max_number3 * (2 / 3)) / 10000) * 10000;
      max_number1 = Math.ceil((max_number3 * (1 / 3)) / 10000) * 10000;
    }

    let number_tip = [max_number1, max_number2, max_number3];

    d3.selectAll(".charts2").select("svg").remove();
    const svg = d3
      .select(".charts2")
      .append("svg")
      .attr("id", "chart-second")
      .attr("width", widthSecond)
      .attr("height", height);
    const offsetX =
      $("#chart-second").offset().left - $(".charts2").offset().left;

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(Pathway)
        .rangeRound([margin.top, height - margin.bottom]);

    Pathway.forEach((item, index) => {
      let obj = {};
      obj["y"] = yScale(item);
      obj["x"] = xScale(rich[index]);
      obj["color"] = colorScale(
        chartParam.isPvalue ? Pvalue[index] : adjustPvalue[index]
      );
      obj["number"] = (number[index] * point_size) / number_tip[2];
      point_data.push(obj);
    });

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(height - margin.top - margin.bottom));

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(widthSecond - margin.left - margin.right));

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xaxisParam.x_text_color2)
          .attr("font-size", xaxisParam.x_text_size2)
          .attr("font-family", xaxisParam.x_title_font2);
      });
    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yaxisParam.y_text_color2)
          .attr("font-size", yaxisParam.y_text_size2)
          .attr("font-family", yaxisParam.y_text_font2);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${
          (widthSecond - margin.left - margin.right) / 2 + margin.left
        },${margin.top / 2})`
      )
      .append("text")
      .text(themeParam.main_title2)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeParam.main_title_color2)
      .attr("font-size", themeParam.main_title_size2)
      .attr("font-family", themeParam.main_title_font2);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(widthSecond - margin.right) / 2 + margin.left / 2},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .text(xaxisParam.x_title2)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_title_color2)
      .attr("font-size", xaxisParam.x_title_size2)
      .attr("font-family", xaxisParam.x_title_font2);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(20,${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yaxisParam.y_title2)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color2)
      .attr("font-size", yaxisParam.y_title_size2)
      .attr("font-family", yaxisParam.y_title_font2);

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(point_data)
      .enter()
      .append("circle")
      // .attr("class", d => {
      //   return `circle-details-${stripscript(d.Regu)}`;
      // })
      .attr("cx", d => {
        return d.x;
      })
      .attr("cy", d => {
        return d.y + yScale.bandwidth() / 2;
      })
      .attr("r", d => {
        return d.number;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        // d3.select(".tips-content1")
        //   .style("display", "block")
        //   .style(
        //     "left",
        //     xScale(selectValue == "first-image" ? e.X : e.A) +
        //       15 +
        //       offsetX +
        //       "px"
        //   )
        //   .style(
        //     "top",
        //     yScale(selectValue == "first-image" ? e.Y : e.X) - 40 + "px"
        //   );
        // d3.select(".data-tips1").text(selectValue == "first-image" ? e.X : e.A);
        // d3.select(".value-tips1").text(
        //   selectValue == "first-image" ? e.Y : e.X
        // );
        // d3.select(".group-tips1").text(e.name);
      })
      .on("mouseout", function () {
        // d3.select(".tips-content1").style("display", "none");
      });

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${widthSecond - margin.right + 30},${margin.top + 20})`
      );

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .attr("x", 0)
      .attr("y", 0)
      .attr("class", "legend-title")
      .text(chartParam.isPvalue)
      .attr("fill", legendParam.legend_title_color2)
      .attr("font-family", legendParam.legend_title_font2)
      .attr("font-size", legendParam.legend_title_size2);

    const defs = legend_container.append("defs");

    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "linearColor")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    linearGradient
      .append("stop")
      .attr("offset", "0%")
      .style("stop-color", colors[2]);

    linearGradient
      .append("stop")
      .attr("offset", "50%")
      .style("stop-color", colors[1]);

    linearGradient
      .append("stop")
      .attr("offset", "100%")
      .style("stop-color", colors[0]);

    legend_container
      .append("rect")
      .attr("x", 0)
      .attr("y", 10)
      .attr("width", 10)
      .attr("height", 100)
      .style("fill", "url(#" + linearGradient.attr("id") + ")");

    legend_container
      .append("g")
      .selectAll(".ledend-text")
      .data(data_tip)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
        return d;
      })
      .attr("x", 15)
      .attr("y", (d, i) => {
        if (i === 0) {
          return 110;
        } else if (i === 1) {
          return 65;
        } else {
          return 20;
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", legendParam.legend_text_color2)
      .attr("font-size", legendParam.legend_text_size2)
      .attr("font-family", legendParam.legend_text_font2);

    const number_container = legend_container
      .append("g")
      .attr("class", "number-container")
      .attr("transform", `translate(0,200)`);

    number_container
      .append("g")
      .attr("class", "legend-title-number-container")
      .append("text")
      .attr("x", 0)
      .attr("y", -13)
      .attr("class", "legend-title-number")
      .text("Number")
      .attr("fill", legendParam.legend_title_color2)
      .attr("font-family", legendParam.legend_title_font2)
      .attr("font-size", legendParam.legend_title_size2);

    number_container
      .selectAll(".circle-legend-details")
      .data(number_tip)
      .enter()
      .append("circle")
      .attr("cx", d => {
        return 5;
      })
      .attr("cy", (d, i) => {
        if (i == 0) {
          return 0;
        } else if (i == 1) {
          return point_size / 2 + 10 + point_size * (2 / 3);
        } else {
          return (
            point_size / 2 + 10 + point_size * (2 / 3) * 2 + point_size + 10
          );
        }
      })
      .attr("r", (d, i) => {
        if (i == 0) {
          return point_size / 2;
        } else if (i == 1) {
          return point_size * (2 / 3);
        } else {
          return point_size;
        }
      })
      .attr("fill", "#000000");

    legend_container
      .append("g")
      .attr("class", "number-container")
      .attr("transform", `translate(18,205)`)
      .selectAll(".circle-legend-details")
      .data(number_tip)
      .enter()
      .append("text")
      .text((d, i) => {
        if (i == 0) {
          return number_tip[0];
        } else if (i == 1) {
          return number_tip[1];
        } else {
          return number_tip[2];
        }
      })
      .attr("x", d => {
        return 0;
      })
      .attr("y", (d, i) => {
        if (i == 0) {
          return 0;
        } else if (i == 1) {
          return point_size / 2 + 10 + point_size * (2 / 3);
        } else {
          return (
            point_size / 2 + 10 + point_size * (2 / 3) * 2 + point_size + 10
          );
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-size", "12px")
      .attr("font-family", "Arial");
  };

  render() {
    const {
      imageType,
      tab,
      plot_file_path,
      plot_file_path2,
      select,
      select2,
      error,
      error2,
      fileState,
      fileState2,
      uploadState,
      uploadState2,
      columns,
      columns2,
      dataSource,
      dataSource2,
      submitState,
      submitTxt,
      isFontweight,
      isFontweight2,
      graphState,
      plotTitle,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError: () => {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    var data = dataReorganization(
                      res.data.show_data.length > 51
                        ? res.data.show_data.slice(0, 51)
                        : res.data.show_data
                    );
                    this.setState(
                      {
                        submitState: 0,
                        dataSource: data.data,
                        uploadState: true,
                        columns: data.columns,
                        plot_file_path: res.data.file_save_path,
                        isFontweight: true,
                        error: "文件上传成功"
                      },
                      () => {
                        this.uploadTimeout = setTimeout(() => {
                          this.setState({
                            error: "",
                            uploadState: false
                          });
                        }, 3000);
                      }
                    );
                  } else {
                    this.setState({
                      error:
                        (res && res.data && res.data.message) ||
                        "文件格式有问题，请重新上传！"
                    });
                  }
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    const uploadProps2 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error2: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error2: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError: () => {
        this.setState({
          error2: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    var data = dataReorganization(
                      res.data.show_data.length > 51
                        ? res.data.show_data.slice(0, 51)
                        : res.data.show_data
                    );
                    this.setState(
                      {
                        submitState: 0,
                        dataSource2: data.data,
                        uploadState2: true,
                        columns2: data.columns,
                        plot_file_path2: res.data.file_save_path,
                        isFontweight2: true,
                        error2: "文件上传成功"
                      },
                      () => {
                        this.uploadTimeout = setTimeout(() => {
                          this.setState({
                            error2: "",
                            uploadState2: false
                          });
                        }, 3000);
                      }
                    );
                  } else {
                    this.setState({
                      error2:
                        (res && res.data && res.data.message) ||
                        "文件格式有问题，请重新上传！"
                    });
                  }
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">{plotTitle}</div>
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative"
              }}
            >
              <div className="menu-down-container">
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
              <div
                className="tabs-container"
                id="tabs-container"
                style={{
                  width: this.state.container_width
                }}
              >
                <Tabs defaultActiveKey="first-image" onChange={this.tabChange}>
                  <TabPane tab="柱状图" key="first-image">
                    <div
                      className="charts1"
                      id="highcharts-diffStats"
                      key="chart1"
                    ></div>
                  </TabPane>
                  <TabPane tab="因子图" key="second-image">
                    <div className="charts2" key="chart2"></div>
                  </TabPane>
                </Tabs>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <Uploadfile
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              /*********** 
               
               
               
               这是分割线
               
               
               
               *************/
              downloadUrl2={this.state.downloadUrl2}
              plot_file_path2={plot_file_path2}
              showUpload2={this.showUpload2}
              select2={select2}
              fileTab2={this.fileTab2}
              uploadProps2={uploadProps2}
              fileState2={fileState2}
              uploadState2={uploadState2}
              error2={error2}
              columns2={columns2}
              data2={dataSource2}
              isFontweight2={isFontweight2}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                {imageType ? (
                  <ItemListContainer tips={graphState}>
                    <div
                      className="chart-color"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1">图表颜色</div>
                      <Select
                        value={chartParam.color_name}
                        className="chart-color-select"
                        style={{ width: "225px" }}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "color_name",
                            "chartParam",
                            "bar",
                            "chart"
                          )
                        }
                      >
                        {coloArr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <span
                                style={{ position: "absolute", top: "-35px" }}
                              >
                                <IconFontSymbol
                                  icon={item.icon}
                                  style={{ fontSize: "100px" }}
                                />
                              </span>
                              <span style={{ marginRight: "110px" }}></span>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-type"
                      style={{ borderBottom: "none", paddingBottom: "0px" }}
                    >
                      <div className="chart-type-item1">图表类型</div>
                      <div className="chart-type-item2">
                        <div className="chart-top form-element">
                          <SelectedIcon
                            selectClick={this.selectClick}
                            selected={this.state.selected}
                            iconSelectedArr={this.state.iconSelectedArr}
                          />
                        </div>
                      </div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none", paddingTop: "0px" }}
                    >
                      <div className="chart-style-item1">图表样式</div>
                      <div className="chart-style-item2">
                        <Checkbox
                          checked={chartParam.add_grid}
                          onChange={e => this.plotStyleFn(e, "add_grid")}
                        >
                          <span className="check-val">添加网格线</span>
                        </Checkbox>

                        <Checkbox
                          checked={chartParam.number}
                          onChange={e => this.plotStyleFn(e, "number")}
                        >
                          <span className="check-val">显示数值</span>
                        </Checkbox>
                      </div>
                    </div>
                  </ItemListContainer>
                ) : (
                  <ItemListContainer tips={graphState}>
                    <div
                      className="chart-color"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1">图表颜色</div>
                      <Select
                        value={chartParam.color_name2}
                        className="chart-color-select"
                        style={{ width: "225px" }}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "color_name2",
                            "chartParam",
                            "factor",
                            "chart"
                          )
                        }
                      >
                        {heatMapcoloArr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <span
                                style={{ position: "absolute", top: "-35px" }}
                              >
                                <IconFontSymbol
                                  icon={item.icon}
                                  style={{ fontSize: "100px" }}
                                />
                              </span>
                              <span style={{ marginRight: "110px" }}></span>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-style-item1">颜色映射</div>
                      <div className="chart-style-item2">
                        <Radio.Group
                          onChange={e => this.radioChange(e, "isPvalue")}
                          value={chartParam.isPvalue}
                        >
                          <Radio value="Pvalue">Pvalue</Radio>
                          <Radio value="AdjustPvalue">AdjustPvalue</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  </ItemListContainer>
                )}

                {/*参数调整 */}
                {/* <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">相关性算法</div>
                    <Select
                      value={parameterParam.cor_method}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "cor_method",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="pearson">pearson</Option>
                      <Option value="kendall">kendall</Option>
                      <Option value="spearman">spearman</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      聚类方式
                    </div>
                    <Select
                      value={parameterParam.clustering_method}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "clustering_method",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="none">none</Option>
                      <Option value="single">single</Option>
                      <Option value="complete">complete</Option>
                      <Option value="average">average</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      距离算法
                    </div>
                    <Select
                      value={parameterParam.clustering_distance}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "clustering_distance",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="euclidean">euclidean</Option>
                      <Option value="manhattan">manhattan</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      数据处理
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChangeOther(e, "scale")}
                        value={parameterParam.scale}
                      >
                        <Radio value="none">none</Radio>
                        <Radio value="log10">log10</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer> */}

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={
                        themeParam[imageType ? "main_title" : "main_title2"]
                      }
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "main_title" : "main_title2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={
                        themeParam[
                          imageType ? "main_title_font" : "main_title_font2"
                        ]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "main_title_font" : "main_title_font2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={
                        themeParam[
                          imageType ? "main_title_size" : "main_title_size2"
                        ]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "main_title_size" : "main_title_size2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{
                            background:
                              themeParam[
                                imageType
                                  ? "main_title_color"
                                  : "main_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            themeParam[
                              imageType
                                ? "main_title_color"
                                : "main_title_color2"
                            ]
                          )}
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

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam[imageType ? "x_title" : "x_title2"]}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "x_title" : "x_title2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_title_font" : "x_title_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_title_font" : "x_title_font2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_title_size" : "x_title_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_title_size" : "x_title_size2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{
                            background:
                              xaxisParam[
                                imageType ? "x_title_color" : "x_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            xaxisParam[
                              imageType ? "x_title_color" : "x_title_color2"
                            ]
                          )}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_text_font" : "x_text_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_text_font" : "x_text_font2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_text_size" : "x_text_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_text_size" : "x_text_size2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{
                            background:
                              xaxisParam[
                                imageType ? "x_text_color" : "x_text_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            xaxisParam[
                              imageType ? "x_text_color" : "x_text_color2"
                            ]
                          )}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>
                  {/* {imageType ? (
                    <div className="size">
                      <div className="size-item1">角度</div>
                      <Select
                        value={xaxisParam["x_text_rotate"]}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "x_text_rotate",
                            "xaxisParam",
                            "bar",
                            "tag"
                          )
                        }
                        className="size-item2"
                      >
                        <Option value="30">30</Option>
                        <Option value="60">60</Option>
                        <Option value="90">90</Option>
                      </Select>
                    </div>
                  ) : null} */}
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam[imageType ? "y_title" : "y_title2"]}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "y_title" : "y_title2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_title_font" : "y_title_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_title_font" : "y_title_font2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_title_size" : "y_title_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_title_size" : "y_title_size2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{
                            background:
                              yaxisParam[
                                imageType ? "y_title_color" : "y_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            yaxisParam[
                              imageType ? "y_title_color" : "y_title_color2"
                            ]
                          )}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>

                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_text_font" : "y_text_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_text_font" : "y_text_font2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_text_size" : "y_text_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_text_size" : "y_text_size2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{
                            background:
                              yaxisParam[
                                imageType ? "y_text_color" : "y_text_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            yaxisParam[
                              imageType ? "y_text_color" : "y_text_color2"
                            ]
                          )}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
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

export default KeggEnrichmentPlot;
