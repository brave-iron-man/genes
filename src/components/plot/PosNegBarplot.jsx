import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";
import * as echarts from "echarts";
import "echarts/extension/dataTool";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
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
  TooltipComponent,
  ZoomOutComponent,
  discreteColorsArr,
  ThemeSetComponent,
  CloudTitleComponent,
  ChartColorsComponent,
  ThemeSetRotateComponent,
  discreteColorsCollection
} from "../common/plotCommon/PlotComponent";
import { RadioWordwrap } from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import { history } from "../../App";
const { Panel } = Collapse;

let timer = null;
let timerSelect = null;

const sortArr = [
  {
    name: "不排序",
    value: ""
  },
  {
    name: "升序",
    value: "asc"
  },
  {
    name: "降序",
    value: "desc"
  }
];
const positionArr = [
  {
    name: "靠左",
    value: "left"
  },
  {
    name: "居中",
    value: "inside"
  },
  {
    name: "靠右",
    value: "right"
  }
];
const rotateArr = [0, 30, 45, 60, 90];
const xPositionArr = ["top", "bottom"];

export default class PosNegBarplot extends Component {
  state = {
    tab: 0,
    update: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",

    zoomIn: false,
    columns: [],
    plot_data: [],
    category: [],
    dataSource: [],

    sort: "",
    color_name: "NPG",
    position: "left",
    colorsArr: discreteColorsCollection["NPG"],

    main_title: "",
    main_title_font: "Arial",
    main_title_size: 14,
    main_title_color: "#000000",

    x_label_font: "Arial",
    x_label_size: 12,
    x_label_color: "#000000",
    x_label_rotate: 0,
    x_position: "bottom",

    y_label_font: "Arial",
    y_label_size: 12,
    y_label_color: "#000000"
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
    } else if (sessionStorage.getItem("PosNegBarplot")) {
      this.setState(
        {
          zoomIn: false,
          ...JSON.parse(sessionStorage.getItem("PosNegBarplot"))
        },
        () => {
          this.surfaceChart();
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    clearTimeout(timerSelect);
    sessionStorage.removeItem("PosNegBarplot");
  }

  // 示例接口
  sampleFn = type => {
    let { colorsArr } = this.state;
    handleFetchGet(cloudApi.PosNegBarplot)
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
              category: data.json.plot_data.category,
              ...this.dataFn(data.json.plot_data.data, colorsArr)
            };
          }
          this.setState(obj, () => {
            if (type === "default") {
              this.surfaceChart();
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
    handleFetchGet(`${cloudApi.PosNegBarplot}/${id}`)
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
              category: data.plot_data.plot_data.category,
              ...this.dataFn(data.plot_data.plot_data.data, colorsArr)
            },
            () => {
              this.surfaceChart();
              sessionStorage.setItem(
                "PosNegBarplot",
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
    const { plot_file_path, colorsArr } = this.state;
    if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.PosNegBarplot, {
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
            category: data.plot_data.plot_data.category,
            ...this.dataFn(data.plot_data.plot_data.data, colorsArr)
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
              this.surfaceChart();
              sessionStorage.setItem(
                "PosNegBarplot",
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
    handleFetchPut(cloudApi.PosNegBarplot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem("PosNegBarplot", JSON.stringify(this.state));
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  dataFn = (arr, colors) => {
    let plot_data = [];
    arr.forEach(item => {
      let value = item.value || item;
      plot_data.push({
        value: value,
        itemStyle: {
          color: value >= 0 ? colors[0] : colors[1]
        }
      });
    });
    return {
      plot_data
    };
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 选择类
  selectChange = (value, name, type) => {
    let obj = {};
    let { plot_data } = this.state;
    if (name === "color_name") {
      obj = {
        colorsArr: discreteColorsCollection[value],
        ...this.dataFn(plot_data, discreteColorsCollection[value])
      };
    }
    this.setState(
      {
        ...obj,
        [name]: value
      },
      () => {
        clearTimeout(timerSelect);
        timerSelect = setTimeout(() => {
          this.updateFn();
          this.surfaceChart();
          clearTimeout(timerSelect);
        }, 500);
      }
    );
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

    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-label-color",
          "xAxisSet",
          "x_label_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-label-color",
          "yAxisSet",
          "y_label_color"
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
      onBeforeShow: () => {
        $(type).colpickSetColor(obj[name], true);
      },
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.updateFn();
            this.surfaceChart();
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
        this.surfaceChart();
      }
    );
  };

  // 下载
  downloadButton = type => {
    const { plot_data } = this.state;
    if (!plot_data.length) return;
    let svg = document.querySelector("#pci-img-surface svg");
    downloadImg(
      svg,
      "正负坐标柱状图",
      type,
      svg.clientWidth,
      svg.clientHeight,
      handleFetchPostJson,
      message
    );
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      zoomIn,
      columns,
      update,
      category,
      colorsArr,
      plot_data,
      project_id,
      dataSource,
      submitState,
      plot_file_path,

      ...other
    } = this.state;
    return {
      ...other
    };
  };

  // 绘图方法
  surfaceChart = () => {
    const {
      plot_data,
      category,
      sort,
      position,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,
      x_position,

      y_label_font,
      y_label_size,
      y_label_color
    } = this.state;
    if (!plot_data.length) return;
    let categoryArr = [];
    let intNegArr = JSON.parse(JSON.stringify(plot_data));
    if (sort) {
      intNegArr.forEach((item, i) => {
        item.customeType = category[i];
      });
      if (sort === "desc") {
        intNegArr.sort(function (a, b) {
          return a.value - b.value;
        });
      } else {
        intNegArr.sort(function (a, b) {
          return b.value - a.value;
        });
      }
      intNegArr.forEach(item => {
        categoryArr.push(item.customeType);
      });
    }

    let container = document.querySelector("#pci-img-surface");
    this.myEcharts = echarts.init(container, null, { renderer: "svg" });
    this.myEcharts.clear();
    let options = {
      backgroundColor: "#fff",
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        }
      },
      title: {
        text: main_title,
        left: "center",
        padding: [30, 0, 0, 0],
        textStyle: {
          color: main_title_color,
          fontFamily: main_title_font,
          fontSize: main_title_size
        }
      },
      grid: {
        top: main_title && x_position === "top" ? 100 : 60,
        bottom: x_position === "bottom" ? 60 : 30
      },
      xAxis: {
        type: "value",
        position: x_position,
        axisLine: { show: true },
        axisLabel: {
          color: x_label_color,
          fontSize: x_label_size,
          rotate: x_label_rotate,
          fontFamily: x_label_font
        },
        splitLine: {
          show: false,
          lineStyle: {
            type: "dashed"
          }
        }
      },
      yAxis: {
        type: "category",
        axisLine: { show: true },
        axisLabel: {
          show: false
        },
        axisTick: { show: false },
        splitLine: { show: false },
        data: sort ? categoryArr : category
      },
      series: [
        {
          name: "value",
          type: "bar",
          label: {
            show: true,
            formatter: "{b}",
            color: y_label_color,
            fontFamily: y_label_font,
            fontSize: y_label_size,
            position: position
          },
          itemStyle: {
            opacity: 1
          },
          data: sort ? intNegArr : plot_data
        }
      ]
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
      sort,
      color_name,
      position,
      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_label_font,
      x_label_size,
      x_label_color,
      x_label_rotate,
      x_position,

      y_label_font,
      y_label_size,
      y_label_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <ZoomOutComponent zoomOut={zoomIn} zoomOutFn={this.zoomInFn} />
          <div
            className="plot-content-item1"
            style={{
              paddingBottom: 0
            }}
          >
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="正负坐标柱状图"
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
                id="pci-img-surface"
                className={`pci-img-surface ${
                  zoomIn ? " pci-img-svg--zoom" : ""
                }`}
                style={{
                  position: "absolute",
                  width: "100%",
                  minWidth: 500,
                  height: "100%"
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
                    customColor={false}
                    selectValue={color_name}
                    colorArrIcon={discreteColorsArr}
                    selectChange={value =>
                      this.selectChange(value, "color_name")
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
                      paddingLeft: 25
                    }}
                  />

                  <RadioWordwrap
                    value={sort}
                    labelName="数值排序"
                    radioArr={sortArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "sort")}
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
                  key="xAxisSet"
                  header={
                    <TooltipComponent
                      content="X轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateArr={rotateArr}
                    colorBg={x_label_color}
                    sizeValue={x_label_size}
                    familyValue={x_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    rotateValue={x_label_rotate}
                    colorClass="xAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "x_label_size"
                          : type === "rotate"
                          ? "x_label_rotate"
                          : "x_label_font";
                      this.selectChange(value, font, "xAxisSet");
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
                  />
                  <RadioWordwrap
                    value={x_position}
                    labelName="坐标轴位置"
                    radioArr={xPositionArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value =>
                      this.selectChange(value, "x_position")
                    }
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent
                      content="Y轴标签设置"
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_label_color}
                    sizeValue={y_label_size}
                    familyValue={y_label_font}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    colorClass="yAxisSet-label-color"
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_label_size" : "y_label_font";
                      this.selectChange(value, font, "yAxisSet");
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
                  />
                  <RadioWordwrap
                    value={position}
                    labelName="位置"
                    radioArr={positionArr}
                    radioStyle={{
                      paddingLeft: 25,
                      marginTop: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "position")}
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
