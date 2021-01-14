import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_dark from "@amcharts/amcharts4/themes/dark";
import am4themes_kelly from "@amcharts/amcharts4/themes/kelly";
import am4themes_frozen from "@amcharts/amcharts4/themes/frozen";
import am4themes_dataviz from "@amcharts/amcharts4/themes/dataviz";
import am4themes_amcharts from "@amcharts/amcharts4/themes/amcharts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import am4themes_material from "@amcharts/amcharts4/themes/material";
import am4themes_patterns from "@amcharts/amcharts4/themes/patterns";
import am4themes_microchart from "@amcharts/amcharts4/themes/microchart";
import am4themes_amchartsdark from "@amcharts/amcharts4/themes/amchartsdark";
import am4themes_spiritedaway from "@amcharts/amcharts4/themes/spiritedaway";
import am4themes_moonrisekingdom from "@amcharts/amcharts4/themes/moonrisekingdom";
import $ from "jquery";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  downloadImg,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  NodeSizeInput,
  heatMapColors,
  SliderComponent,
  heatMapColorsArr,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  FileUploadComponent,
  WidthHeightComponent,
  ChartColorsComponent,
  DownloadMenuComponent,
  ThemeSetRotateComponent
} from "../common/plotCommon/PlotComponent";
import {
  InputAddonComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
import { history } from "../../App";

const { Panel } = Collapse;

let timer = null;
let timerInput = null;
let timerResize = null;

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 图片"
  },
  {
    type: "svg",
    txt: "下载 SVG 图片"
  }
];

const colorsName = {
  dark: am4themes_dark,
  kelly: am4themes_kelly,
  frozen: am4themes_frozen,
  dataviz: am4themes_dataviz,
  amcharts: am4themes_amcharts,
  animated: am4themes_animated,
  material: am4themes_material,
  patterns: am4themes_patterns,
  microchart: am4themes_microchart,
  amchartsdark: am4themes_amchartsdark,
  spiritedaway: am4themes_spiritedaway,
  moonrisekingdom: am4themes_moonrisekingdom
};

export default class ToggleableChordDiagram extends Component {
  state = {
    tab: 0,
    width: 0,
    height: 0,
    error: "",
    project_id: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交绘图",

    columns: [],
    x_label: [],
    y_label: [],
    plot_data: [],
    dataSource: [],

    innerRadius: 10,
    linkOpacity: 0.5,

    l_text_size: "12",
    l_text_font: "Arial",
    l_text_color: "#000000"
  };

