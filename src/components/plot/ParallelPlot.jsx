import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";
import * as echarts from "echarts";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalOtherComponent from "../common/plotCommon/ColorModalOtherComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  downloadImg,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  NodeSizeInput,
  SelectComponent,
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  CustomColorComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import { MultiSelectComponent } from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import { history } from "../../App";
import $ from "jquery";
const { Panel } = Collapse;

let timer = null;
let timerSelect = null;
const opacityRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const lineRe = /^(([0-4](\.|(\.\d{0,1})?))|5)?$/;
const axisLineRe = /^(([0-9](\.|(\.\d{0,1})?))|10)?$/;

const layoutArr = [
  {
    title: "水平平行线",
    icon: "icon-g_p_level",
    iconActive: "icon-p_level",
    value: "horizontal"
  },
  {
    title: "垂直平行线",
    icon: "icon-g_p_vertical",
    iconActive: "icon-p_vertical",
    value: "vertical"
  }
];

const lineFn = (width = 60) => {
  const lineArr = [
    {
      name: (
        <img
          src={require("./../../image/plot_line.svg")}
          style={{ width: width }}
        />
      ),
      value: "solid"
    },
    {
      name: (
        <img
          src={require("./../../image/plot_spacing.svg")}
          style={{ width: width }}
        />
      ),
      value: "dashed"
    },
    {
      name: (
        <img
          src={require("./../../image/plot_dot.svg")}
          style={{ width: width }}
        />
      ),
      value: "dotted"
    }
  ];

  return lineArr;
};

const blurObj = {
  line_width: 1,
  line_opacity: 1,
  axis_line_width: 1
};
export default class ParallelPlot extends Component {
  state = {
    tab: 0,
    update: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",

    zoomIn: false,
    columns: [],
    plot_data: [],
    dataSource: [],
    modalVisible: false,
    parallelAxis: [],

    colorsArr: discreteColorsCollection["NPG"],
    color_name: "NPG",
    layout: "horizontal",

    line_width: 1,
    line_opacity: 1,
    line_style: "solid",
    line_group: "",
    lineGroup: [],

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    axis_label_font: "Arial",
    axis_label_size: 12,
    axis_label_color: "#000000",
    axis_line_width: 1,
    axis_line_style: "solid",
    axis_line_color: "#000000",
    axis_title_font: "Arial",
    axis_title_size: 14,
    axis_title_color: "#000000",

    legend_label_font: "Arial",
    legend_label_size: 12,
    legend_label_color: "#000000"
  };

