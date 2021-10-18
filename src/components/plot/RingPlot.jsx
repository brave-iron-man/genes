import React, { Component } from "react";
import * as echarts from "echarts";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod
} from "../../utils/tableMethods";
import {
  ChartColorSelect,
  TextStyleComponent,
  TagStyleComponent,
  ChartSelectPlotType,
  downloadArr,
  ChartSliderInputPlot,
  ChartCheckComponent,
  getTokenFn,
  valueArr,
  coloArr
} from "../common/analysisCommon/FormComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";

const imageTypeArr = [
  {
    icon: "icon-a-Ringpiechart",
    selectIcon: "icon-ring",
    name: "pie",
    value: true
  },
  {
    icon: "icon-g_dot_pie_chart",
    selectIcon: "icon-a-Dotpiechart",
    name: "custom",
    value: false
  }
];

class RingPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: 0,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      chartState: false,
      themeState: false,
      tagState: false,
      legendState: false,
      chartParam: {
        color_name: "fifth_color",
        opacity: 1,
        type: true,
        radius: 30
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 16,
        main_title_color: "#000000"
      },
      tagParam: {
        tag_enabled: true,
        label_font: "Arial",
        label_size: 14,
        label_color: "#000000"
      },
      legendParam: {
        legend_text_font: "Arial",
        legend_text_size: 16,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("RingPlot")) {
      this.setState(
        {
          ...getItem("RingPlot")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, themeParam, tagParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      tagParam: tagParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param["tagParam"][key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
        }
        let data = dataReorganization(data_file.show_data);
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            chartOpen: true,
            isFontweight: true,
            plot_data: plot_data
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const { plot_data, chartParam, category_color, old_obj } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            plot_data,
            color_arr,
            false,
            "name"
          );
          const old_data = getOldMethod(
            category_color_arr,
            old_obj,
            color_arr,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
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
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createChart();
          }
        );
      }
    }
  };

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("RingPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RingPlot").then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        const plot_data = res.data.json.plot_data;
        this.setState(
          {
            plot_file_path: data.data_path,
            downloadUrl: data.data_path,
            isFontweight: isFontweight,
            columns: dataSource.columns,
            data: dataSource.data,
            error: "",
            submitState: 0,
            plot_data: plot_data
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  fileTab = index => {
    if (!getTokenFn() && index !== 3) {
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

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) return;
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    this.updateMethod(param, name);
    if (name == "type" || name == "tag_enabled") {
      this.setState({}, () => {
        this.colorSelectWrap();
      });
    }
    this.updateFn();
  };

  updateMethod = (param, name) => {
    const { themeParam, tagParam, legendParam } = this.state;
    if (param == "chartParam") {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.resizeChange();
      }
    } else if (param == "themeParam") {
      this.myChart.setOption({
        title: {
          text: themeParam.main_title,
          textStyle: {
            color: themeParam.main_title_color,
            fontFamily: themeParam.main_title_font,
            fontSize: themeParam.main_title_size
          }
        }
      });
    } else if (param == "tagParam") {
      this.myChart.setOption({
        series: [
          {
            label: {
              show: tagParam.tag_enabled,
              color: tagParam.label_color,
              fontFamily: tagParam.label_font,
              fontSize: tagParam.label_size
            },
            labelLine: {
              show: tagParam.tag_enabled
            }
          }
        ]
      });
    } else {
      this.myChart.setOption({
        legend: {
          textStyle: {
            color: legendParam.legend_text_color,
            fontFamily: legendParam.legend_text_font,
            fontSize: legendParam.legend_text_size
          }
        }
      });
    }
  };

  colorSelectWrap = () => {
    const { themeParam, tagParam, legendParam } = this.state;
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".theme-color",
      "themeParam"
    );
    this.colorSelect(tagParam, "label_color", ".tag-text-color", "tagParam");
    this.colorSelect(
      legendParam,
      "legend_text_color",
      ".legend-text-color",
      "legendParam"
    );
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.updateFn();
        this.updateMethod(param_name);
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      tagParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "RingPlot";
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  submitImg = () => {
    if (!getTokenFn()) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/common_plot/", this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          const plot_data = res.data.plot_data.plot_data;
          this.setState(
            {
              submitState: 1,
              submitTxt: "提交绘图",
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              plot_data: plot_data
            },
            () => {
              this.saveArg();
              this.resizeChange("color_name");
            }
          );
        } else {
          this.setState({
            submitState: 0,
            submitTxt: "提交绘图"
          });
          message.error(res.data.message);
        }
      }
    );
  };

  updateFn = debounceOther(() => {
    handleFetchPut("/plottool/common_plot/", this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      tagParam: stateValue.tagParam,
      legendParam: stateValue.legendParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("RingPlot", plotparams);
  };

  parliamentLayout = (startAngle, endAngle, totalAngle, r0, r1, size) => {
    let rowsCount = Math.ceil((r1 - r0) / size),
      points = [],
      r = r0;
    for (let i = 0; i < rowsCount; i++) {
      let totalRingSeatsNumber = Math.round((totalAngle * r) / size),
        newSize = (totalAngle * r) / totalRingSeatsNumber;
      for (
        let k = Math.floor((startAngle * r) / newSize) * newSize;
        k < Math.floor((endAngle * r) / newSize) * newSize - 1e-6;
        k += newSize
      ) {
        let angle = k / r,
          x = Math.cos(angle) * r,
          y = Math.sin(angle) * r;
        points.push([x, y]);
      }
      r += size;
    }
    return points;
  };

  parliamentOption = () => {
    let { width, height, chartParam, plot_data, category_color } = this.state;
    let radius = [`${chartParam.radius}%`, "80%"];

    let defaultPalette = [];
    category_color.forEach(item => {
      defaultPalette.push(item.color);
    });

    let data = [];
    plot_data.forEach(item => {
      let obj = {};
      obj.name = item.name;
      obj.value = item.y;
      data.push(obj);
    });

    let sum = data.reduce((sum, cur) => {
        return sum + cur.value;
      }, 0),
      angles = [],
      startAngle = -Math.PI / 2,
      curAngle = startAngle;
    data.forEach(item => {
      angles.push(curAngle);
      curAngle += (item.value / sum) * Math.PI * 2;
    });
    angles.push(startAngle + Math.PI * 2);

    let series = [];
    let viewSize = Math.min(width, height),
      r0 = ((parseFloat(radius[0]) / 100) * viewSize) / 2,
      r1 = ((parseFloat(radius[1]) / 100) * viewSize) / 2,
      cx = width * 0.5,
      cy = height * 0.5,
      size = viewSize / 50;

    data.forEach((item, index) => {
      let points = this.parliamentLayout(
        angles[index],
        angles[index + 1],
        Math.PI * 2,
        r0,
        r1,
        size + 3
      );
      let obj = {
        type: "custom",
        name: item.name,
        data: [item],
        id: `distribution${index}`,
        coordinateSystem: null,
        renderItem: () => {
          return {
            type: "group",
            children: points.map(pt => {
              return {
                type: "circle",
                autoBatch: true,
                shape: {
                  cx: cx + pt[0],
                  cy: cy + pt[1],
                  r: size / 2
                },
                style: {
                  fill: defaultPalette[index]
                }
              };
            })
          };
        }
      };
      series.push(obj);
    });

    return { series: series };
  };

  createChart = () => {
    const {
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      plot_data,
      category_color
    } = this.state;

    let defaultPalette = [];
    category_color.forEach(item => {
      defaultPalette.push(item.color);
    });

    let data = [];
    plot_data.forEach(item => {
      let obj = {};
      obj.name = item.name;
      obj.value = item.y;
      data.push(obj);
    });

    let radius = [`${chartParam.radius}%`, "80%"];
    let series = this.parliamentOption();
    let otherOptions = {
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "3%",
        textStyle: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      color: defaultPalette,
      tooltip: {
        show: true,
        renderMode: "html",
        borderWidth: 0,
        padding: 0,
        formatter: params => {
          return `<div style='border: 1px solid ${params.color};box-shadow: 0 0 3px rgba(0, 0, 0, 0.3);border-radius: 5px;padding:5px 10px;display:flex;align-items:center;'>
          <span style='display:inline-block;height:12px;width:12px;border-radius:50%;margin-right:10px;background:${params.color}'></span>
          ${params.data.name}: ${params.data.value}</div>`;
        },
        extraCssText: "border: none;box-shadow:none"
      },
      legend: {
        show: true,
        top: "middle",
        right: "10",
        orient: "vertical",
        itemGap: 15,
        selectedMode: false,
        icon: "circle",
        textStyle: {
          color: legendParam.legend_text_color,
          fontFamily: legendParam.legend_text_font,
          fontSize: legendParam.legend_text_size
        }
      }
    };

    let pointOptions = Object.assign(series, otherOptions);

    let pieOption = {
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "3%",
        textStyle: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      color: defaultPalette,
      tooltip: {
        show: true,
        trigger: "item"
      },
      legend: {
        show: true,
        top: "middle",
        right: "10",
        orient: "vertical",
        itemGap: 15,
        icon: "circle",
        textStyle: {
          color: legendParam.legend_text_color,
          fontFamily: legendParam.legend_text_font,
          fontSize: legendParam.legend_text_size
        }
      },
      series: [
        {
          type: "pie",
          id: "distribution",
          radius: radius,
          label: {
            show: tagParam.tag_enabled,
            formatter: "{b}: {c}",
            color: tagParam.label_color,
            fontFamily: tagParam.label_font,
            fontSize: tagParam.label_size
          },
          labelLine: {
            show: tagParam.tag_enabled
          },
          itemStyle: {
            opacity: chartParam.opacity
          },
          data: data
        }
      ]
    };

    let options = chartParam.type ? pieOption : pointOptions;
    const chartDom = document.getElementById("RingPlot");
    this.myChart = echarts.init(chartDom, null, { renderer: "svg" });
    this.myChart.clear();
    this.myChart.setOption(options);
    this.myChart.resize();
  };

  downloadButton = value => {
    const svg = document.querySelector("#RingPlot").querySelector("svg");
    svg.removeAttribute("style");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "环形图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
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
      width,
      height,
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      isFontweight,
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      chartOpen,
      chartState,
      themeState,
      tagState,
      legendState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor,
      old_obj
    } = this.state;

    return (
      <div className="plot bar-plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="环形图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div className="plot-content-img-box" id="plot-content-img-box">
              <div className="plot-content-img-download">
                <div
                  className="RingPlot"
                  id="RingPlot"
                  style={{ width: width, height: height, marginTop: "20px" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
            />

            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    selectList: coloArr,
                    formValueChange: this.formValueChange,
                    modalContent: this.modalContent,
                    isModal: true
                  }}
                />
                <ChartSelectPlotType
                  {...{
                    imageTypeArr: imageTypeArr,
                    name: "type",
                    param: chartParam,
                    param_name: "chartParam",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "radius",
                    element_name: "环状大小",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 80,
                    step: 1,
                    prevIcon: "icon-no_ring",
                    nextIcon: "icon-big_ring",
                    style: { marginTop: "15px" }
                  }}
                />
                {chartParam.type && (
                  <ChartSliderInputPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "opacity",
                      element_name: "透明度",
                      formValueChange: this.formValueChange,
                      min: 0,
                      max: 1,
                      step: 0.1
                    }}
                  />
                )}
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: themeState,
                  diagramFn: () => {
                    this.diagramFn("themeState");
                  },
                  chartOpen: chartOpen,
                  name: "主标题设置"
                }}
              >
                <TextStyleComponent
                  {...{
                    param: themeParam,
                    param_name: "themeParam",
                    title: "main_title",
                    title_font: "main_title_font",
                    title_size: "main_title_size",
                    formValueChange: this.formValueChange,
                    classType: "theme-color",
                    color_key: "main_title_color"
                  }}
                />
              </CommonSetList>

              {chartParam.type && (
                <CommonSetList
                  {...{
                    commonState: tagState,
                    diagramFn: () => {
                      this.diagramFn("tagState");
                    },
                    chartOpen: chartOpen,
                    name: "标签设置"
                  }}
                >
                  <ChartCheckComponent
                    {...{
                      param: tagParam,
                      param_name: "tagParam",
                      name: "tag_enabled",
                      element_name: "标签",
                      check_name: "显示",
                      formValueChange: this.formValueChange,
                      style: { marginBottom: "30px" }
                    }}
                  />

                  {tagParam.tag_enabled ? (
                    <TagStyleComponent
                      {...{
                        param: tagParam,
                        param_name: "tagParam",
                        text_font: "label_font",
                        text_size: "label_size",
                        formValueChange: this.formValueChange,
                        classType: "tag-text-color",
                        color_key: "label_color",
                        style: { display: "none" },
                        styleOther: { marginTop: "30px" }
                      }}
                    />
                  ) : null}
                </CommonSetList>
              )}

              <CommonSetList
                {...{
                  commonState: legendState,
                  diagramFn: () => {
                    this.diagramFn("legendState");
                  },
                  chartOpen: chartOpen,
                  name: "图例设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    text_font: "legend_text_font",
                    text_size: "legend_text_size",
                    formValueChange: this.formValueChange,
                    classType: "legend-text-color",
                    color_key: "legend_text_color",
                    style: { display: "none" },
                    styleOther: { marginTop: "15px" }
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RingPlot;