  componentDidMount() {
    this.container = document.getElementById("pc-img-box-diagram");
    this.setState({
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("barDiagram3D")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("barDiagram3D"))
        },
        () => {
          // this.echartsFn();
        }
      );
    } else {
      this.sampleFn("default");
    }
    // $(window).bind("resize", this.resizeFn);

    this.draw();
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerInput);
    clearTimeout(timerResize);
    $(window).unbind("resize", this.resizeFn);
    sessionStorage.removeItem("barDiagram3D");
  }

  // 示例接口
  sampleFn = type => {
    handleFetchGet(api.common_sample + "?plot_type=TDBarPlot")
      // handleFetchGet(api.arc_sample )
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              ...data.json,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path
            };
          }
          obj.submitState = 0;
          obj.sample_path = data.data.data_path;
          this.setState(obj, () => {
            if (type === "default") {
              // this.echartsFn();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          let dataObj = columnsData({
            show_data: data.show_data
          });
          stateObj = {
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: dataObj.columns,
            dataSource: dataObj.data,
            plot_file_path: data.data_path
          };
          disappear = {
            error: "",
            uploadState: false
          };
        } else {
          stateObj = {
            uploadState: false,
            error: data.message
          };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.common_result, {
      // handleFetchPostJson(api.arc_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              submitState: 2,
              ...data.plot_data,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path
            },
            () => {
              // this.echartsFn();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  resizeFn = () => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      clearTimeout(timerResize);
      if (this.state.update) {
        // this.echartsFn();
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        const tableObj = columnsData(data);
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            columns: tableObj.columns,
            dataSource: tableObj.data,
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      this.sampleFn("default");
    }
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    if (name === "family" || name === "size") {
      obj[name === "family" ? "l_title_font" : "l_title_size"] = value;
    } else {
      obj[name] = value;
    }

    this.setState(obj, () => {
      // this.echartsFn();
      this.updateFn();
    });
  };

  // 图表类型、样式
  multiChange = (value, index, type) => {
    let { chartStyleArr } = this.state;
    chartStyleArr[index].checked = value;
    this.setState(
      {
        chartStyleArr
      },
      () => {
        // this.echartsFn();
        this.updateFn();
      }
    );
  };

  // 花瓣形状、大小、间隙
  sliderChange = (value, name, type) => {
    let obj = {};
    if (name === "left") {
      obj.chartWidth = value;
    } else if (name === "right") {
      obj.chartHeight = value;
    } else {
      obj[name] = value;
    }
    this.setState(
      {
        ...obj
      },
      () => {
        clearTimeout(timerInput);
        timerInput = setTimeout(() => {
          // this.echartsFn();
          this.updateFn();
        }, 1000);
      }
    );
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxis-set-title-color",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxis-set-text-color",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxis-set-title-color",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#yAxis-set-text-color",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
    if (key.includes("zAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#zAxis-set-title-color",
          "zAxisSet",
          "z_title_color"
        );
        this.bindColpickMethods(
          "#zAxis-set-text-color",
          "zAxisSet",
          "z_text_color"
        );
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            // this.echartsFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  draw = () => {
    const {
      innerRadius,
      linkOpacity,
      l_text_color,
      l_text_font,
      l_text_size
    } = this.state;
    am4core.useTheme(am4themes_kelly);
    let chart = am4core.create("pc-img-box-diagram", am4charts.ChordDiagram);

    chart.colors.saturation = 0.45;
    chart.colors.step = 3;
    chart.innerRadius = -innerRadius;
    chart.data = [
      // { from: "Monica", image: "monica.png", color: colors.Monica },
      // { from: "Rachel", image: "rachel.png", color: colors.Rachel },
      // { from: "Chandler", image: "chandler.png", color: colors.Chandler },
      // { from: "Ross", image: "ross.png", color: colors.Ross },
      // { from: "Joey", color: colors.Joey, image: "joey.png" },
      // { from: "Phoebe", image: "phoebe.png", color: colors.Phoebe },

      // real data
      { from: "Monica", to: "Rachel", value: 4 },
      { from: "Monica", to: "Chandler", value: 113 },
      { from: "Monica", to: "Ross", value: 16 },
      { from: "Monica", to: "Joey", value: 9 },
      { from: "Monica", to: "Phoebe", value: 3 },
      { from: "Monica", to: "Paul the wine guy", value: 1 },
      { from: "Monica", to: "Mr Geller", value: 6 },
      { from: "Monica", to: "Mrs Geller", value: 5 },
      { from: "Monica", to: "Aunt Lilian", value: 1 },
      { from: "Monica", to: "Nana", value: 1 },
      { from: "Monica", to: "Young Ethan", value: 5 },
      { from: "Monica", to: "Ben", value: 3 },
      { from: "Monica", to: "Fun Bobby", value: 3 },
      { from: "Monica", to: "Richard", value: 16 },
      { from: "Monica", to: "Mrs Green", value: 1 },
      { from: "Monica", to: "Paolo2", value: 1 },
      { from: "Monica", to: "Pete", value: 10 },
      { from: "Monica", to: "Chip", value: 1 },
      { from: "Monica", to: "Timothy (Burke)", value: 1 },
      { from: "Monica", to: "Emily", value: 1 },
      { from: "Monica", to: "Dr. Roger", value: 3 },
      { from: "Rachel", to: "Chandler", value: 7 },
      { from: "Rachel", to: "Ross", value: 80 },
      { from: "Rachel", to: "Joey", value: 30 },
      { from: "Rachel", to: "Phoebe", value: 6 },
      { from: "Rachel", to: "Paolo", value: 5 },
      { from: "Rachel", to: "Mr Geller", value: 2 },
      { from: "Rachel", to: "Mrs Geller", value: 1 },
      { from: "Rachel", to: "Barry", value: 1 },
      { from: "Rachel", to: "Dr Green", value: 3 },
      { from: "Rachel", to: "Mark3", value: 1 },
      { from: "Rachel", to: "Josh", value: 2 },
      { from: "Rachel", to: "Gunther", value: 1 },
      { from: "Rachel", to: "Joshua", value: 3 },
      { from: "Rachel", to: "Danny", value: 1 },
      { from: "Rachel", to: "Mr. Zelner", value: 1 },
      { from: "Rachel", to: "Paul Stevens", value: 3 },
      { from: "Rachel", to: "Tag", value: 4 },
      { from: "Rachel", to: "Melissa", value: 1 },
      { from: "Rachel", to: "Gavin", value: 2 },
      { from: "Chandler", to: "Joey", value: 1 },
      { from: "Chandler", to: "Phoebe", value: 7 },
      { from: "Chandler", to: "Aurora", value: 2 },
      { from: "Chandler", to: "Jill Goodacre", value: 1 },
      { from: "Chandler", to: "Janice", value: 11 },
      { from: "Chandler", to: "Mrs Bing", value: 3 },
      { from: "Chandler", to: "Nina", value: 1 },
      { from: "Chandler", to: "Susie", value: 5 },
      { from: "Chandler", to: "Mary Theresa", value: 1 },
      { from: "Chandler", to: "Ginger", value: 2 },
      { from: "Chandler", to: "Joanna", value: 5 },
      { from: "Chandler", to: "Kathy", value: 7 },
      { from: "Chandler", to: "Mr Bing", value: 1 },
      { from: "Ross", to: "Joey", value: 3 },
      { from: "Ross", to: "Phoebe", value: 18 },
      { from: "Ross", to: "Carol", value: 10 },
      { from: "Ross", to: "Mrs Geller", value: 8 },
      { from: "Ross", to: "Aunt Lilian", value: 1 },
      { from: "Ross", to: "Mrs Bing", value: 3 },
      { from: "Ross", to: "Celia", value: 2 },
      { from: "Ross", to: "Julie", value: 6 },
      { from: "Ross", to: "Ben", value: 6 },
      { from: "Ross", to: "Mrs Green", value: 2 },
      { from: "Ross", to: "Chloe", value: 1 },
      { from: "Ross", to: "Bonnie", value: 4 },
      { from: "Ross", to: "Messy Girl (Cheryl)", value: 5 },
      { from: "Ross", to: "Emily", value: 12 },
      { from: "Ross", to: "Jill", value: 1 },
      { from: "Ross", to: "Elizabeth", value: 8 },
      { from: "Ross", to: "Aunt Millie", value: 2 },
      { from: "Ross", to: "Mona", value: 11 },
      { from: "Ross", to: "Emma", value: 7 },
      { from: "Ross", to: "Charlie", value: 10 },
      { from: "Joey", to: "Phoebe", value: 6 },
      { from: "Joey", to: "Janice", value: 1 },
      { from: "Joey", to: "Lorraine", value: 2 },
      { from: "Joey", to: "Melanie", value: 2 },
      { from: "Joey", to: "Erica", value: 2 },
      { from: "Joey", to: "Mrs Green", value: 1 },
      { from: "Joey", to: "Kate", value: 4 },
      { from: "Joey", to: "Lauren", value: 2 },
      { from: "Joey", to: "Estelle", value: 1 },
      { from: "Joey", to: "Kathy", value: 2 },
      { from: "Joey", to: "Emily", value: 4 },
      { from: "Joey", to: "Katie", value: 2 },
      { from: "Joey", to: "Janine", value: 9 },
      { from: "Joey", to: "Erin", value: 1 },
      { from: "Joey", to: "Cecilia", value: 3 },
      { from: "Joey", to: "Charlie", value: 3 },
      { from: "Phoebe", to: "David", value: 14 },
      { from: "Phoebe", to: "Roger", value: 1 },
      { from: "Phoebe", to: "Duncan", value: 1 },
      { from: "Phoebe", to: "Rob Dohnen", value: 2 },
      { from: "Phoebe", to: "Ryan", value: 5 },
      { from: "Phoebe", to: "Malcom", value: 1 },
      { from: "Phoebe", to: "Robert", value: 1 },
      { from: "Phoebe", to: "Sergei", value: 1 },
      { from: "Phoebe", to: "Vince", value: 2 },
      { from: "Phoebe", to: "Jason", value: 1 },
      { from: "Phoebe", to: "Rick", value: 2 },
      { from: "Phoebe", to: "Gunther", value: 1 },
      { from: "Phoebe", to: "Gary", value: 7 },
      { from: "Phoebe", to: "Jake", value: 2 },
      { from: "Phoebe", to: "Eric", value: 3 },
      { from: "Phoebe", to: "Mike", value: 18 },
      { from: "Carol", to: "Ben", value: 1 },
      { from: "Carol", to: "Susan", value: 1 },
      { from: "Mr Geller", to: "Mrs Geller", value: 3 },
      { from: "Frank", to: "Alice", value: 5 }
    ];

    chart.dataFields.fromName = "from";
    chart.dataFields.toName = "to";
    chart.dataFields.value = "value";

    chart.nodePadding = 0.5;
    chart.minNodeSize = 0.01;
    chart.startAngle = 80;
    chart.endAngle = chart.startAngle + 360;
    chart.sortBy = "value";
    chart.fontSize = 10;

    let nodeTemplate = chart.nodes.template;
    // nodeTemplate.readerTitle = "Click to show/hide or drag to rearrange";
    nodeTemplate.showSystemTooltip = true;
    nodeTemplate.propertyFields.fill = "color";
    nodeTemplate.tooltipText = "{name}'s kisses: {total}";

    // when rolled over the node, make all the links rolled-over
    nodeTemplate.events.on("over", function(event) {
      let node = event.target;
      node.outgoingDataItems.each(function(dataItem) {
        if (dataItem.toNode) {
          dataItem.link.isHover = true;
          dataItem.toNode.label.isHover = true;
        }
      });
      node.incomingDataItems.each(function(dataItem) {
        if (dataItem.fromNode) {
          dataItem.link.isHover = true;
          dataItem.fromNode.label.isHover = true;
        }
      });

      node.label.isHover = true;
    });

    // when rolled out from the node, make all the links rolled-out
    nodeTemplate.events.on("out", function(event) {
      let node = event.target;
      node.outgoingDataItems.each(function(dataItem) {
        if (dataItem.toNode) {
          dataItem.link.isHover = false;
          dataItem.toNode.label.isHover = false;
        }
      });
      node.incomingDataItems.each(function(dataItem) {
        if (dataItem.fromNode) {
          dataItem.link.isHover = false;
          dataItem.fromNode.label.isHover = false;
        }
      });

      node.label.isHover = false;
    });

    let label = nodeTemplate.label;
    label.relativeRotation = 90;
    label.fontSize = l_text_size;
    label.fontFamily = l_text_font;
    label.fill = am4core.color(l_text_color);
    label.disabled = false;

    label.fillOpacity = 0.4;
    let labelHS = label.states.create("hover");
    labelHS.properties.fillOpacity = 1;

    // nodeTemplate.clickable = false;
    // nodeTemplate.draggable = false;

    nodeTemplate.cursorOverStyle = am4core.MouseCursorStyle.pointer;

    // link template
    let linkTemplate = chart.links.template;
    linkTemplate.strokeOpacity = 0;
    linkTemplate.fillOpacity = linkOpacity;
    linkTemplate.colorMode = "gradient";
    // linkTemplate.middleLine.strokeWidth = 3;
    // linkTemplate.middleLine.strokeOpacity = 0.4;
    linkTemplate.tooltipText = "{fromName} & {toName}:{value.value}";

    let hoverState = linkTemplate.states.create("hover");
    hoverState.properties.fillOpacity = 0.7;
    hoverState.properties.strokeOpacity = 0.7;

    if (false) {
      let bullet = linkTemplate.bullets.push(new am4charts.CircleBullet());
      bullet.fillOpacity = 1;
      bullet.circle.radius = 5;
      bullet.locationX = 0.5;

      // create animations
      chart.events.on("ready", function() {
        for (var i = 0; i < chart.links.length; i++) {
          let link = chart.links.getIndex(i);
          let bullet = link.bullets.getIndex(0);

          animateBullet(bullet);
        }
      });

      function animateBullet(bullet) {
        let duration = 3000 * Math.random() + 2000;
        let animation = bullet.animate(
          [{ property: "locationX", from: 0, to: 1 }],
          duration
        );
        animation.events.on("animationended", function(event) {
          animateBullet(event.target.object);
        });
      }
    }

    $("[aria-labelledby$=title]").hide();
  };

  // 下载
  downloadButton = type => {};

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      width,
      height,
      columns,
      x_label,
      y_label,
      plot_data,
      cloudFile,
      submitTxt,
      project_id,
      dataSource,
      submitState,
      sample_path,
      uploadState,
      isFontweight,
      plot_file_path,
      ...other
    } = this.state;
    return other;
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.common_plot, {
      // handleFetchPostJson(api.arc, {
      plot_name: "TDBarPlot",
      data_file: plot_file_path,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState(
            {
              tab: 1,
              ...data.plot_data,
              project_id: data.project_id
            },
            () => {
              // this.echartsFn();
            }
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "barDiagram3D",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = value => {
    const { project_id, plot_data } = this.state;
    if (!project_id) return;
    handleFetchPut(api.common_plot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          if (!plot_data.length) return;
          // this.echartsFn();
          history.replace(location.pathname);
          sessionStorage.setItem("barDiagram3D", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      columns,
      dataSource,

      depth,
      chartWidth,
      chartColor,
      chartHeight,
      chartStyleArr,

      l_text_font,
      l_text_size,
      l_text_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              title="动感和弦图"
              helpTitle="查看帮助"
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  position: "fixed",
                  top: 175,
                  right: 515,
                  zIndex: 1
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <div
                id="pc-img-box-diagram"
                className="pc-img-box-diagram"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  // minHeight: 480,
                  height: "calc(100% - 60px)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
            />
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ChartColorsComponent
                    labelName="图表颜色"
                    selectValue={chartColor}
                    colorArrIcon={heatMapColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "chartColor", "chartSet")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20
                    }}
                    chartColorsBox={{
                      paddingLeft: 25
                    }}
                  />

                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartStyleArr}
                    checkboxChartChange={(value, index) =>
                      this.multiChange(value, index, "chartStyle")
                    }
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    checkedStyle={{
                      marginLeft: 20
                    }}
                    checkboxStyle={{
                      marginBottom: 20
                    }}
                    checkedContainer={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                  />
                  <WidthHeightComponent
                    leftValue={chartWidth}
                    rightValue={chartHeight}
                    inputChange={this.sliderChange}
                  />

                  <NodeSizeInput
                    iconType="symbol"
                    labelName="图形深度"
                    iconLeft="icon-flat"
                    iconRight="icon-solid"
                    sliderValue={Number(depth)}
                    sliderChange={value =>
                      this.sliderChange(value, "depth", "slider")
                    }
                    inputValue={depth}
                    inputChange={e =>
                      this.sliderChange(e.target.value, "depth", "input")
                    }
                    nodeSizeStyle={{
                      marginTop: 25
                    }}
                    radioStyle={{
                      display: "none"
                    }}
                    nodeSizeWrap={{
                      marginTop: -7
                    }}
                  /> */}
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ThemeSetComponent
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="theme-set-color"
                    inputChange={e =>
                      this.sliderChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 20,
                      marginLeft: -5
                    }}
                    inputStyle={{
                      width: 230
                    }}
                    selectFontStyle={{
                      width: 155
                    }}
                    colorTemplateStyle={{
                      width: 230
                    }}
                  /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
