import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Tabs } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, fontSizeStaticArr } from "../../utils/utils";

import cloudApi from "../../fetch/newCloudPlot";

import {
  SelectNode,
  RelationModal,
  SelectComponent,
  TooltipComponent,
  SingleCheckbox,
  InteractionTabs,
  UploadFileList,
  CloudTitleComponent,
  CustomColorComponent,
  SelectBgComponent,
  SliderIconComponent,
  FontSizeComponent,
  SelectAndColorComponent,
  MultiCheckedIconOtherComponent,
} from "../common/plotCommon/PlotComponent";
import {
  valueRgbArr,
  InputAddonComponent,
  SelectIconColumnStyle,
  MultiCheckboxComponent,
} from "../common/analysisCommon/FormComponent";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  discreateColorSpecies,
  vennDiscreteColorSet,
} from "./../../utils/colorsSet";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";
import "./../../utils/canvas2svg";
import "../../utils/jvenn";
import "./../../style/diffVenn.less";
const { Panel } = Collapse;
const { TabPane } = Tabs;

const flowerPetalArr = ["5", "10", "15", "20", "30", "40", "50", "60", "70"];
const chartStyle = {
  0: "gridBool",
  1: "numberBool",
};

const chartSet = {
  color_name1: "Classic", //图表颜色
  flowerWidth: "10", //花瓣宽度
  center_color: "rgb(241, 43, 11)", //中心颜色
  opacity: 0.5, //透明度填充

  color_name2: "NPG",

  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000",

  displayMode: "classic",
  selected: [true, false],
  chartBg: "#53a9ff",
  dotBg: "#FF8600",
  checkedArr: [
    {
      txt: "添加网络线",
      checked: false,
    },
    {
      txt: "显示数值",
      checked: false,
    },
  ],
  gridBool: false,
  numberBool: false,
};
const familyArr = [
  {
    name: "Arial",
    value: "Arial",
  },
  {
    name: "Times New Roman",
    value: "Times New Roman",
  },
  {
    name: "Calibri",
    value: "Calibri",
  },
  {
    name: "verdana",
    value: "verdana",
  },
  {
    name: "宋体",
    value: "宋体",
  },
  {
    name: "仿宋",
    value: "仿宋",
  },
  {
    name: "楷体",
    value: "楷体",
  },
  {
    name: "黑体",
    value: "黑体",
  },
];
const classSet = {
  family: "Arial",
  size: "13",
  sample: "",
  sampleBg: "",
  sample_color: "",
  sampleBg_color: "",
};

const labelSet = {
  class_family: "Arial",
  class_size: "12",
  class_color: "#000000",
  number_family: "Arial",
  number_size: "12",
  number_color: "#000000",
  center_family: "Arial",
  center_size: "12",
  center_color1: "#FFFFFF",
  labelSelect: [
    {
      checked: true,
    },
    {
      checked: true,
    },
    {
      checked: true,
    },
  ],
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000",
};

const xAxisSet = {
  x_title: "",
  x_title_font: "Arial",
  x_title_size: "12",
  x_text_size: "12",
  x_text_font: "Arial",
  x_text_rotate: "0",
  x_title_color: "#333333",
  x_text_color: "#000000",
};
const yAxisSet = {
  y_title: "",
  y_title_font: "Arial",
  y_title_size: "12",
  y_text_size: "12",
  y_text_font: "Arial",
  y_title_color: "#333333",
  y_text_color: "#000000",
};

const axisDis = 5;
const topWidthDis = 20;
const topHeightDis = 30;
const dis = 5;
const bottomWidthDis = 10;
const bottomHeightDis = 10;
const padding = {
  top: 10,
  bottom: 20,
  left: 20,
  right: 20,
};
const showText = {
  TRUE: true,
  FALSE: false,
};

const showTextReverse = {
  true: "TRUE",
  false: "FALSE",
};

const iconSelectedArr = [
  {
    icon: "icon-g_venn_diagram",
    iconActive: "icon-venn_diagram",
    value: "classic",
    title: "经典韦恩图",
  },
  {
    icon: "icon-g_sawtooth",
    iconActive: "icon-sawtooth",
    value: "edwards",
    title: "齿轮韦恩图",
  },
];

const nameObj = {
  venn: "venn_data",
  flower: "flower_data",
  difference: "barSample",
};

export default class DiffVenn extends Component {
  state = {
    tab: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    columns: [],
    dataSource: [],
    upFileList: [],
    inputFileList: [],
    downloadUrl: {},

    tabChartKey: "1",

    ...labelSet,
    ...chartSet,
    ...classSet,
    ...themeSet,

    ...xAxisSet,

    ...yAxisSet,

    selectArr: [],
    colors: [],
    labelColors: [],
    show_node_label: true,
    show_number_label: true,
    show_center_label: true,
  };

