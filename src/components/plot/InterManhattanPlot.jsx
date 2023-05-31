import React, { Component, memo } from "react";
import { Collapse, Icon, message, Spin, Input, Upload, Button } from "antd";
import $ from "jquery";

import UpdateComponent from "../common/plotCommon/UpdateComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent,
  InputAddComponent,
  SelectInputComponent,
  SingleCheckbox,
  BlankComponent,
  SelectComponent,
  LineStyleComponent,
  ThemeSetComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection
} from "../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle,
  MultiSelectComponent
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import {
  discreteColors_first,
  discreateColorIconSpecies,
  gradientColor_second,
  heatMapGradientColors,
  discreateColorSpecies
} from "../../utils/colorsSet";
import { cloudPlotMsgSuccess, columnsData } from "../../utils/utils";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import { history } from "../../App";
import manhattanRender from "@/libs/custom/manhattan";
import { getLocalStorage } from "@util/commonMethod";
import cloudApi from "../../fetch/newCloudPlot";
import "../../style/manhattanPlot.less";

const { Panel } = Collapse;

const jspdf = require("./../../utils/jspdf.min.js");

const databaseName = "cloudAtlas";
const tableName = "states";
const primaryKey = "InterManhattanPlot";
let timerInput = null;

const windowSizeRe = /^(\d+)?$/;
const thresholdRe = /^(-?(\d+\.?(\d+)?)?)?$/;

const chartColorsArr = [...discreteColors_first, ...discreateColorIconSpecies];
const chartColors = {
  ...discreteColorsCollection,
  ...discreateColorSpecies
};

const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件"
  }
];

const plotType = [
  {
    icon: "icon-g_manhattan",
    iconActive: "icon-manhattan",
    value: "normal",
    title: "普通曼哈顿图"
  },
  {
    icon: "icon-g_ring_manhattan",
    iconActive: "icon-ring_manhattan",
    value: "circular",
    title: "环形曼哈顿图"
  },
  {
    icon: "icon-g_snp",
    iconActive: "icon-snp",
    value: "density",
    title: "snp密度图"
  }
];

const scatterSizeList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const rotateArr = [0, 30, 45, 60, 90];
const fontSizeList = [
  5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20
];
const thresholdLineWidthList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const windowSizePlaceholder = "取值范围[50000-10000000],默认值1000000";
const logTitle = "第四列数据若不在0-1范围内,log数据处理将不生效";

const collapseArr = [
  {
    type: "assistSet",
    colorKey: "threshold_line_color",
    id: "#manhattan-threshold-line-color"
  },
  {
    type: "assistSet",
    colorKey: "signal_scatter_color",
    id: "#manhattan-signal-scatter-color"
  },
  {
    type: "assistSet",
    colorKey: "highlight_scatter_color",
    id: "#manhattan-highlight-scatter-color"
  },
  {
    type: "assistSet",
    colorKey: "highlight_label_color",
    id: "#manhattan-highlight-label-color"
  },
  {
    type: "themeSet",
    colorKey: "main_title_color",
    id: "#themeSet-title-color"
  },
  {
    type: "xAxisSet",
    colorKey: "x_title_color",
    id: "#xAxisSet-title-color"
  },
  {
    type: "xAxisSet",
    colorKey: "x_label_color",
    id: "#xAxisSet-label-color"
  },
  {
    type: "yAxisSet",
    colorKey: "y_title_color",
    id: "#yAxisSet-title-color"
  },
  {
    type: "yAxisSet",
    colorKey: "y_label_color",
    id: "#yAxisSet-label-color"
  },
  {
    type: "legendSet",
    colorKey: "legend_label_color",
    id: "#legendSet-label-color"
  }
];

const imageArr = [
  { img: "straigh_line", value: "solid" },
  { img: "short_straight_line", value: "dashed" },
  { img: "point", value: "dotted" },
  { img: "dash_dot", value: "dotdash" },
  { img: "long_dash", value: "longdash" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
  let obj = {
    value: item.value,
    img: require(`../../image/${item.img}.png`)
  };
  lineShapeArr.push(obj);
});

const logList = [
  { name: "-log10", value: true },
  { name: "无处理", value: false }
];

const debounceKeys = ["highlight_textarea", "main_title", "x_title", "y_title"];

const windowSizeMin = 50000;
const windowSizeMax = 10000000;
const blurDefaultValue = {
  window_size: 1000000
};

