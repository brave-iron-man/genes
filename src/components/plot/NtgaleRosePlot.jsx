import React, { Component } from "react";
import * as d3 from "d3";
import { message } from "antd";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod
} from "../../utils/tableMethods";
import {
  TagStyleComponent,
  TextStyleComponent,
  valueArr,
  coloArr,
  heatMapcoloArr,
  heatMapColor,
  ChartColorSelect,
  ChartCheckComponent,
  ChartSliderInputPlot,
  ChartRadioComponent,
  downloadArr,
  getTokenFn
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
const echarts5 = require("../../utils/echarts.min.js");

class NtgaleRosePlot extends Component {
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
        color_type: "other",
        color_name: "first_color",
        color_name_gradient: "first_color",
        borderRadius: 10,
        decal: false,
        opacity: 1,
        width_coe: 0.95,
        height_coe: 0.95
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "14",
        main_title_color: "#000000"
      },
      tagParam: {
        tag_font: "Arial",
        tag_color: "#000000",
        tag_size: "14",
        tag_enabled: true
      },
      legendParam: {
        legend_enabled: true,
        legend_text_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "14",
        legend_pos: "right"
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      category_color_gradient: [],
      modalVisible_gradient: false,
      old_obj1: {},
      old_obj2: {}
    };
    this.timeOut = null;
    this.myChart = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("NtgaleRosePlot")) {
      this.setState(
        {
          ...getItem("NtgaleRosePlot")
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
            this.resizeChange(
              chartParam.color_type == "other"
                ? "color_name"
                : "color_name_gradient"
            );
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const {
      plot_data,
      category_color,
      chartParam,
      category_color_gradient,
      old_obj1,
      old_obj2
    } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          plot_data.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartParam.color_name][index];
            obj["name"] = item.name;
            obj["selected"] = index == 0 ? true : false;
            category_color1.push(obj);
          });

          let color_arr = valueArr[chartParam.color_name];
          const old_data1 = getOldMethod(
            category_color1,
            old_obj1,
            color_arr,
            chartParam.color_name
          );

          this.setState(
            {
              category_color: category_color1,
              resetColor: true,
              old_obj1: old_data1
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }

        if (
          category_color_gradient.length == 0 ||
          name == "color_name_gradient"
        ) {
          let category_color_gradient1 = [
            { name: "high", color: "", selected: true },
            { name: "middle", color: "", selected: false },
            { name: "lower", color: "", selected: false }
          ];
          const backup_data = [...heatMapColor[chartParam.color_name_gradient]];
          category_color_gradient1.forEach((item, index) => {
            item.color = backup_data[index];
          });

          let color_arr = heatMapColor[chartParam.color_name_gradient];
          const old_data2 = getOldMethod(
            category_color_gradient1,
            old_obj2,
            color_arr,
            "color_name_gradient"
          );

          this.setState(
            {
              category_color_gradient: category_color_gradient1,
              resetColor_gradient: true,
              old_obj2: old_data2
            },
            () => {
              this.setState({
                resetColor_gradient: false
              });
            }
          );
        }

        this.setState(
          {
            width: clientWidth * chartParam.width_coe,
            height: clientHeight * chartParam.height_coe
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
    removeItem("NtgaleRosePlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=NtgaleRosePlot").then(
      res => {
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
              this.resizeChange(
                this.state.chartParam.color_type == "other"
                  ? "color_name"
                  : "color_name_gradient"
              );
            }
          );
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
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
    const { chartParam, themeParam, tagParam, legendParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      this.updateMethod(param, name);
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "tagParam") {
      tagParam[name] = value;
      this.updateMethod(param, name);
    } else {
      legendParam[name] = value;
      this.updateMethod(param, name);
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        tagParam: tagParam,
        legendParam: legendParam
      },
      () => {
        if (name == "tag_enabled" || name == "legend_enabled") {
          this.colorSelectWrap();
        }
        this.updateFn();
      }
    );
  };

  updateMethod = (type, name) => {
    const { chartParam, themeParam, tagParam, legendParam } = this.state;
    if (type == "chartParam") {
      if (
        name == "color_name" ||
        name == "color_name_gradient" ||
        name == "color_type"
      ) {
        this.resizeChange(
          chartParam.color_type == "other"
            ? "color_name"
            : "color_name_gradient"
        );
      }
      if (name == "opacity") {
        this.myChart.setOption({
          series: [
            {
              itemStyle: {
                opacity: chartParam.opacity
              }
            }
          ]
        });
      }
      if (name == "borderRadius") {
        this.myChart.setOption({
          series: [
            {
              itemStyle: {
                borderRadius: chartParam.borderRadius + "%"
              }
            }
          ]
        });
      }
      if (name == "decal") {
        this.myChart.setOption({
          aria: {
            enabled: chartParam.decal,
            decal: {
              show: chartParam.decal
            }
          }
        });
      }
      if (name == "width_coe" || name == "height_coe") {
        this.resizeChange();
        this.myChart.resize();
      }
    } else if (type == "themeParam") {
      this.myChart.setOption({
        title: {
          text: themeParam.main_title,
          textStyle: {
            fontSize: themeParam.main_title_size,
            fontFamily: themeParam.main_title_font,
            color: themeParam.main_title_color
          }
        }
      });
    } else if (type == "tagParam") {
      if (name == "tag_enabled") {
        this.myChart.setOption({
          series: [
            {
              label: {
                show: tagParam.tag_enabled
              },
              labelLine: {
                show: tagParam.tag_enabled
              }
            }
          ]
        });
      } else {
        this.myChart.setOption({
          series: [
            {
              label: {
                color: tagParam.tag_color,
                fontFamily: tagParam.tag_font,
                fontSize: tagParam.tag_size
              }
            }
          ]
        });
      }
    } else {
      if (name == "legend_pos") {
        this.createChart();
      } else if (name == "legend_enabled") {
        this.createChart();
      } else {
        this.myChart.setOption({
          legend: {
            textStyle: {
              fontSize: legendParam.legend_text_size,
              fontFamily: legendParam.legend_text_font,
              color: legendParam.legend_text_color
            }
          }
        });
      }
    }
  };

  colorSelectWrap = () => {
    const { themeParam, tagParam, legendParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(tagParam, "tag_color", ".tag-text-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (val == ".theme-color") {
          this.updateMethod("themeParam");
        } else if (val == ".tag-text-color") {
          this.updateMethod("tagParam");
        } else {
          this.updateMethod("legendParam");
        }
        this.forceUpdate();
        this.updateFn();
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
      params.plot_name = "NtgaleRosePlot";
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
              this.resizeChange(
                this.state.chartParam.color_type == "other"
                  ? "color_name"
                  : "color_name_gradient"
              );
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
      old_obj1: stateValue.old_obj1,
      old_obj2: stateValue.old_obj2
    };
    setItem("NtgaleRosePlot", plotparams);
  };

  createChart = () => {
    const {
      plot_data,
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      category_color,
      category_color_gradient
    } = this.state;
    const textStyle = {
      fontSize: legendParam.legend_text_size,
      fontFamily: legendParam.legend_text_font,
      color: legendParam.legend_text_color
    };
    const color = [];
    category_color.forEach(item => {
      color.push(item.color);
    });

    let gradient_color = [],
      groupArr = [],
      new_color = [];
    category_color_gradient.forEach(item => {
      gradient_color.push(item.color);
    });
    for (let i = 0; i < plot_data.length; i++) {
      groupArr.push(i);
    }
    const colorMethod = d3
      .scaleLinear()
      .domain([0, (groupArr.length - 1) / 2, groupArr.length - 1])
      .range(gradient_color);
    groupArr.forEach((item, index) => {
      new_color.push(colorMethod(index));
    });

    const chartDom = document.getElementById("NtgaleRosePlot");
    this.myChart = echarts5.init(chartDom, null, { renderer: "svg" });
    this.myChart.clear();
    let option = {
      color: chartParam.color_type == "other" ? color : new_color,
      title: {
        text: themeParam.main_title,
        left: "center",
        top: "10",
        textStyle: {
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font,
          color: themeParam.main_title_color
        }
      },
      legend:
        legendParam.legend_pos == "right"
          ? {
              top: "middle",
              right: "0",
              orient: "vertical",
              textStyle: textStyle,
              show: legendParam.legend_enabled
            }
          : legendParam.legend_pos == "bottom"
          ? {
              bottom: "0",
              left: "center",
              orient: "horizontal",
              textStyle: textStyle,
              show: legendParam.legend_enabled
            }
          : legendParam.legend_pos == "top"
          ? {
              top: "40",
              left: "center",
              orient: "horizontal",
              textStyle: textStyle,
              show: legendParam.legend_enabled
            }
          : {
              top: "middle",
              left: "0",
              orient: "vertical",
              textStyle: textStyle,
              show: legendParam.legend_enabled
            },
      tooltip: {
        show: true
      },
      aria: {
        enabled: chartParam.decal,
        decal: {
          show: chartParam.decal
        }
      },
      series: [
        {
          data: plot_data,
          type: "pie",
          radius: legendParam.legend_enabled ? ["15%", "80%"] : ["15%", "90%"],
          center: legendParam.legend_enabled
            ? [
                legendParam.legend_pos == "left"
                  ? "60%"
                  : legendParam.legend_pos == "right"
                  ? "40%"
                  : "50%",
                legendParam.legend_pos == "top"
                  ? "60%"
                  : legendParam.legend_pos == "bottom"
                  ? "40%"
                  : "50%"
              ]
            : ["50%", "50%"],
          roseType: "area",
          itemStyle: {
            borderRadius: chartParam.borderRadius + "%",
            opacity: chartParam.opacity
          },
          label: {
            show: tagParam.tag_enabled,
            color: tagParam.tag_color,
            fontFamily: tagParam.tag_font,
            fontSize: tagParam.tag_size,
            formatter: "{b}: {c}"
          },
          labelLine: {
            show: tagParam.tag_enabled,
            smooth: true
          }
        }
      ]
    };
    this.myChart.setOption(option, true);
  };

  downloadButton = value => {
    const svg = document.querySelector("#NtgaleRosePlot").querySelector("svg");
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
      prefix: "南丁格尔玫瑰图",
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
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj1: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContentGradient = () => {
    this.setState({
      modalVisible_gradient: true
    });
  };

  handleCancel_gradient = () => {
    this.setState({
      modalVisible_gradient: false
    });
  };

  handleOk_gradient = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name_gradient = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible_gradient: false,
        category_color_gradient: old_obj.category_color,
        old_obj2: old_obj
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
      modalVisible,
      resetColor,
      category_color,
      modalVisible_gradient,
      resetColor_gradient,
      category_color_gradient,
      old_obj1,
      old_obj2
    } = this.state;

    return (
      <div className="plot bar-plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj1
          }}
        />
        <ColorModalComponent
          {...{
            modalVisible: modalVisible_gradient,
            handleCancel: this.handleCancel_gradient,
            handleOk: this.handleOk_gradient,
            category_color: category_color_gradient,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name_gradient,
            reset: resetColor_gradient,
            old_obj: old_obj2
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="南丁格尔玫瑰图"
              helpTitle="查看帮助"
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />

            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative"
              }}
            >
              <div className="plot-content-img-download">
                <div
                  className="NtgaleRosePlot"
                  id="NtgaleRosePlot"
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
                <ChartRadioComponent
                  {...{
                    name: "color_type",
                    param: chartParam,
                    param_name: "chartParam",
                    element_name: "颜色模式",
                    radioArr: [
                      { name: "离散色", value: "other" },
                      { name: "渐变色", value: "gradient" }
                    ],
                    formValueChange: this.formValueChange
                  }}
                />
                {chartParam.color_type == "other" ? (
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
                ) : (
                  <ChartColorSelect
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "color_name_gradient",
                      formValueChange: this.formValueChangeGradient,
                      selectList: heatMapcoloArr,
                      modalContent: this.modalContentGradient,
                      isModal: true
                    }}
                  />
                )}
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "opacity",
                    element_name: "透明度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 1,
                    step: 0.01
                  }}
                />
                <ChartCheckComponent
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "decal",
                    element_name: "纹理填充",
                    check_name: "显示",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "borderRadius",
                    element_name: "扇形圆角",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 100,
                    step: 1,
                    prevIcon: "icon-Sector_right_angle",
                    nextIcon: "icon-Scalloped_rounded_corners"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "width_coe",
                    element_name: "宽度",
                    formValueChange: this.formValueChange,
                    min: 0.7,
                    max: 1.5,
                    step: 0.01
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "height_coe",
                    element_name: "高度",
                    formValueChange: this.formValueChange,
                    min: 0.7,
                    max: 1.5,
                    step: 0.01
                  }}
                />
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
                {tagParam.tag_enabled && (
                  <TagStyleComponent
                    {...{
                      param: tagParam,
                      param_name: "tagParam",
                      text_font: "tag_font",
                      text_size: "tag_size",
                      formValueChange: this.formValueChange,
                      classType: "tag-text-color",
                      color_key: "tag_color",
                      style: { display: "none" },
                      styleOther: { marginTop: "15px" }
                    }}
                  />
                )}
              </CommonSetList>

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
                <ChartCheckComponent
                  {...{
                    param: legendParam,
                    param_name: "legendParam",
                    name: "legend_enabled",
                    element_name: "图例",
                    check_name: "显示",
                    formValueChange: this.formValueChange,
                    style: { marginBottom: "30px" }
                  }}
                />
                {legendParam.legend_enabled && (
                  <div>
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
                    <ChartRadioComponent
                      {...{
                        name: "legend_pos",
                        param: legendParam,
                        param_name: "legendParam",
                        element_name: "位置",
                        radioArr: [
                          { name: "上", value: "top" },
                          { name: "下", value: "bottom" },
                          { name: "左", value: "left" },
                          { name: "右", value: "right" }
                        ],
                        formValueChange: this.formValueChange,
                        style: { paddingTop: 0 }
                      }}
                    />
                  </div>
                )}
              </CommonSetList>
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default NtgaleRosePlot;