  componentDidMount() {
    this.container = document.querySelector(".ant-tabs-content");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("DiffVenn")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("DiffVenn")),
        },
        () => {
          if (this.state.tabChartKey === "1") {
            this.drawFlower();
          } else if (this.state.tabChartKey === "2") {
            this.vennFn();
          } else {
            this.originDraw();
          }
        }
      );
    } else {
      this.sampleFn("default");
    }

    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    sessionStorage.removeItem("DiffVenn");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.DiffVenn)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            let selectArr = [];
            data.plot_data.venn_data.forEach((item) => {
              selectArr.push(item.name);
            });
            let barCircle = [];
            data.plot_data.barCircle.forEach((item, index) => {
              barCircle.push({
                value: item.value,
                circle: [],
              });
              item.circle.forEach((val, i) => {
                barCircle[index].circle[i] = {
                  childrenIndex: i,
                  index,
                  subValue: val,
                };
              });
            });
            let upFileList = [];
            var arr = data.input.data_path;
            for (var item of arr) {
              let fileShow = item.split("/");
              upFileList.push(fileShow.slice(-1).toString());
            }

            obj = {
              barCircle,
              selectArr,
              upFileList,
              inputFileList: data.input.data_path,
              sample: selectArr[0],
              sampleBg: selectArr[0],
              width: this.container.offsetWidth,
              height: this.container.offsetHeight,
              flower_data: data.plot_data.flower_data,
              flower_center: data.plot_data.flower_center,
              venn_data: data.plot_data.venn_data,
              barSample: data.plot_data.barSample,
              sample_color: vennDiscreteColorSet.AAAS[0],
              sampleBg_color: vennDiscreteColorSet.AAAS[0],
              colors: [...vennDiscreteColorSet.AAAS],
              labelColors: [...vennDiscreteColorSet.AAAS],
            };
          }
          obj.submitState = 0;
          this.setState(obj, () => {
            if (data.code === 2000 && type === "default") {
              this.drawFlower();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { loading, inputFileList, tabChartKey } = this.state;
    if (loading) {
      return;
    } else if (!inputFileList.length) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 2,
    });
    handleFetchPostJson(cloudApi.DiffVenn, {
      input: inputFileList,
      plot_param: {
        ...this.saveArg(),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          let obj = {};
          let selectArr = [];
          data.plot_data.venn_data.forEach((item) => {
            selectArr.push(item.name);
          });
          let barCircle = [];
          data.plot_data.barCircle.forEach((item, index) => {
            barCircle.push({
              value: item.value,
              circle: [],
            });
            item.circle.forEach((val, i) => {
              barCircle[index].circle[i] = {
                childrenIndex: i,
                index,
                subValue: val,
              };
            });
          });

          obj = {
            barCircle,
            selectArr,
            updateState: 2,
            flower_data: data.plot_data.flower_data,
            flower_center: data.plot_data.flower_center,
            venn_data: data.plot_data.venn_data,
            barSample: data.plot_data.barSample,
            submitState: 1,
            tab: 1,
            project_id: data.project_id,
          };
          this.setState(obj, () => {
            if (data.code === 2000) {
              if (tabChartKey === "1") {
                this.flowerUpdate();
              } else if (tabChartKey === "2") {
                this.vennFn();
              } else {
                this.updateDraw();
              }
            }
          });
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("DiffVenn", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch((err) => {
        message.error("至少需要两个比较组别数据！");
        this.setState({
          submitState: 0,
          loading: false,
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    let params = this.saveArg();
    handleFetchPut(cloudApi.DiffVenn, {
      project_id: project_id,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("DiffVenn", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          updateState: 2,
          loading: false,
          updateTxt: "更新绘图",
        });
        message.error("更新失败！");
      });
  };
  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.DiffVenn}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              ...data.plot_param,
              width: this.container.offsetWidth,
              height: this.container.offsetHeight,

              // plotImg:
              //   data.plot_data.png.preview + "?random=" + new Date().getTime(),
            },
            () => {
              sessionStorage.setItem("DiffVenn", JSON.stringify(this.state));
              this.drawFlower();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-flower-center-color",
          "chartSet",
          "center_color"
        );
      });
    }
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-flower-chart-color",
          "chartSet",
          "chartBg"
        );
      });
    }
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-chart-dot-color",
          "chartSet",
          "dotBg"
        );
      });
    }
    if (key.includes("subjectSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-main-title-color",
          "subjectSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-labelSet-color",
          "labelSet",
          "class_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-label-number-color",
          "labelSet",
          "number_color"
        );
      });
    }
    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-label-centet-color1",
          "labelSet",
          "center_color1"
        );
      });
    }
    if (key.includes("classSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-classSet-sample",
          "classSet",
          "sample_color"
        );
      });
    }
    if (key.includes("classSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-classSet-sampleBg",
          "chartSet",
          "sampleBg_color"
        );
      });
    }
    if (key.includes("xSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-x-title-color",
          "xSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("xSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-xset-color", "xSet", "x_text_color");
      });
    }
    if (key.includes("ySet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-y-title-color",
          "ySet",
          "y_title_color"
        );
      });
    }
    if (key.includes("ySet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-yset-color", "ySet", "y_text_color");
      });
    }
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    let obj = {};
    const { barCircle, checkedArr } = this.state;
    obj[chartStyle[index]] = value;
    checkedArr[index].checked = value;
    this.setState(
      {
        ...obj,
        checkedArr,
      },
      () => {
        if (!barCircle.length) return;
        if (index) {
          d3.selectAll(".bar-rect-g text").attr(
            "visibility",
            this.state.numberBool ? "visible" : "hidden"
          );
        } else {
          d3.selectAll(".bar-xaxis-grid").attr(
            "visibility",
            this.state.gridBool ? "visible" : "hidden"
          );
          d3.selectAll(".bar-yaxis-grid").attr(
            "visibility",
            this.state.gridBool ? "visible" : "hidden"
          );
        }
      }
    );
  };

  bindColpickMethods = (type, obj_name, name) => {
    console.log(type, obj_name, name);
    const obj = this.state;
    let {
      selectArr,
      colors,
      labelColors,
      sample,
      sampleBg,
      venn_data,
      flower_data,
      barCircle,
      tabChartKey,
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }
        let vennClass = {};
        if (this.state.tabChartKey === "2") {
          let index = selectArr.indexOf(
            name === "sample_color" ? this.state.sample : this.state.sampleBg
          );
          if (name === "sample_color") {
            labelColors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
            vennClass = { labelColors };
          } else if (name === "sampleBg_color") {
            colors[index] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
            vennClass = { colors };
          }
        }
        this.setState(
          {
            ...vennClass,
            [name]: "#" + hex,
          },
          () => {
            if (venn_data.length && this.state.tabChartKey === "2") {
              this.vennFn();
            } else if (flower_data.length && this.state.tabChartKey === "1") {
              this.flowerUpdate();
            } else if (barCircle.length && this.state.tabChartKey === "3") {
              this.updateDraw();
            }
          }
        );
        $(el).colpickHide();
      },
    });
  };

  // 绘图导出或打印文件
  exportFile = (type) => {
    const {
      width,
      height,
      barCircle,
      venn_data,
      flower_data,
      chartSet,
      plot_mode,
      tabChartKey,
    } = this.state;
    if (
      (tabChartKey === "1" && !venn_data.length) ||
      (tabChartKey === "2" && !flower_data.length) ||
      (tabChartKey === "3" && !barCircle.length)
    ) {
      message.error("暂无数据！");
      return;
    }
    if (tabChartKey === "2") {
      if (type === "png") {
        $("#venn-container-format-png").click();
      } else {
        $("#venn-container-format-svg").click();
      }
    } else {
      let svg = document.querySelector(
        `#${tabChartKey === "1" ? "svg" : "svg-express"}`
      );
      let xml = new XMLSerializer().serializeToString(svg);
      handleFetchPostJson("transformer/svg", {
        source: xml,
        prefix: tabChartKey === "1" ? "1" : "3",
        type: type,
        size: [width, height],
      })
        .then((res) => {
          if (res.data.errMsg === "ok") {
            window.location.href = res.data.file_url;
          } else {
            message.error("下载失败！");
          }
        })
        .catch((err) => {
          message.error("下载失败！");
        });
    }
  };
  selectChange = (value, name, type) => {
    console.log(value, name, type);
    let { flower_data, venn_data, barCircle, tabChartKey, selectArr, colors } =
      this.state;
    let obj = {};
    if (
      name === "show_center_label" ||
      name === "show_number_label" ||
      name === "show_node_label"
    ) {
      obj[name] = value;
      // obj[name] = showTextReverse[value];
    } else if (name === "color_name2") {
      obj[name] = value;
      obj.colors = [...vennDiscreteColorSet[value]];
    } else if (name === "sample") {
      let index = selectArr.indexOf(value);
      obj = {
        [name]: value,
        sample_color: colors[index],
      };
    } else if (name === "sampleBg") {
      let index = selectArr.indexOf(value);
      obj = {
        [name]: value,
        sampleBg_color: colors[index],
      };
    } else {
      obj[name] = value;
    }

    this.setState(
      {
        ...obj,
      },
      () => {
        if (flower_data.length && tabChartKey === "1") {
          this.flowerUpdate();
        } else if (venn_data.length && tabChartKey === "2") {
          this.vennFn();
        } else if (barCircle.length && tabChartKey === "3") {
          this.updateDraw();
        }
      }
    );
  };

  selectClick = (index) => {
    let { chartSet, venn_data } = this.state;
    if (!venn_data.length) return;
    chartSet.selected.forEach((item, i) => {
      chartSet.selected[i] = false;
    });
    chartSet.selected[index] = true;
    chartSet.displayMode = index ? "edwards" : "classic";
    this.setState(
      {
        chartSet,
      },
      () => {
        if (venn_data.length) this.vennFn();
      }
    );
  };

  callBackFile = (obj, type, index) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        // [`plot_file_path${number}`]: obj.file_save_path,
      });

      if (index == 0) {
        let filePathArr = obj.file_save_path.split("/");
        let upFileList = [...this.state.upFileList];
        let inputFileList = [...this.state.inputFileList];
        upFileList.push(filePathArr.slice(-1).toString());
        inputFileList.push(obj.file_save_path);
        this.setState({
          //   dataSource: obj.data,
          //   columns: obj.columns,
          upFileList,
          inputFileList,
        });
      }
    }
  };

  deleteClick = (index) => {
    let upFileList = [...this.state.upFileList];
    let inputFileList = [...this.state.inputFileList];
    upFileList.splice(index, 1);
    inputFileList.splice(index, 1);
    this.setState({
      upFileList,
      inputFileList,
    });
  };

  sliderChange = (value) => {
    let { flower_data } = this.state;
    this.setState(
      {
        opacity: value,
      },
      () => {
        if (flower_data.length) this.flowerUpdate();
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      width,
      height,

      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      geneColumns,
      geneDataSource,
      plotlayoutArr,
      downloadUrl,
      project_id,
      updateTxt,
      tableVisible,
      groupColumns,
      groupDataSource,
      uploadState1,
      activeKey,

      ...other
    } = this.state;
    return {
      ...other,
    };
  };

  tabChange = (key) => {
    this.setState({
      tabChartKey: key,
    });

    if (key === "1") {
      if (d3.select("#flower-container svg").empty()) {
        this.drawFlower();
      } else {
        this.flowerUpdate();
      }
    } else if (key === "2") {
      this.vennFn();
    } else {
      if (d3.select("#difference-container svg").empty()) {
        this.originDraw();
      } else {
        this.updateDraw();
      }
    }
  };

  // 花瓣图
  drawFlower = () => {
    let {
      width,
      height,
      center_color,
      opacity,
      labelSelect,
      center_size,
      center_family,
      center_color1,
      // chartSet,
      // labelSet,
      flower_data,
      flower_center,
    } = this.state;
    if (!flower_data.length) return;

    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("id", "svg")
      .attr("width", "100%")
      .attr("height", "100%");

    svg
      .append("g")
      .attr("class", "t-title-flower")
      .append("text")
      .attr("text-anchor", "middle");

    let g = svg
      .append("g")
      .attr("class", "g-flower")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`);

    this.flowerUpdate();

    svg
      .append("g")
      .attr("class", "circle")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`)
      .append("circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38))
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text(flower_center)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);

    this.mouseFn();
  };

  // 花瓣图
  flowerUpdate = () => {
    let {
      width,
      height,
      main_title,
      main_title_size,
      main_title_color,
      main_title_font,
      flowerWidth,
      color_name1,
      number_size,
      number_family,
      number_color,
      labelSelect,
      class_size,
      class_family,
      class_color,
      center_color,
      opacity,
      center_color1,
      center_size,
      center_family,
      // chartSet,
      // themeSet,
      // labelSet,
      flower_data,
      flower_center,
      show_node_label,
      show_number_label,
      show_center_label,
    } = this.state;
    if (!flower_data.length) return;

    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );

    d3.select(".t-title-flower text")
      .text(main_title)
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", main_title_size)
      .attr("fill", main_title_color)
      .attr("font-family", main_title_font);

    let update = d3
      .select(".g-flower")
      .selectAll(".g-subflower")
      .data(flower_data)
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    let enter = update.enter();
    let exit = update.exit();

    update
      .selectAll(".g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", flowerWidth)
      .attr("fill", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", show_number_label ? "visible" : "hidden")
      .attr("dy", 2);

    update
      .selectAll(".g-textgroup-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", show_node_label ? "visible" : "hidden")
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    let entered = enter
      .append("g")
      .attr("class", "g-subflower")
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    entered
      .append("ellipse")
      .attr("class", "g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", flowerWidth)
      .attr("fill", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("stroke-opacity", 0.4);

    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return flower_data[i].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", show_number_label ? "visible" : "hidden")
      .attr("dy", 2);
    entered
      .append("text")
      .attr("class", "g-textgroup-subflower")
      .text((d, i) => {
        return flower_data[i].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", show_node_label ? "visible" : "hidden")
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    exit.remove();

    d3.select(".circle").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".circle circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38))
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", show_center_label ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text(flower_center)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("visibility", show_center_label ? "visible" : "hidden")
      .attr("dy", 3);
    this.mouseFn();
    this.updateFn();
  };

  mouseFn = () => {
    d3.selectAll(".g-ellipse-subflower, .g-textsample-subflower")
      .on("mouseover", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
        d3.select(this.parentNode).attr("opacity", 1);
      })
      .on("mouseout", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });

    d3.select(".circle")
      .on("mouseover", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
      })
      .on("mouseout", function (d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
  };

  //绘图venn
  vennFn = () => {
    const {
      // chartSet,
      // classSet,
      // themeSet,
      colors,
      labelColors,
      color_name2,
      venn_data,
      displayMode,
      main_title,
      main_title_size,
      main_title_font,
      main_title_color,
      family,
      size,
    } = this.state;
    if (!venn_data.length) return;
    var _this = this;

    $("#venn-container").jvenn({
      displayMode,
      displayStat: false,
      displaySwitch: false,
      shortNumber: false,
      title: main_title,
      titleSize: main_title_size + "px",
      titleFamily: main_title_font,
      titleColor: main_title_color,
      fontSize: size + "px",
      color: "#333",
      fontFamily: family,
      classFontSize: size + "px",
      classFontFamily: family,
      exporting: true,
      colors,
      labelColors,
      series: venn_data,
      fnClickCallback: function () {
        var value = "";
        this.list.forEach((val) => {
          value += val + "\n";
        });
        _this.list = this.list;
        _this.setState({
          vennValue: value,
        });
      },
    });
    $("#venn-container-module-export").css("visibility", "hidden");

    this.updateFn();
  };

  // 绘制upset图
  originDraw = () => {
    let svg = d3
      .select("#difference-container")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-express")
      .attr("id", "svg-express");

    // 主标题
    let themeTitle = svg.append("g").append("text").attr("class", "theme");

    // Y轴标题
    let yTitle = svg.append("g").append("text").attr("class", "y-title");

    // X轴标题
    let xTitle = svg.append("g").append("text").attr("class", "x-title");

    // 上部柱状图X轴
    let xAxisCall = svg.append("g").attr("class", "bar-xaxis");
    // 上部柱状图Y轴
    let yAxisCall = svg.append("g").attr("class", "bar-yaxis");
    // 上部柱状图
    let barRectBox = svg.append("g").attr("class", "bar-rect-box");

    // 底部间隔条形图
    let bottomRect = svg.append("g").attr("class", "bottom-rect");
    // 灰色圆圈
    let circleBox = svg.append("g").attr("class", "circle-box");
    // 连线
    let line = svg.append("g").attr("class", "line-box");
    // 高亮圆圈
    let circleLightBox = svg.append("g").attr("class", "circle-highlight-box");
    // 样品名
    let sample = svg.append("g").attr("class", "sample-box").attr("opacity", 0);

    // 底部左侧条形图
    let vRectBox = svg.append("g").attr("class", "v-g");
    // 底部左侧条形图X轴
    let vxAxisCall = svg.append("g").attr("class", "v-xaxis");

    this.updateDraw();
  };

  // 更新绘图
  updateDraw = () => {
    let {
      width,
      height,
      barCircle,
      barSample,

      xAxisSet,
      x_text_size,
      x_text_font,
      x_text_color,
      y_text_size,
      y_text_font,
      y_text_color,
      yAxisSet,
    } = this.state;
    width = width - 50;
    height = height - 50;
    this.themeFn();
    this.yAxisFn();
    this.xAxisFn();

    this.topHeight = parseInt(
      ((height -
        axisDis -
        axisDis -
        topHeightDis -
        padding.top -
        padding.bottom -
        this.themeHeight -
        this.xTitleHeight) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );

    this.bottomHeight =
      height -
      axisDis -
      axisDis -
      padding.top -
      padding.bottom -
      this.themeHeight -
      this.xTitleHeight -
      this.topHeight;

    this.sampleNameFn();

    this.rightWidth = parseInt(
      ((width - padding.left - padding.right - this.sampleWidth - topWidthDis) *
        barCircle.length) /
        (barCircle.length + barSample.length)
    );

    this.leftWidth =
      width - padding.left - padding.right - this.sampleWidth - this.rightWidth;

    let lMinX = d3.min(barSample, (d) => d.value);
    let lMaxX = d3.max(barSample, (d) => d.value);
    let lMedian = d3.median([0, lMaxX], (d) => d);

    this.vxScale = d3
      .scaleLinear()
      .domain([lMaxX, 0])
      .range([0, this.leftWidth - topWidthDis - bottomWidthDis]);

    let vxAxis = d3
      .axisBottom(this.vxScale)
      .ticks(3)
      .tickValues([0, lMedian, lMaxX]);

    d3.select(".v-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + bottomWidthDis}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          bottomHeightDis -
          axisDis
        })`
      )
      .call(vxAxis);

    this.r =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 > 5
        ? 5
        : (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2;

    this.dif =
      (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 - this.r;

    let topMinY = d3.min(barCircle, (d) => d.value);
    let topMaxY = d3.max(barCircle, (d) => d.value);
    let yDomain = [0, topMaxY + topMaxY * 0.1];

    this.xScale = d3
      .scaleLinear()
      .domain([0, barCircle.length * 2])
      .range([0, this.rightWidth]);

    this.yScale = d3.scaleLinear().domain(yDomain).range([this.topHeight, 0]);

    let xAxisBar = d3.axisBottom(this.xScale).tickSizeOuter(-this.topHeight);

    let yAxisBar = d3.axisLeft(this.yScale).tickSizeOuter(-this.rightWidth);

    d3.select(".bar-xaxis")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth + this.sampleWidth}, ${
          this.topHeight + padding.top + axisDis + this.themeHeight
        })`
      )
      .call(xAxisBar);
    d3.select(".bar-xaxis").selectAll("g text").attr("opacity", 0);
    d3.select(".bar-xaxis").selectAll("g line").attr("opacity", 0);

    d3.select(".bar-yaxis")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth + this.sampleWidth}, ${
          padding.top + this.themeHeight + axisDis
        })`
      )
      .call(yAxisBar);

    this.topBar();
    this.gridXY();
    this.leftBarFn();
    this.bottomBar();
    this.bottomCircle();
    this.lineFn();
    this.bottomHighlightCircle();
    this.mouseDifferenceFn();

    d3.select(".theme")
      .attr(
        "transform",
        `translate(${
          padding.left + this.sampleWidth + this.leftWidth + this.rightWidth / 2
        }, ${this.themeHeight + padding.top})`
      )
      .attr("opacity", 1);

    d3.select(".y-title")
      .attr(
        "transform",
        `translate(${
          width -
          d3.select(".bar-yaxis").node().getBBox().width -
          this.yTitleHeight -
          padding.right
        }, ${
          padding.top + this.themeHeight + axisDis + this.topHeight / 2
        }) rotate(-90)`
      )
      .attr("opacity", 1);

    d3.select(".x-title")
      .attr(
        "transform",
        `translate(${
          padding.left + bottomWidthDis / 2 + (this.leftWidth - topWidthDis) / 2
        }, ${height - padding.bottom})`
      )
      .attr("opacity", 1);

    d3.select(".sample-box")
      .attr(
        "transform",
        `translate(${padding.left + this.leftWidth - 5}, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .attr("opacity", 1);

    d3.selectAll(".v-xaxis text")
      .attr("font-size", x_text_size)
      .attr("font-family", x_text_font)
      .attr("fill", x_text_color);

    d3.selectAll(".bar-yaxis text")
      .attr("font-size", y_text_size)
      .attr("font-family", y_text_font)
      .attr("fill", y_text_color);

    this.updateFn();
  };
  // 网格线X轴、网格线Y轴
  gridXY = () => {
    let { chartSet, checkedArr } = this.state;
    d3.selectAll(".bar-xaxis-grid").remove();
    d3.selectAll(".bar-yaxis-grid").remove();
    // 网格线X轴
    d3.selectAll(".bar-xaxis .tick")
      .append("line")
      .attr("class", "bar-xaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", 0)
      .attr("y2", -this.topHeight)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");

    // 网格线Y轴
    d3.selectAll(".bar-yaxis .tick")
      .append("line")
      .attr("class", "bar-yaxis-grid")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", this.rightWidth)
      .attr("y2", 0)
      .attr("stroke", "rgba(0, 0, 0, 0.2)")
      .attr("stroke-width", 1)
      .attr("visibility", checkedArr[0].checked ? "visible" : "hidden")
      .style("stroke-dasharray", "5 5");
  };

  // 主标题
  themeFn = () => {
    const {
      themeSet,
      main_title,
      main_title_size,
      main_title_font,
      main_title_color,
    } = this.state;
    d3.select(".theme")
      .text(main_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("font-size", main_title_size)
      .attr("font-family", main_title_font)
      .attr("fill", main_title_color);

    this.themeHeight = d3.select(".theme").node().getBBox().height;
  };

  // Y轴标题
  yAxisFn = () => {
    const { yAxisSet, y_title, y_title_size, y_title_color, y_title_font } =
      this.state;
    d3.select(".y-title")
      .text(y_title)
      .attr("opaction", 0)
      .attr("dominant-baseline", "middle")
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color);

    this.yTitleHeight = d3.select(".y-title").node().getBBox().height;
  };

  // X轴标题
  xAxisFn = () => {
    const { xAxisSet, x_title, x_title_size, x_title_font, x_title_color } =
      this.state;
    d3.select(".x-title")
      .text(x_title)
      .attr("opacity", 0)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("font-size", x_title_size)
      .attr("font-family", x_title_font)
      .attr("fill", x_title_color);

    this.xTitleHeight = d3.select(".x-title").node().getBBox().height + 10;
  };

  // 样品名称
  sampleNameFn = () => {
    const { barSample, yAxisSet, y_title_size, y_title_font, y_title_color } =
      this.state;
    let sampleUpdate = d3
      .select(".sample-box")
      .selectAll("text")
      .data(barSample)
      .text((d) => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("dominant-baseline", "central");

    let sampleEnter = sampleUpdate.enter();
    let sampleExit = sampleUpdate.exit();
    sampleEnter
      .append("text")
      .attr("class", "text")
      .text((d) => d.name)
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
          ((this.bottomHeight - bottomHeightDis) / barSample.length / 2)
        );
      })
      .attr("dy", (this.bottomHeight - bottomHeightDis) / barSample.length / 2)
      .attr("font-size", y_title_size)
      .attr("font-family", y_title_font)
      .attr("fill", y_title_color)
      .attr("dominant-baseline", "central");
    sampleExit.remove();

    this.sampleWidth = d3.select(".sample-box").node().getBBox().width;
  };

  // 上部柱状图
  topBar = () => {
    const { barCircle, chartSet, chartBg, numberBool } = this.state;
    let barRectUpdate = d3
      .select(".bar-rect-box")
      .selectAll(".bar-rect-g")
      .data(barCircle)
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });

    let barRectEnter = barRectUpdate.enter();
    let barRectExit = barRectUpdate.exit();
    barRectUpdate
      .select(".bar-rect")
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });

    barRectUpdate
      .select(".bar-text")
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("font-size", 12)
      .attr("fill", "#666")
      .attr("visibility", numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    let barRectEnterEnd = barRectEnter
      .append("g")
      .attr("class", "bar-rect-g")
      .attr("transform", (d, i) => {
        return `translate(${
          this.xScale(2 * i + 1) +
          this.leftWidth +
          this.sampleWidth +
          padding.left -
          this.rightWidth / (barCircle.length * 2 * 2)
        }, 0)`;
      });
    barRectEnterEnd
      .append("rect")
      .attr("class", (d, i) => {
        return `bar-rect bar-rect${i}`;
      })
      .attr("width", this.rightWidth / (barCircle.length * 2))
      .attr("height", (d) => {
        return this.topHeight - this.yScale(d.value);
      })
      .attr("fill", chartBg)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      });
    barRectEnterEnd
      .append("text")
      .attr("class", (d, i) => {
        return `bar-text bar-text${i}`;
      })
      .text((d) => d.value)
      .attr("x", this.rightWidth / (barCircle.length * 2) / 2)
      .attr("y", (d) => {
        return padding.top + this.themeHeight + axisDis + this.yScale(d.value);
      })
      .attr("fill", "#666")
      .attr("font-size", 12)
      .attr("visibility", numberBool ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "ideographic");

    barRectExit.remove();
  };

  // 底部左侧条形图
  leftBarFn = () => {
    let { height, barSample, chartSet, chartBg } = this.state;
    height = height - 50;
    d3.select(".v-g").attr(
      "transform",
      `translate(${padding.left + bottomWidthDis}, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let vUpdate = d3
      .select(".v-g")
      .selectAll(".v-rect")
      .data(barSample)
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartBg)
      .attr("x", (d) => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    let vEnter = vUpdate.enter();
    let vExit = vUpdate.exit();

    vEnter
      .append("rect")
      .attr("class", (d, i) => `v-rect v-rect${i}`)
      .attr("width", (d) => {
        return (
          this.leftWidth - topWidthDis - bottomWidthDis - this.vxScale(d.value)
        );
      })
      .attr("height", (d) => {
        return (this.bottomHeight - bottomHeightDis) / barSample.length / 2;
      })
      .attr("fill", chartBg)
      .attr("x", (d) => {
        return this.vxScale(d.value);
      })
      .attr("y", (d, i) => {
        return (
          -(2 * i + 1) *
            ((this.bottomHeight - bottomHeightDis) / barSample.length / 2) +
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2
        );
      });
    vExit.remove();
  };

  // 底部间隔
  bottomBar = () => {
    let { height, barSample } = this.state;
    height = height - 50;
    d3.select(".bottom-rect").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );
    let bottomRectUpdate = d3
      .select(".bottom-rect")
      .selectAll("rect")
      .data(barSample)
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "rgba(204, 204, 204, 0.3)" : "#fff";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    let bottomRectEnter = bottomRectUpdate.enter();
    let bottomRectExit = bottomRectUpdate.exit();
    bottomRectEnter
      .append("rect")
      .attr("class", "rect")
      .attr("x", padding.left + this.leftWidth + this.sampleWidth)
      .attr("y", (d, i) => {
        return (
          -i * ((this.bottomHeight - bottomHeightDis) / barSample.length) -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        );
      })
      .attr("fill", (d, i) => {
        return i % 2 ? "#fff" : "rgba(204, 204, 204, 0.3)";
      })
      .attr("width", this.rightWidth)
      .attr("height", (this.bottomHeight - bottomHeightDis) / barSample.length);

    bottomRectExit.remove();
  };

  // 底部圆点
  bottomCircle = () => {
    let { height, barSample, barCircle } = this.state;
    height = height - 50;
    d3.select(".circle-box").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let circleBoxUpdate = d3
      .select(".circle-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 0);
      })
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();

    circleEnter
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //    +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleExit.remove();

    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();

    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) =>
        d.circle.filter((item, index) => Number(item.subValue) === 0)
      )
      .enter()
      .append("circle")
      .attr("class", "circle")
      .attr("fill", "rgba(204, 204, 204, 0.5)")
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });

    circleBoxExit.remove();
  };

  // 底部连线
  lineFn = () => {
    let { height, barSample, barCircle, chartSet, dotBg } = this.state;
    height = height - 50;
    let lineUpdate = d3
      .select(".line-box")
      .attr(
        "transform",
        `translate(0, ${
          height +
          dis -
          padding.bottom -
          this.xTitleHeight -
          axisDis -
          bottomHeightDis -
          (this.bottomHeight - bottomHeightDis) / barSample.length / 2
        })`
      )
      .selectAll(".line-column")
      .data(barCircle);

    let lineChild = lineUpdate
      .selectAll("line")
      .data((d) => {
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif,
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    let lineChildEnter = lineChild.enter();
    let lineChildExit = lineChild.exit();
    lineChildEnter
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineChildExit.remove();
    let lineEnter = lineUpdate.enter();
    let lineExit = lineUpdate.exit();
    lineEnter
      .append("g")
      .attr("class", "line-column")
      .selectAll("line")
      .data((d) => {
        let arr = d.circle.filter((item, i) => Number(item.subValue) === 1);
        let arrAxis = [];
        if (arr.length === 1) {
          arrAxis = [
            {
              a1: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
              a2: {
                x:
                  this.xScale(2 * arr[0].index + 1) +
                  padding.left +
                  this.leftWidth +
                  this.sampleWidth,
                y:
                  -arr[0].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length),
              },
            },
          ];
        } else if (arr.length >= 2) {
          for (let i = 0; i < arr.length - 1; i++) {
            arrAxis.push({
              a1: {},
              a2: {},
            });
            arrAxis[i].a1 = {
              ...arr[i],
              x:
                this.xScale(2 * arr[i].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) -
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 +
                this.dif,
            };
            arrAxis[i].a2 = {
              ...arr[i + 1],
              x:
                this.xScale(2 * arr[i + 1].index + 1) +
                padding.left +
                this.leftWidth +
                this.sampleWidth,
              y:
                -arr[i + 1].childrenIndex *
                  ((this.bottomHeight - bottomHeightDis) / barSample.length) +
                (this.bottomHeight - bottomHeightDis) /
                  barSample.length /
                  2 /
                  2 -
                this.dif,
            };
          }
        }
        return arrAxis;
      })
      .enter()
      .append("line")
      .attr("class", (d) => `line line-top${d.a1.index}`)
      .attr("stroke", dotBg)
      .attr("x1", (d) => d.a1.x)
      .attr("y1", (d) => d.a1.y)
      .attr("x2", (d) => d.a2.x)
      .attr("y2", (d) => d.a2.y);

    lineExit.remove();
  };

  // 底部圆点(高亮)
  bottomHighlightCircle = () => {
    let { height, barSample, barCircle, chartSet, dotBg } = this.state;
    height = height - 50;
    d3.select(".circle-highlight-box").attr(
      "transform",
      `translate(0, ${
        height +
        dis -
        padding.bottom -
        this.xTitleHeight -
        axisDis -
        bottomHeightDis -
        (this.bottomHeight - bottomHeightDis) / barSample.length / 2
      })`
    );

    let circleBoxUpdate = d3
      .select(".circle-highlight-box")
      .selectAll(".circle-column")
      .data(barCircle);

    let circle = circleBoxUpdate
      .selectAll("circle")
      .data((d, i) => {
        return d.circle.filter((item, index) => Number(item.subValue) === 1);
      })
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
          //   +
          // (this.bottomHeight - bottomHeightDis) / barSample.length / 2 / 2 -
          // this.dif
        );
      });
    let circleEnter = circle.enter();
    let circleExit = circle.exit();
    circleEnter
      .append("circle")
      .attr(
        "class",
        (d) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleExit.remove();
    let circleBoxEnter = circleBoxUpdate.enter();
    let circleBoxExit = circleBoxUpdate.exit();
    circleBoxEnter
      .append("g")
      .attr("class", "circle-column")
      .selectAll("circle")
      .data((d) =>
        d.circle.filter((item, index) => Number(item.subValue) === 1)
      )
      .enter()
      .append("circle")
      .attr(
        "class",
        (d, i) => `circle circle-top${d.index} circle-left${d.childrenIndex}`
      )
      .attr("fill", dotBg)
      .attr("r", this.r)
      .attr("cx", (d) => {
        return (
          this.xScale(2 * d.index + 1) +
          padding.left +
          this.leftWidth +
          this.sampleWidth
        );
      })
      .attr("cy", (d, i) => {
        return (
          -d.childrenIndex *
          ((this.bottomHeight - bottomHeightDis) / barSample.length)
        );
      });

    circleBoxExit.remove();
  };

  // 鼠标事件
  mouseDifferenceFn = () => {
    // 柱状图hover
    d3.selectAll(".bar-rect-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 柱状图文字hover
    d3.selectAll(".bar-rect-g text")
      .on("mouseover", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.bar-rect${i}`).attr("fill-opacity", 1);
        d3.select(`.bar-text${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-top${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.line-top${i}`).attr("stroke-opacity", 1);
      });

    // 左侧柱状图hover
    d3.selectAll(".v-g rect")
      .on("mouseover", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 0.7);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", (d, i) => {
        d3.select(`.v-rect${i}`).attr("fill-opacity", 1);
        d3.selectAll(`.circle-left${i}`).attr("fill-opacity", 1);
      });

    // 高亮圆点hover
    d3.selectAll(".circle-highlight-box circle")
      .on("mouseover", function (d, i) {
        d3.select(this).attr("fill-opacity", 0.7);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 0.7);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 0.7);
      })
      .on("mouseout", function (d, i) {
        d3.select(this).attr("fill-opacity", 1);
        d3.select(`.v-g .v-rect${d.childrenIndex}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-rect${d.index}`).attr("fill-opacity", 1);
        d3.select(`.bar-rect .bar-text${d.index}`).attr("fill-opacity", 1);
      });
  };

  resizeFn = () => {
    const { venn_data, flower_data, barCircle, tabChartKey } = this.state;
    this.setState({
      update: true,
      width: this.container.offsetWidth,
      height: this.container.offsetHeight,
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        if (tabChartKey === "1" && flower_data.length) {
          this.flowerUpdate();
        } else if (tabChartKey === "2" && venn_data.length) {
          this.vennFn();
        } else if (tabChartKey === "3" && barCircle.length) {
          this.updateDraw();
        }
      }
      this.setState({
        update: false,
      });
    }, 1000);
  };

  inputChange = (value, name) => {
    let { flower_data, venn_data, barCircle, tabChartKey } = this.state;
    let obj = {};
    this.setState(
      {
        [name]: value,
        ...obj,
      },
      () => {
        if (flower_data.length && tabChartKey === "1") {
          this.flowerUpdate();
        } else if (venn_data.length && tabChartKey === "2") {
          this.vennFn();
        } else if (barCircle.length && tabChartKey === "3") {
          this.updateDraw();
        }
      }
    );
  };

  render() {
    const {
      tab,
      tabChartKey,
      loading,
      updateState,
      plot_file_path,

      plotImg,
      submitState,
      dataSource,
      columns,

      activeKey,
      upFileList,

      color_name1,
      color_name2,

      selectArr,

      chartColor,
      flowerWidth,
      center_color,
      opacity,
      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      show_node_label,
      class_size,
      class_family,
      class_color,

      show_number_label,
      number_size,
      number_family,
      number_color,

      show_center_label,
      center_size,
      center_family,
      center_color1,

      // heatmap_location,
      displayMode,
      size,
      family,

      chartBg,
      dotBg,
      checkedArr,

      x_title,
      x_title_font,
      x_title_size,
      x_text_size,
      x_text_font,
      x_text_rotate,
      x_title_color,
      x_text_color,

      y_title,
      y_title_font,
      y_title_size,
      y_text_size,
      y_text_font,
      y_title_color,
      y_text_color,

      sample,
      sampleBg,
      sample_color,
      sampleBg_color,
    } = this.state;

    return (
      <div className="plot diffVenn-page">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadButton={this.exportFile}
            />
            {/* <InteractionTabs /> */}
            <div className="tabs-box">
              <Tabs
                type="card"
                activeKey={tabChartKey}
                onChange={this.tabChange}
              >
                <TabPane tab="花瓣图" key="1" forceRender={true}>
                  <div
                    id="flower-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
                <TabPane tab="韦恩图" key="2" forceRender={true}>
                  <div
                    id="venn-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
                <TabPane tab="UPSET" key="3" forceRender={true}>
                  <div
                    id="difference-container"
                    style={{
                      position: "absolute",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "100%",
                      height: "100%",
                    }}
                  ></div>
                </TabPane>
              </Tabs>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              toBottomArr={[1]}
              bottomNumber={86}
            >
              <UploadFileList
                labelName="文件列表"
                labelNameStyle={{
                  fontSize: 14,
                  marginBottom: 10,
                }}
                upFileList={upFileList}
                deleteClick={this.deleteClick}
              />
            </ReconstructionMultipleUploadComponent>
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* 花瓣图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "1" ? "" : "hide"
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={color_name1}
                      labelName="图表颜色"
                      colorsArr={discreateColorIconSpecies}
                      selectChartChange={(value) =>
                        this.selectChange(value, "color_name1")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16,
                      }}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                    />
                    <SelectBgComponent
                      labelName="花瓣宽度"
                      selectArr={flowerPetalArr}
                      value={flowerWidth}
                      selectChange={(value) =>
                        this.selectChange(value, "flowerWidth")
                      }
                    />
                    <CustomColorComponent
                      colorBg={center_color}
                      labelName="中心颜色"
                      colorClass="chartSet-flower-center-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <SliderIconComponent
                      labelName="填充透明度"
                      value={opacity}
                      min={0}
                      max={1}
                      step={0.01}
                      onChange={this.sliderChange}
                      labelNameStyle={{
                        paddingLeft: 6,
                      }}
                      sliderboxStyle={{
                        marginBottom: 20,
                      }}
                    />
                  </div>
                  {/* 韦恩图*/}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "2" ? "" : "hide"
                    }`}
                  >
                    <SelectIconColumnStyle
                      value={color_name2}
                      labelName="图表颜色"
                      colorsArr={discreteColors_first}
                      selectChartChange={(value) =>
                        this.selectChange(value, "color_name2")
                      }
                      selectBoxStyle={{
                        marginTop: 5,
                        paddingLeft: 6,
                        marginBottom: 5,
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16,
                      }}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                    />

                    <MultiCheckedIconOtherComponent
                      labelName="图表类型"
                      iconArr={iconSelectedArr}
                      checkedValue={displayMode}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        minWidth: 86,
                        marginRight: 7,
                        marginTop: 10,
                      }}
                      iconStyle={{
                        fontSize: 34,
                      }}
                      iconContainerStyle={{
                        marginBottom: 5,
                        marginRight: 15,
                        marginTop: 20,
                      }}
                      multiCheckedIconStyle={{
                        paddingLeft: 5,
                        marginTop: 0,
                        marginBottom: 0,
                        alignItems: "center",
                      }}
                      multiChange={(value, index) =>
                        this.selectChange(value, "displayMode")
                      }
                    />
                    <SelectAndColorComponent
                      colorId="color-button-classSet-sampleBg"
                      selectArr={selectArr}
                      colorBgValue={sampleBg_color}
                      selectValue={sampleBg}
                      labelName="组别颜色"
                      selectCStyle={{
                        marginTop: 20,
                      }}
                      selectBoxStyle={{
                        marginLeft: 8,
                      }}
                      labelNameStyle={{
                        paddingLeft: 5,
                        marginRight: 28,
                      }}
                      colorType="bg"
                      selectChange={(value) =>
                        this.selectChange(value, "sampleBg")
                      }
                    />
                  </div>
                  {/* upset图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "3" ? "" : "hide"
                    }`}
                  >
                    <CustomColorComponent
                      colorBg={chartBg}
                      labelName="图表颜色"
                      colorClass="chartSet-flower-chart-color"
                      customColorStyle={{
                        marginTop: 5,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <CustomColorComponent
                      colorBg={dotBg}
                      labelName="点的颜色"
                      colorClass="chartSet-chart-dot-color"
                      customColorStyle={{
                        marginTop: 25,
                        paddingLeft: 6,
                        marginBottom: 25,
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 0,
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff",
                      }}
                    />
                    <MultiCheckboxComponent
                      labelName="图表样式"
                      checkedArr={checkedArr}
                      checkboxChartChange={this.checkboxChartChange}
                      labelNameStyle={{ paddingLeft: 6 }}
                      checkedContainer={{ marginTop: 8 }}
                      checkedStyle={{ marginLeft: 34 }}
                      checkboxStyle={{
                        marginBottom: 8,
                        marginRight: 5,
                      }}
                    />
                  </div>
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subjectSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">文本样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 15,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "subjectSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 20,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 20,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={main_title_color}
                    labelName="颜色"
                    colorClass="chartSet-main-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 15,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "1" ? "" : "hide"
                  }`}
                  key="labelSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="标签设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* 花瓣图 */}
                  <div
                    className={`label-hide-set ${
                      tabChartKey === "1" ? "" : "hide"
                    }`}
                  >
                    <SingleCheckbox
                      labelName="显示类别设置"
                      checkedName="显示"
                      checked={show_node_label}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                      singleBoxStyle={{
                        marginTop: 10,
                        marginBottom: 15,
                      }}
                      checkedChange={(e) =>
                        this.selectChange(e.target.checked, "show_node_label")
                      }
                    />
                    <div
                      style={{
                        borderBottom: "1px solid rgba(0,0,0,0.1)",
                      }}
                      className={`${
                        show_node_label ? "duffvenn-label-border" : " hide"
                      }`}
                    >
                      <FontSizeComponent
                        labeltitle="字体"
                        sizeValue={class_size}
                        familyValue={class_family}
                        familyArr={familyArr}
                        sizeArr={fontSizeStaticArr}
                        selectChange={(value, type) => {
                          let font =
                            type === "size" ? "class_size" : "class_family";
                          this.selectChange(value, font, "labelSet");
                        }}
                        fontStyle={{
                          paddingLeft: 0,
                          marginTop: 20,
                        }}
                        labelNameOtherStyle={{
                          paddingLeft: 20,
                          paddingTop: 4,
                          display: "block",
                          width: 70,
                          marginRight: 10,
                          marginLeft: -5,
                        }}
                        selectFontStyle={{
                          marginLeft: 20,
                          width: 135,
                          marginRight: 10,
                          marginBottom: 0,
                        }}
                        selectSizeStyle={{
                          width: 65,
                        }}
                      />
                      <CustomColorComponent
                        colorBg={class_color}
                        labelName="颜色"
                        colorClass="chartSet-labelSet-color"
                        customColorStyle={{
                          marginTop: 20,
                          paddingLeft: 6,
                          marginBottom: 20,
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0,
                          padding: 10,
                        }}
                        customTemplatStyle={{
                          width: 210,
                          marginLeft: 6,
                          background: "#fff",
                        }}
                      />
                    </div>
                    <SingleCheckbox
                      labelName="显示数值标签"
                      checkedName="显示"
                      checked={show_number_label}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                      singleBoxStyle={{
                        marginTop: 20,
                        marginBottom: 15,
                      }}
                      checkedChange={(e) =>
                        this.selectChange(e.target.checked, "show_number_label")
                      }
                    />
                    <div
                      style={{
                        borderBottom: "1px solid rgba(0,0,0,0.1)",
                      }}
                      className={`${show_number_label ? "" : " hide"}`}
                    >
                      <FontSizeComponent
                        labeltitle="字体"
                        sizeValue={number_size}
                        familyValue={number_family}
                        familyArr={familyArr}
                        sizeArr={fontSizeStaticArr}
                        selectChange={(value, type) => {
                          let font =
                            type === "size" ? "number_size" : "number_family";
                          this.selectChange(value, font, "labelSet");
                        }}
                        fontStyle={{
                          paddingLeft: 0,
                          marginTop: 20,
                        }}
                        labelNameOtherStyle={{
                          paddingLeft: 20,
                          paddingTop: 4,
                          display: "block",
                          width: 70,
                          marginRight: 10,
                          marginLeft: -5,
                        }}
                        selectFontStyle={{
                          marginLeft: 20,
                          width: 135,
                          marginRight: 10,
                          marginBottom: 0,
                        }}
                        selectSizeStyle={{
                          width: 65,
                        }}
                      />
                      <CustomColorComponent
                        colorBg={number_color}
                        labelName="颜色"
                        colorClass="chartSet-label-number-color"
                        customColorStyle={{
                          marginTop: 20,
                          paddingLeft: 6,
                          marginBottom: 15,
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0,
                          padding: 10,
                        }}
                        customTemplatStyle={{
                          width: 210,
                          marginLeft: 6,
                          background: "#fff",
                        }}
                      />
                    </div>
                    <SingleCheckbox
                      labelName="显示中心标签"
                      checkedName="显示"
                      checked={show_center_label}
                      labelNameStyle={{
                        marginRight: 20,
                      }}
                      singleBoxStyle={{
                        marginTop: 20,
                        marginBottom: 15,
                      }}
                      checkedChange={(e) =>
                        this.selectChange(e.target.checked, "show_center_label")
                      }
                    />
                    <div className={`${show_center_label ? "" : " hide"}`}>
                      <FontSizeComponent
                        labeltitle="字体"
                        sizeValue={center_size}
                        familyValue={center_family}
                        familyArr={familyArr}
                        sizeArr={fontSizeStaticArr}
                        selectChange={(value, type) => {
                          let font =
                            type === "size" ? "center_size" : "center_family";
                          this.selectChange(value, font, "labelSet");
                        }}
                        fontStyle={{
                          paddingLeft: 0,
                          marginTop: 20,
                        }}
                        labelNameOtherStyle={{
                          paddingLeft: 20,
                          paddingTop: 4,
                          display: "block",
                          width: 70,
                          marginRight: 10,
                          marginLeft: -5,
                        }}
                        selectFontStyle={{
                          marginLeft: 20,
                          width: 135,
                          marginRight: 10,
                          marginBottom: 0,
                        }}
                        selectSizeStyle={{
                          width: 65,
                        }}
                      />
                      <CustomColorComponent
                        colorBg={center_color1}
                        labelName="颜色"
                        colorClass="chartSet-label-centet-color1"
                        customColorStyle={{
                          marginTop: 20,
                          paddingLeft: 6,
                          marginBottom: 5,
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 0,
                          padding: 10,
                        }}
                        customTemplatStyle={{
                          width: 210,
                          marginLeft: 6,
                          background: "#fff",
                        }}
                      />
                    </div>
                  </div>
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "2" ? "" : "hide"
                  }`}
                  key="classSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="标签设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  {/* 韦恩图 */}
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={size}
                    familyValue={family}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font = type === "size" ? "size" : "family";
                      this.selectChange(value, font, "classSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 5,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <SelectAndColorComponent
                    colorId="color-button-classSet-sample"
                    colorBgValue={sample_color}
                    selectArr={selectArr}
                    selectValue={sample}
                    labelName="字体颜色"
                    selectCStyle={{
                      marginTop: 20,
                    }}
                    labelNameStyle={{
                      paddingLeft: 5,
                      marginRight: 28,
                    }}
                    colorType="bg"
                    selectChange={(value) => this.selectChange(value, "sample")}
                  />
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "3" ? "" : "hide"
                  }`}
                  key="xSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={x_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_title_color}
                    labelName="颜色"
                    colorClass="chartSet-x-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
                      this.selectChange(value, font, "xSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_text_color}
                    labelName="颜色"
                    colorClass="chartSet-xset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className={`header-new-location-set ${
                    tabChartKey === "3" ? "" : "hide"
                  }`}
                  key="ySet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={y_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "y_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "ySet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_title_color}
                    labelName="颜色"
                    colorClass="chartSet-y-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    familyArr={familyArr}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "ySet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_text_color}
                    labelName="颜色"
                    colorClass="chartSet-yset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