const getThreshold = (min, max, isLog10) => {
  // const value = Math.abs(max * 0.05);
  // const thresholdMin = min >= 0 ? 0 : Math.floor(min);
  // const thresholdMax = max + value > 0 ? Math.ceil(max + value) : Math.ceil(value);
  const maxValue = Number(max);
  const maxValueZoomIn = 1.2 * maxValue;
  const maxValueZoomOut = 0.2 * maxValue;
  const minValue = Number(min);
  const minValueZoomIn = 1.2 * minValue;
  let thresholdMax = 0;
  let thresholdMin = 0;
  if (isLog10) {
    thresholdMin = minValue >= 0 ? 0 : Math.floor(minValue);
    thresholdMax = maxValue * 1.05 > 0 ? Math.ceil(maxValue * 1.05) : Math.ceil(maxValue * 0.05);
  } else {
    thresholdMax =
      max >= 0
        ? max === 0
          ? 0.1
          : maxValueZoomIn < 0.1
            ? 0.1
            : Number(maxValueZoomIn.toFixed(2))
        : maxValueZoomOut < 0.1
          ? 0.1
          : Number(Math.abs(maxValueZoomOut).toFixed(2));
    thresholdMin =
      min >= 0 ? 0 : Math.abs(minValueZoomIn) < 0.1 ? -0.1 : Number(minValueZoomIn.toFixed(2));
  }
  return {
    thresholdMin,
    thresholdMax
  }
}

const TitleComponent = memo(({ title }) => {
  return (
    <div
      style={{
        marginTop: 5,
        marginLeft: 5,
        marginBottom: 18,
        fontWeight: "bold",
        color: "rgba(0, 0, 0, 0.6)"
      }}
    >
      {title}
    </div>
  );
});

const CustomTextarea = memo(props => {
  return (
    <div style={{ display: "flex" }}>
      <span style={{ marginLeft: 5 }}>添加</span>
      <Input.TextArea
        value={props.textareaValue}
        onChange={props.textareaChange}
        style={{ height: 120, width: 210, marginLeft: 73 }}
        placeholder={`一行一个ID,如下：\nScatter1\nScatter2\nScatter3`}
      />
    </div>
  );
});

let chartSet = {
  plot_type: "normal",
  color_name: "NPG",
  density_color: "BrBG",
  // scatter_type: "circle",
  scatter_size: 2,
  is_density: true
};

let assistSet = {
  threshold: "",
  thresholdList: [],
  threshold_line_color: "#000000",
  threshold_line_style: "solid",
  threshold_line_width: 1,

  is_signal: true,
  // signal_scatter_type: "circle",
  signal_scatter_size: 2,
  signal_scatter_color: "#03A9F4",

  highlightList: [],
  // highlightList: ["ASGA0047610", "INRA0048453"],
  // highlight_mode: "textarea",
  highlight_textarea: "",
  // highlight_path: "",
  // highlight_scatter_type: "circle",
  highlight_scatter_size: 2,
  highlight_scatter_color: "#ff0000",
  is_highlight_label: true,
  highlight_label_size: 12,
  highlight_label_color: "#000000"
};

let themeSet = {
  main_title: "",
  main_title_font: "sans",
  main_title_size: 14,
  main_title_color: "#000000"
};

let xAxisSet = {
  x_title_density: "",
  x_title_normal: "Chr",
  x_title: "Chr",
  x_title_font: "sans",
  x_title_size: 14,
  x_title_color: "#000000",
  x_label_font: "sans",
  x_label_size: 12,
  x_label_color: "#000000",
  x_label_rotate: 0
};

let yAxisSet = {
  y_title_density: "",
  y_title_normal: "-log10(Pvalue)",
  y_title: "-log10(Pvalue)",
  y_title_font: "sans",
  y_title_size: 14,
  y_title_color: "#000000",
  y_label_font: "sans",
  y_label_size: 12,
  y_label_color: "#000000"
};

let legendSet = {
  legend_label_size: 12,
  legend_label_font: "sans",
  legend_label_color: "#000000"
};