  componentDidMount() {
    this.container = document.querySelector("#pci-img-bullet");
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("ParallelPlot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("ParallelPlot")),
          zoomIn: false
        },
        () => {
          this.parallelChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerSelect);
    sessionStorage.removeItem("ParallelPlot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorsArr } = this.state;
    handleFetchGet(cloudApi.ParallelPlot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.data);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.data.data_path,
              ...this.dataFn(
                data.json.plot_data.data,
                data.json.plot_data.axisTitle,
                colorsArr
              )
            };
          }
          this.setState(obj, () => {
            if (type === "default") {
              this.parallelChart();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("获取数据失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchGet(`${cloudApi.ParallelPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          let colorsArr = discreteColorsCollection[data.param_data.color_name];
          this.setState(
            {
              tab: 1,
              colorsArr,
              project_id: id,
              submitState: 1,
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data_file.path,
              ...this.dataFn(
                data.plot_data.plot_data.data,
                data.plot_data.plot_data.axisTitle,
                colorsArr
              )
            },
            () => {
              this.parallelChart();
              sessionStorage.setItem(
                "ParallelPlot",
                JSON.stringify(this.state)
              );
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("获取失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { colorsArr, plot_file_path } = this.state;
    if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.ParallelPlot, {
      data_file: plot_file_path,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            project_id: data.project_id,
            ...this.dataFn(
              data.plot_data.plot_data.data,
              data.plot_data.plot_data.axisTitle,
              colorsArr
            )
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitState: data.code === 2000 ? 1 : 0
          },
          () => {
            if (data.code === 2000) {
              this.updateFn();
              this.parallelChart();
              sessionStorage.setItem(
                "ParallelPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(() => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(cloudApi.ParallelPlot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("ParallelPlot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  legendFn = (arr, colorsArr) => {
    let legendArr = [];
    arr.forEach((item, index) => {
      if (!index) {
        legendArr.push(
          {
            selected: true,
            name: item.targetName,
            color: colorsArr[0]
          },
          {
            selected: false,
            name: item.realName,
            color: colorsArr[1]
          }
        );
        item.ranges.forEach((val, j) => {
          legendArr.push({
            name: val.name,
            selected: false,
            color: colorsArr[(j % colorsArr.length) + 2]
          });
        });
      }
    });
    return legendArr;
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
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
    let { plot_data, lineGroup, line_group } = this.state;
    if (name === "color_name") {
      obj = {
        colorsArr: discreteColorsCollection[value]
      };
    } else if (name === "line_group") {
      obj = {
        line_style: lineGroup[value].group
      };
    } else if (name === "line_style") {
      lineGroup[line_group].group = value;
      plot_data[line_group].lineStyle.type = value;
    } else if (name === "line_width" || name === "line_opacity") {
      let lineType = name === "line_width" ? "width" : "opacity";
      plot_data.forEach(item => {
        item.lineStyle[lineType] = value;
      });
    }

    this.setState(
      {
        ...obj,
        lineGroup,
        plot_data,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.parallelChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputChange = (value, name) => {
    let { plot_data } = this.state;
    if (name === "line_width") {
      if (!lineRe.test(value)) return;
      plot_data.forEach(item => {
        item.lineStyle.width = value;
      });
    } else if (name === "line_opacity") {
      if (!opacityRe.test(value)) return;
      plot_data.forEach(item => {
        item.lineStyle.opacity = value;
      });
    } else if (name === "axis_line_width") {
      if (!axisLineRe.test(value)) return;
    }
    this.setState(
      {
        plot_data,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.parallelChart();
          this.updateFn();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
  };

  inputBlur = (value, type) => {
    let { plot_data } = this.state;
    if (!this.state[type]) {
      if (type === "line_width") {
        plot_data.forEach(item => {
          item.lineStyle.width = blurObj[type];
        });
      } else if (type === "line_opacity") {
        plot_data.forEach(item => {
          item.lineStyle.opacity = blurObj[type];
        });
      }
      this.setState(
        {
          [type]: blurObj[type]
        },
        () => {
          this.parallelChart();
          this.updateFn();
        }
      );
    }
  };
  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }

    if (key.includes("axisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#axisSet-title-color",
          "axisSet",
          "axis_title_color"
        );
        this.bindColpickMethods(
          "#axisSet-label-color",
          "axisSet",
          "axis_label_color"
        );
        this.bindColpickMethods(
          "#axisSet-line-color",
          "axisSet",
          "axis_line_color"
        );
      });
    }
    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#lgendSet-label-color",
          "legendSet",
          "legend_label_color"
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
            this.parallelChart();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  // 绘图放大
  zoomInFn = () => {
    let { zoomIn } = this.state;
    this.setState(
      {
        zoomIn: !zoomIn
      },
      () => {
        this.myEcharts.dispose();
        this.parallelChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-parallel svg");
    downloadImg(
      svg,
      "平行线图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  customColorChange = () => {
    this.setState({
      modalVisible: true
    });
  };

  selectColorCallback = (type, lineGroup, color_name) => {
    let obj = {};
    if (type === "ok") {
      let colorsArr = [];
      if (lineGroup.length >= discreteColorsCollection[color_name].length) {
        lineGroup.forEach(item => {
          colorsArr.push(item.color);
        });
      } else {
        discreteColorsCollection[color_name].forEach((item, index) => {
          colorsArr.push(
            lineGroup.length - 1 >= index ? lineGroup[index].color : item
          );
        });
      }
      obj = {
        colorsArr,
        color_name,
        lineGroup
      };
    }
    this.setState(
      {
        ...obj,
        modalVisible: false
      },
      () => {
        if (type === "ok") {
          this.updateFn();
          this.parallelChart();
        }
      }
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      zoomIn,
      columns,
      update,
      line_style,
      line_group,
      lineGroup,
      colorsArr,
      plot_data,
      project_id,
      dataSource,
      submitState,
      modalVisible,
      parallelAxis,
      plot_file_path,
      ...other
    } = this.state;
    return {
      ...other
    };
  };

  dataFn = (data, axisTitleArr, colorsArr) => {
    let lineGroup = [];
    let parallelAxis = [];
    axisTitleArr.forEach((item, index) => {
      parallelAxis.push({
        dim: index,
        name: item
      });
    });

    data.forEach((item, index) => {
      lineGroup.push({
        name: item.name,
        value: index,
        group: "solid",
        selected: !index,
        color: colorsArr[index % colorsArr.length]
      });
      item.type = "parallel";
      item.lineStyle = {
        type: "solid",
        width: 1,
        opacity: 1
      };
    });

    return {
      lineGroup,
      parallelAxis,
      line_group: 0,
      plot_data: data,
      line_style: "solid"
    };
  };

  // 绘图方法
  parallelChart = () => {
    const {
      parallelAxis,
      colorsArr,
      plot_data,
      lineGroup,
      layout,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color,

      axis_line_width,
      axis_line_style,
      axis_line_color,

      axis_title_font,
      axis_title_size,
      axis_title_color,

      legend_label_font,
      legend_label_size,
      legend_label_color
    } = this.state;

    if (!plot_data.length) return;

    let container = document.querySelector("#pci-img-parallel");
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    this.myEcharts.clear();
    let options = {
      backgroundColor: "#fff",
      color: colorsArr,
      title: {
        text: main_title,
        left: "center",
        padding: [10, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },

      legend: {
        bottom: 0,
        data: lineGroup,
        textStyle: {
          color: legend_label_color,
          fontFamily: legend_label_font,
          fontSize: legend_label_size
        }
      },
      tooltip: {},
      parallelAxis: parallelAxis,
      parallel: {
        top: "11%",
        right: "6%",
        left: "6%",
        layout: layout,
        parallelAxisDefault: {
          nameLocation: "end",
          nameTextStyle: {
            fontSize: axis_title_size,
            fontFamily: axis_title_font,
            color: axis_title_color
          },
          axisLine: {
            lineStyle: {
              type: axis_line_style,
              color: axis_line_color,
              width: axis_line_width
            }
          },
          axisLabel: {
            color: axis_label_color,
            fontSize: axis_label_size,
            fontFamily: axis_label_font
          }
        }
      },
      series: plot_data
    };
    this.myEcharts.setOption(options);
    // echarts自适应
    window.onresize = this.myEcharts.resize;
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  render() {
    const {
      tab,
      submitState,
      plot_file_path,
      zoomIn,
      columns,
      dataSource,
      line_group,
      lineGroup,
      layout,
      color_name,

      line_width,
      line_opacity,
      line_style,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      axis_label_font,
      axis_label_size,
      axis_label_color,
      axis_line_width,
      axis_line_style,
      axis_line_color,
      axis_title_font,
      axis_title_size,
      axis_title_color,

      legend_label_font,
      legend_label_size,
      legend_label_color,

      modalVisible
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ColorModalOtherComponent
            color_name={color_name}
            modalVisible={modalVisible}
            category_color={lineGroup}
            selectColorCallback={this.selectColorCallback}
          />
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="平行线图"
              helpBool={true}
              helpTitle="查看帮助"
              downloadState={true}
              zoomIn={this.zoomInFn}
              fullscreenState={true}
              downloadButton={this.downloadButton}
            />
            {/* 表格数据 */}
            <div
              style={{ display: "flex", alignItems: "center" }}
              className="pc-item1-img"
            >
              <div
                id="pci-img-parallel"
                className={`pci-img-parallel ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "80%",
                  minWidth: 500,
                  height: "100%",
                  top: "50%",
                  left: "50%",
                  paddingBottom: 20,
                  transform: "translate(-50%, -50%)"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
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
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    labelName="图表颜色"
                    customColor={true}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
                    }
                    customColorChange={this.customColorChange}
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
                      paddingLeft: 25
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图表方向"
                    iconArr={layoutArr}
                    checkedValue={layout}
                    multiCheckedIconStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      marginRight: 40
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "layout")
                    }
                  />
                </Panel>
                <Panel
                  key="trendLineSet"
                  header={
                    <TooltipComponent
                      content="趋势线设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <MultiSelectComponent
                    labelName="样式"
                    selectLeftValue={line_group}
                    selectRightValue={line_style}
                    selectLeftArr={lineGroup}
                    selectRightArr={lineFn()}
                    selectLeftChange={value =>
                      this.selectChange(value, "line_group")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "line_style")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      marginLeft: 25,
                      width: 86
                    }}
                    selectStyle={{
                      marginLeft: 4
                    }}
                  />
                  <NodeSizeInput
                    endMax={10}
                    step={0.1}
                    sliderMax={10}
                    labelName="粗细"
                    sliderValue={Number(line_width)}
                    sliderChange={value =>
                      this.selectChange(value, "line_width", "slider")
                    }
                    inputValue={line_width.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "line_width")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "line_width", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />
                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(line_opacity)}
                    sliderChange={value =>
                      this.selectChange(value, "line_opacity", "slider")
                    }
                    inputValue={line_opacity.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "line_opacity")
                    }
                    inputChange={e =>
                      this.inputChange(e.target.value, "line_opacity", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />
                </Panel>
                <Panel
                  key="axisSet"
                  header={
                    <TooltipComponent
                      content="坐标轴设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="标题样式"
                    colorBg={axis_title_color}
                    sizeValue={axis_title_size}
                    familyArr={familyStaticArr}
                    familyValue={axis_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="axisSet-title-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "axis_title_size" : "axis_title_font";
                      this.selectChange(value, font, "axisSet");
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
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    labelName="标签样式"
                    colorBg={axis_label_color}
                    sizeValue={axis_label_size}
                    familyArr={familyStaticArr}
                    familyValue={axis_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="axisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "axis_label_size" : "axis_label_font";
                      this.selectChange(value, font, "axisSet");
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
                      marginTop: 25
                    }}
                  />
                  <div
                    style={{
                      marginLeft: 25,
                      marginTop: 25,
                      fontSize: 14,
                      fontWeight: "bold",
                      fontFamily: "PingFang",
                      color: "rgba(0, 0, 0, 0.6)"
                    }}
                  >
                    轴线样式
                  </div>
                  <CustomColorComponent
                    colorBg={axis_line_color}
                    labelName="颜色"
                    colorClass="axisSet-line-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 9
                    }}
                    customTemplatStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                  <SelectComponent
                    labelName="样式"
                    value={axis_line_style}
                    selectArr={lineFn(160)}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginLeft: 5,
                      marginRight: 9
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      marginTop: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "axis_line_style")
                    }
                  />
                  <NodeSizeInput
                    endMax={5}
                    step={0.1}
                    sliderMax={5}
                    labelName="粗细"
                    sliderValue={Number(axis_line_width)}
                    sliderChange={value =>
                      this.selectChange(value, "axis_line_width", "slider")
                    }
                    inputValue={axis_line_width.toString()}
                    inputBlur={e =>
                      this.inputBlur(e.target.value, "axis_line_width")
                    }
                    inputChange={e =>
                      this.inputChange(
                        e.target.value,
                        "axis_line_width",
                        "input"
                      )
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 35
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 225
                    }}
                    inputWrapStyle={{
                      width: 225
                    }}
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "themeSet");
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
                </Panel>

                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={legend_label_color}
                    sizeValue={legend_label_size}
                    familyArr={familyStaticArr}
                    familyValue={legend_label_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="lgendSet-label-color"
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