export default class InterManhattanPlot extends Component {
  state = {
    tab: 0,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    columns: [],
    dataSource: [],
    plot_data: {},
    window_size: 100000,
    LOG10: true,

    chartSet: JSON.parse(JSON.stringify(chartSet)),
    assistSet: JSON.parse(JSON.stringify(assistSet)),
    themeSet: JSON.parse(JSON.stringify(themeSet)),
    xAxisSet: JSON.parse(JSON.stringify(xAxisSet)),
    yAxisSet: JSON.parse(JSON.stringify(yAxisSet)),
    legendSet: JSON.parse(JSON.stringify(legendSet))
  };

  componentDidMount() {
    this.useIndexDB();
    window.addEventListener("resize", this.resize);
  }

  componentWillUnmount() {
    this.deleteIndexDBData();
    clearTimeout(timerInput);
    window.removeEventListener("resize", this.draw);

  }

  // 示例接口
  sampleFn = () => {
    handleFetchGet(cloudApi.InterManhattanPlot)
      .then(({ data }) => {
        if (data.code === 2000) {
          const tableObj = columnsData(data.input);
          this.setState(
            {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_data: data.plot_data,
              plot_file_path: data.input.data_path
            },
            () => {
              this.draw();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    let {
      submitState,
      plot_file_path,
      window_size,
      LOG10,
      chartSet,
      assistSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;
    if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (submitState === 2) return;

    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InterManhattanPlot, {
      input: plot_file_path,
      plot_param: {
        ...chartSet,
        ...assistSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet,
        LOG10,
        window_size: Number(window_size)
      }
    })
      .then(({ data }) => {
        let states = {};
        if (data.code === 2000) {
          states = {
            tab: 1,
            plot_data: data.plot_data,
            project_id: data.project_id
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...states,
            submitState: 1,
            ...getThreshold(data.plot_data.pValueYMin, data.plot_data.pValueYMax, LOG10)
          },
          () => {
            if (data.code === 2000) {
              this.draw("save");
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const {
      LOG10,
      window_size,
      project_id,
      chartSet,
      assistSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;
    if (!project_id) return;

    handleFetchPut(cloudApi.InterManhattanPlot, {
      project_id,
      plot_param: {
        LOG10,
        window_size,
        ...chartSet,
        ...assistSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.saveIndexDBData();
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    let { chartSet, assistSet, themeSet, xAxisSet, yAxisSet, legendSet } =
      this.state;
    let states = {
      chartSet,
      assistSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    };
    handleFetchGet(`${cloudApi.InterManhattanPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.input);
          for (let key in data.param_data) {
            let value = data.param_data[key];
            for (let name in states) {
              if (states[name].hasOwnProperty(key)) {
                states[name][key] = value;
              }
            }
          }

          this.setState(
            {
              ...states,
              plot_data: data.plot_data,
              ...getThreshold(data.plot_data.pValueYMin, data.plot_data.pValueYMax, data.param_data.LOG10),

              tab: 1,
              submitState: 1,
              project_id: id,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              LOG10: data.param_data.LOG10,
              plot_file_path: data.input.data_path,
              window_size: data.param_data.window_size
            },
            () => {
              this.draw("save");
              history.replace(location.pathname);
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

  draw = type => {
    let {
      LOG10,
      plot_data,
      chartSet,
      assistSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;
    if (!plot_data.data || !plot_data.data.length) return;
    const box = document.querySelector(".pc-item1-img");
    manhattanRender(
      {
        normalId: "manhattan-normal",
        circularId: "manhattan-circular",
        densityId: "manhattan-density",
        width: box.offsetWidth,
        height: box.offsetHeight,
        colors: chartColors[chartSet.color_name],
        densityColors: heatMapGradientColors[chartSet.density_color],
        isLog10: LOG10,
        ...plot_data,
        ...chartSet,
        ...assistSet,
        ...themeSet,
        ...xAxisSet,
        ...yAxisSet,
        ...legendSet
      },
      this.saveData
    );

    if (type === "save") {
      this.updateFn();
    }
  };

  saveData = (data = []) => {
    let { plot_data } = this.state;
    plot_data.data = data;
    this.setState({
      plot_data
    });
  };

  resize = (type) => {
    clearTimeout(timerInput);
    timerInput = setTimeout(() => {
      this.draw(type);
      clearTimeout(timerInput);
    }, 500);
  };

  // 项目id回调
  projectCallBack = (value, type) => {
    if (type == "change") {
      if (value == "") {
        this.getIndexDBData();
      } else {
        this.resultPreview(value);
      }
    } else if (value) {
      this.setState({
        project_id: ""
      });
    }
  };

  // 下载
  downloadButton = (type, filename = "InterManhattanPlot") => {
    if (!jspdf) {
      message.warning("下载失败，请刷新页面重试！")
      return;
    }
    const plotType = this.state.chartSet.plot_type;
    const canvas = document.querySelector(
      `#${plotType === "normal"
        ? "manhattan-normal"
        : plotType === "circular"
          ? "manhattan-circular"
          : "manhattan-density"
      }`
    );
    let cv = document.createElement("canvas");
    cv.width = canvas.width;
    cv.height = canvas.height;
    let ctx = cv.getContext("2d");
    let img = new Image();
    img.onload = function () {
      ctx.drawImage(img, 0, 0);
      ctx.drawImage(img, 0, 0);
      if (type === "png") {
        let a = document.createElement("a");
        let url = cv.toDataURL();
        a.href = url;
        a.download = `${filename}.png`;
        a.click();
        a.remove();
      } else if (type === "pdf") {
        let pdf = new jspdf.jsPDF(cv.width > cv.height ? "i" : "p", "pt", [
          cv.width,
          cv.height
        ]);
        pdf.addImage(
          cv.toDataURL(),
          "PNG",
          0,
          0,
          cv.width,
          cv.height,
          filename,
          "NONE"
        );
        pdf.save(`${filename}.pdf`);
      } else {
        message.warning(`暂不支持${type}格式！`);
      }
      cv.remove();
    };
    img.src = canvas.toDataURL();
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 上传文件回调
  callBackFile = (complex, type) => {
    if (type === complex) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        dataSource: complex.data,
        columns: complex.columns,
        plot_file_path: complex.file_save_path
      });
    }
  };

  // 图表展开折叠
  collapseChange = activeKey => {
    collapseArr.forEach(item => {
      if (activeKey.includes(item.type)) {
        this.setState({}, () => {
          this.bindColpickMethods(item.id, item.type, item.colorKey);
        });
      }
    });
  };

  bindColpickMethods = (selector, name, key) => {
    const state = this.state;
    $(selector).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: state[name][key],
      onSubmit: (hsb, hex, rgb, el) => {
        state[name][key] = "#" + hex;
        this.setState({ ...state }, () => {
          this.draw("save");
        });
        $(el).colpickHide();
      }
    });
  };

  dataChange = (value, key) => {
    if (key === "window_size") {
      if (!windowSizeRe.test(value)) return;
    }
    let state = this.state;
    state[key] = value;
    if (key === 'LOG10') {
      state.yAxisSet.y_title = value ? "-log10(Pvalue)" : "Pvalue"
    }
    this.setState({
      ...state,
      submitState: 0
    });
  };

  // 图表调整事件
  selectChange = (value, key, name) => {
    let state = this.state;
    if (value === "normal") {
      state.xAxisSet.x_title = state.xAxisSet.x_title_normal;
      state.yAxisSet.y_title = state.yAxisSet.y_title_normal;
    } else if (value === "density") {
      state.xAxisSet.x_title = state.xAxisSet.x_title_density;
      state.yAxisSet.y_title = state.yAxisSet.y_title_density;
    } else if (key === 'x_title') {
      if (state.chartSet.plot_type === 'normal') {
        state.xAxisSet.x_title_normal = value;
      } else {
        state.xAxisSet.x_title_density = value;
      }
    } else if (key === 'y_title') {
      if (state.chartSet.plot_type === 'normal') {
        state.yAxisSet.y_title_normal = value;
      } else {
        state.yAxisSet.y_title_density = value;
      }
    } else if (key === "threshold") {
      if (value && !thresholdRe.test(value)) return;
    } else if (key === "highlight_textarea") {
      let arr = value.split("\n").filter(item => item);
      state[name].highlightList = arr;
    }
    state[name][key] = value;
    this.setState({ ...state }, () => {
      if (key === "threshold") return;
      if (debounceKeys.indexOf(key) !== -1) {
        this.resize('save');
      } else {
        this.draw("save");
      }
    });
  };

  // 输入框失焦
  blurChange = (value, key, name) => {
    if (
      key === "window_size" &&
      value >= windowSizeMin &&
      value <= windowSizeMax
    )
      return;

    this.setState({
      [key]: blurDefaultValue[key]
    });
  };

  // 添加阈值
  addThreshold = () => {
    let { assistSet } = this.state;
    if (assistSet.threshold === "-") return;
    if (
      assistSet.threshold &&
      assistSet.thresholdList.length < 5 &&
      assistSet.thresholdList.indexOf(assistSet.threshold) === -1
    ) {
      assistSet.thresholdList.push(assistSet.threshold);
    } else {
      message.warning(
        assistSet.thresholdList.length >= 5
          ? "该阈值最多不能超过5个！"
          : assistSet.threshold
            ? "该阈值线已存在！"
            : "阈值不能为空！"
      );
      return;
    }
    assistSet.threshold = "";
    this.setState(
      {
        assistSet
      },
      () => {
        this.draw("save");
      }
    );
  };

  // 删除阈值
  deleteThreshold = index => {
    let { assistSet } = this.state;
    assistSet.thresholdList.splice(index, 1);
    this.setState(
      {
        assistSet
      },
      () => {
        this.draw("save");
      }
    );
  };

  // 使用indexDB
  useIndexDB = () => {
    const request = window.indexedDB.open(databaseName);
    request.onerror = function (e) {
      console.log(e);
    };

    request.onupgradeneeded = (e) => {
      this.db = e.target.result;
      this.db.createObjectStore(tableName, { keyPath: primaryKey });
      // console.log(this.db.objectStoreNames.contains(table))
    };
    request.onsuccess = (e) => {
      this.db = e.target.result;
      const { state } = this.props.location;
      const request = this.db.transaction([tableName], "readwrite").objectStore(tableName).get(primaryKey);
      request.onsuccess = event => {
        if (state && state.project_id) {
          this.resultPreview(state.project_id);
        } else if (event.target.result) {
          this.setState(event.target.result, () => {
            this.draw();
          })
        } else {
          this.sampleFn();
        }
      }
    };

  }

  // 更新数据
  saveIndexDBData = () => {
    let objectStore = this.db.transaction([tableName], "readwrite").objectStore(tableName)
    let request = objectStore.get(primaryKey);
    request.onsuccess = e => {
      let keyPath = {
        [primaryKey]: primaryKey
      }
      if (e.target.result) {
        objectStore.put(
          {
            ...keyPath,
            ...this.state,
          }
        )
      } else {
        objectStore.add(
          {
            ...keyPath,
            ...this.state,
          }
        )
      }
    }
  };

  // 获取数据
  getIndexDBData = (project_id = "") => {
    const request = this.db.transaction([tableName], "readwrite").objectStore(tableName).get(primaryKey);
    request.onsuccess = event => {
      this.setState({
        ...event.target.result,
        project_id,
        submitState: 0,
      })
    }
  }

  // 删除数据
  deleteIndexDBData = () => {
    if (this.db) {
      this.db.transaction([tableName], "readwrite").objectStore(tableName).delete(primaryKey);
      this.db.close();
      this.db = null;
    }
  };

  render() {
    let {
      tab,
      plot_file_path,
      submitState,
      dataSource,
      columns,
      project_id,
      thresholdMin,
      thresholdMax,

      window_size,
      LOG10,
      chartSet,
      assistSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
    } = this.state;

    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <ProjectSelectComponent
              {...{
                project_id,
                projectCallBack: this.projectCallBack
              }}
            />

            {/* 表格数据 */}
            <div className="pc-item1-img" style={{ overflow: "inherit", minHeight: 400, height: "calc(100% - 111px)" }}>
              <canvas
                id="manhattan-normal"
                className={chartSet.plot_type === "normal" ? " " : "hide"}
              ></canvas>
              <canvas
                id="manhattan-circular"
                className={chartSet.plot_type === "circular" ? " " : "hide"}
              ></canvas>
              <canvas
                id="manhattan-density"
                className={chartSet.plot_type === "density" ? " " : "hide"}
              ></canvas>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            >
              <div
                style={{ display: "flex", alignItems: "center", marginTop: 25 }}
              >
                <span style={{ marginRight: 50, fontSize: 14 }}>窗口大小</span>
                <Input
                  value={window_size}
                  style={{ width: 210 }}
                  placeholder={windowSizePlaceholder}
                  onChange={e => this.dataChange(e.target.value, "window_size")}
                  onBlur={e => this.blurChange(e.target.value, "window_size")}
                />
              </div>
              {/* <InputAddonComponent
                labelName="窗口大小"
                inputValue={window_size}
                inputAddonStyle={{
                  marginTop: 30,
                  marginBottom: 20
                }}
                inputStyle={{
                  width: 210,
                  marginLeft: 2
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 15,
                  fontSize: 14
                }}
                placeholder={windowSizePlaceholder}
                onChange={e => this.dataChange(e.target.value, "window_size")}
                onBlur={e => this.blurChange(e.target.value, "window_size")}
              /> */}
              <RadioWordwrap
                labelName="数据处理"
                title={logTitle}
                radioArr={logList}
                tooltipStatus={true}
                value={LOG10}
                radioStyle={{
                  marginTop: 30
                }}
                radioGroupSubStyle={{
                  marginBottom: 10
                }}
                labelNameStyle={{
                  display: "block",
                  width: 86,
                  marginRight: 20,
                  fontSize: 14
                }}
                radioChange={value => this.dataChange(value, "LOG10")}
              />
            </ReconstructionUploadComponent>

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
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="图表设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <MultiCheckedIconOtherComponent
                    labelName="图表类型"
                    iconArr={plotType}
                    checkedValue={chartSet.plot_type}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 15,
                      marginBottom: 20
                    }}
                    iconStyle={{
                      fontSize: 34
                    }}
                    iconContainerStyle={{
                      marginBottom: 25,
                      marginRight: 15,
                      marginTop: 5
                    }}
                    multiCheckedIconStyle={{
                      paddingLeft: 5,
                      marginTop: 0,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "plot_type", "chartSet")
                    }
                  />

                  <div
                    className={chartSet.plot_type === "density" ? " hide" : ""}
                  >
                    <SelectIconColumnStyle
                      labelName="图表颜色"
                      value={chartSet.color_name}
                      colorsArr={chartColorsArr}
                      selectChartChange={value =>
                        this.selectChange(value, "color_name", "chartSet")
                      }
                      selectBoxStyle={{
                        marginTop: 0,
                        paddingLeft: 5,
                        marginBottom: 24
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 16
                      }}
                      labelNameStyle={{
                        marginRight: 30
                      }}
                    />
                    {/* <MultiSelectComponent
                    labelName="散点样式"
                    selectLeftArr={markersArr}
                    selectRightArr={scatterSizeList}
                    selectLeftValue={chartSet.scatter_type}
                    selectRightValue={chartSet.scatter_size}
                    selectLeftChange={value =>
                      this.selectChange(value, "", "scatter_type", "chartSet")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "", "scatter_size", "chartSet")
                    }
                    selectContainer={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                  /> */}
                    <SelectComponent
                      labelName="散点大小"
                      value={chartSet.scatter_size}
                      selectArr={scatterSizeList}
                      selectChange={value =>
                        this.selectChange(value, "scatter_size", "chartSet")
                      }
                      selectStyle={{
                        width: 210
                      }}
                      selectBox={{
                        paddingLeft: 5,
                        marginBottom: 25
                      }}
                      labelNameStyle={{
                        marginRight: 46
                      }}
                    />

                    <SingleCheckbox
                      checkedName="显示"
                      labelName="染色体密度图"
                      checked={chartSet.is_density}
                      labelNameStyle={{
                        marginRight: 18,
                        paddingLeft: 0
                      }}
                      singleBoxStyle={{
                        marginTop: 10,
                        marginBottom: 25
                      }}
                      checkedChange={e =>
                        this.selectChange(
                          e.target.checked,
                          "is_density",
                          "chartSet"
                        )
                      }
                    />
                  </div>
                  <div
                    className={
                      chartSet.plot_type === "density" ||
                        (chartSet.plot_type !== "density" && chartSet.is_density)
                        ? ""
                        : " hide"
                    }
                  >
                    <SelectIconColumnStyle
                      labelName="密度图颜色"
                      value={chartSet.density_color}
                      colorsArr={gradientColor_second}
                      selectChartChange={value =>
                        this.selectChange(value, "density_color", "chartSet")
                      }
                      selectBoxStyle={{
                        marginTop: 10,
                        paddingLeft: 5,
                        marginBottom: 24
                      }}
                      selectStyle={{
                        width: 210,
                        marginLeft: 12
                      }}
                      labelNameStyle={{
                        marginRight: 20
                      }}
                    />
                  </div>
                </Panel>

                <Panel
                  key="assistSet"
                  forceRender={true}
                  className={`header-new-location-set ${chartSet.plot_type === "density" ? "hide" : ""
                    }`}
                  header={
                    <TooltipComponent
                      content="辅助设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <TitleComponent title="阈值线" />
                  <InputAddComponent
                    labelName="阈值"
                    tooltipHintStatus={true}
                    title="最多支持添加5条阈值线"
                    value={assistSet.threshold}
                    // placeholder={`取值范围为${thresholdMin}~${thresholdMax}`}
                    plusStatus={true}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    inputStyle={{
                      width: 180,
                      marginLeft: 15
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    disabled={
                      assistSet.thresholdList.length >= 5 ? true : false
                    }
                    onChange={e =>
                      this.selectChange(
                        e.target.value,
                        "threshold",
                        "assistSet"
                      )
                    }
                    onPlusClick={this.addThreshold}
                  />
                  <BlankComponent
                    labelName="阈值线"
                    labelNameStyle={{
                      marginRight: 62
                    }}
                    blackArr={assistSet.thresholdList}
                    deleteClick={index => this.deleteThreshold(index)}
                  />

                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={assistSet.threshold_line_color}
                    colorClass="manhattan-threshold-line-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                  <SelectComponent
                    labelName="线条粗细"
                    value={assistSet.threshold_line_width}
                    selectArr={thresholdLineWidthList}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        "threshold_line_width",
                        "assistSet"
                      )
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      marginRight: 46
                    }}
                  />
                  <LineStyleComponent
                    lineShapeArr={lineShapeArr}
                    value={assistSet.threshold_line_style}
                    lineStyleBox={{ paddingLeft: 5, marginBottom: 20 }}
                    labelNameStyle={{
                      marginRight: 45
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectImgStyle={{ width: 180 }}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        "threshold_line_style",
                        "assistSet"
                      )
                    }
                  />
                  <TitleComponent title="显著点" />
                  <SingleCheckbox
                    checkedName="显示"
                    labelName="突出显示"
                    checked={assistSet.is_signal}
                    labelNameStyle={{
                      marginRight: 18,
                      paddingLeft: 0
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(
                        e.target.checked,
                        "is_signal",
                        "assistSet"
                      )
                    }
                  />
                  {/* <MultiSelectComponent
                    labelName="散点样式"
                    selectLeftArr={markersArr}
                    selectRightArr={scatterSizeList}
                    selectLeftValue={assistSet.signal_scatter_type}
                    selectRightValue={assistSet.signal_scatter_size}
                    selectLeftChange={value =>
                      this.selectChange(
                        value,
                        "",
                        "signal_scatter_type",
                        "assistSet"
                      )
                    }
                    selectRightChange={value =>
                      this.selectChange(
                        value,
                        "",
                        "signal_scatter_size",
                        "assistSet"
                      )
                    }
                    selectContainer={{
                      paddingLeft: 5,
                      marginTop: 24,
                      marginBottom: 24
                    }}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                  /> */}
                  <SelectComponent
                    labelName="散点大小"
                    value={assistSet.signal_scatter_size}
                    selectArr={scatterSizeList}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        "signal_scatter_size",
                        "assistSet"
                      )
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 5,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      marginRight: 46
                    }}
                  />
                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={assistSet.signal_scatter_color}
                    colorClass="manhattan-signal-scatter-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 5,
                      marginBottom: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                  <TitleComponent title="高亮点" />
                  <CustomTextarea
                    textareaValue={assistSet.highlight_textarea}
                    textareaChange={e =>
                      this.selectChange(
                        e.target.value,
                        "highlight_textarea",
                        "assistSet"
                      )
                    }
                  />

                  <SelectComponent
                    labelName="散点大小"
                    selectArr={scatterSizeList}
                    value={assistSet.highlight_scatter_size}
                    selectChange={value =>
                      this.selectChange(
                        value,
                        "highlight_scatter_size",
                        "assistSet"
                      )
                    }
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 5,
                      marginTop: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      marginRight: 46
                    }}
                  />
                  <CustomColorComponent
                    labelName="颜色"
                    colorBg={assistSet.highlight_scatter_color}
                    colorClass="manhattan-highlight-scatter-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 5,
                      marginBottom: 20
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 15
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 0,
                      background: "#fff"
                    }}
                  />
                  <div className={`${chartSet.plot_type === "circular" ? ' hide' : ''}`}>
                    <SingleCheckbox
                      checkedName="显示"
                      labelName="名称显示"
                      checked={assistSet.is_highlight_label}
                      labelNameStyle={{
                        marginRight: 18,
                        paddingLeft: 0
                      }}
                      singleBoxStyle={{
                        marginTop: 10,
                        marginBottom: 20
                      }}
                      checkedChange={e =>
                        this.selectChange(
                          e.target.checked,
                          "is_highlight_label",
                          "assistSet"
                        )
                      }
                    />
                    <div
                      className={` ${assistSet.is_highlight_label ? "" : "hide"}`}
                    >
                      <SelectComponent
                        labelName="名称字号"
                        selectArr={fontSizeList}
                        value={assistSet.highlight_label_size}
                        selectChange={value =>
                          this.selectChange(
                            value,
                            "highlight_label_size",
                            "assistSet"
                          )
                        }
                        selectStyle={{
                          width: 210
                        }}
                        selectBox={{
                          paddingLeft: 5,
                          marginBottom: 25
                        }}
                        labelNameStyle={{
                          marginRight: 46
                        }}
                      />

                      <CustomColorComponent
                        labelName="名称颜色"
                        colorBg={assistSet.highlight_label_color}
                        colorClass="manhattan-highlight-label-color"
                        customColorStyle={{
                          marginTop: 25,
                          paddingLeft: 5,
                          marginBottom: 20
                        }}
                        labelNameStyle={{
                          display: "block",
                          width: 86,
                          marginRight: 15
                        }}
                        customTemplatStyle={{
                          width: 210,
                          marginLeft: 0,
                          background: "#fff"
                        }}
                      />
                    </div>
                  </div>
                </Panel>

                <Panel
                  key="themeSet"
                  forceRender={true}
                  className={`header-new-location-set ${chartSet.plot_type === "density" ? " hide" : ""
                    }`}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <ThemeSetComponent
                    inputValue={themeSet.main_title}
                    colorBg={themeSet.main_title_color}
                    sizeValue={themeSet.main_title_size}
                    familyValue={themeSet.main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(
                        e.target.value,
                        "main_title",
                        "themeSet"
                      )
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    themeBox={{ paddingLeft: 10 }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="X轴设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <ThemeSetComponent
                    inputValue={xAxisSet.x_title}
                    colorBg={xAxisSet.x_title_color}
                    sizeValue={xAxisSet.x_title_size}
                    familyValue={xAxisSet.x_title_font}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title", "xAxisSet")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    themeBox={{
                      display:
                        chartSet.plot_type === "circular" ? "none" : "block",
                      paddingLeft: 10
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={xAxisSet.x_label_color}
                    sizeValue={xAxisSet.x_label_size}
                    familyValue={xAxisSet.x_label_font}
                    rotateValue={xAxisSet.x_label_rotate}
                    rotateHide={chartSet.plot_type === "circular"}
                    colorClass="xAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "family"
                            ? "x_label_font"
                            : "x_label_rotate";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20,
                      paddingLeft: 10
                    }}
                    rotateBox={{
                      paddingLeft: 10
                    }}
                  />
                </Panel>

                <Panel
                  key="yAxisSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="Y轴设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <ThemeSetComponent
                    inputValue={yAxisSet.y_title}
                    colorBg={yAxisSet.y_title_color}
                    sizeValue={yAxisSet.y_title_size}
                    familyValue={yAxisSet.y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title", "yAxisSet")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    themeBox={{
                      display:
                        chartSet.plot_type === "circular" ? "none" : "block",
                      paddingLeft: 10
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={yAxisSet.y_label_color}
                    sizeValue={yAxisSet.y_label_size}
                    familyValue={yAxisSet.y_label_font}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20,
                      paddingLeft: 10
                    }}
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  forceRender={true}
                  className="header-new-location-set"
                  header={
                    <TooltipComponent
                      content="图例设置"
                      status={submitState === 1}
                    />
                  }
                  disabled={getLocalStorage("token") && submitState !== 1}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legendSet.legend_label_color}
                    sizeValue={legendSet.legend_label_size}
                    familyValue={legendSet.legend_label_font}
                    colorClass="legendSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_label_size"
                          : "legend_label_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    themeBox={{
                      marginTop: 20,
                      paddingLeft: 10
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
