import React, { Component } from "react";
import Highcharts from "highcharts";
import highchartsMore from "highcharts/highcharts-more";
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
  getOldMethod
} from "../../utils/tableMethods";
import {
  TagStyleComponent,
  TextStyleComponent,
  valueArr,
  coloArr,
  ChartColorSelect,
  ChartCheckComponent,
  ChartSliderInputPlot,
  downloadArr,
  getTokenFn,
  ChartCheckBoxPlot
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
highchartsMore(Highcharts);

class SectorPlot extends Component {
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
      chartParam: {
        color_name: "third_color",
        opacity: 1,
        inside_radius: 50,
        start_angle: 90,
        end_angle: 90,
        tag_pos: -10
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      tagParam: {
        type: true,
        number: true,
        // tag_enabled: true,
        tag_color: "#ffffff",
        tag_font: "Arial",
        tag_size: 12
      },
      legendParam: {
        legend_enabled: true,
        legend_text_color: "#000000",
        legend_text_size: 14,
        legend_text_font: "Arial"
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
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("SectorPlot")) {
      this.setState(
        {
          ...getItem("SectorPlot")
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
    const resize_node = document.getElementById("plot-content-img-box");
    let { chartParam, category_color, plot_data, old_obj } = this.state;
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
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            color_arr,
            chartParam.color_name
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
            width: clientWidth * 0.95,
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
    removeItem("SectorPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=SectorPlot").then(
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
              this.resizeChange("color_name");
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
    } else if (param == "legendParam") {
      legendParam[name] = value;
      this.updateMethod(param, name);
    } else {
      tagParam[name] = value;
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
        if (name == "number" || name == "type" || name == "legend_enabled") {
          this.colorSelectWrap();
        }
        this.updateFn();
      }
    );
  };

  updateMethod = (type, name) => {
    const { chartParam, themeParam, tagParam, legendParam } = this.state;
    if (type == "chartParam") {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else if (name == "opacity") {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              opacity: chartParam.opacity
            }
          }
        });
      } else if (name == "inside_radius") {
        this.SectorPlot.update({
          series: [
            {
              innerSize: `${chartParam.inside_radius}%`
            }
          ]
        });
      } else if (name == "start_angle") {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              startAngle: -chartParam.start_angle
            }
          }
        });
      } else if (name == "tag_pos") {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              dataLabels: {
                distance: `${chartParam.tag_pos}%`
              }
            }
          }
        });
      } else {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              endAngle: chartParam.end_angle
            }
          }
        });
      }
    } else if (type == "themeParam") {
      this.SectorPlot.update({
        title: {
          text: themeParam.main_title,
          style: {
            color: themeParam.main_title_color,
            fontFamily: themeParam.main_title_font,
            fontSize: themeParam.main_title_size
          }
        }
      });
    } else if (type == "legendParam") {
      if (name == "legend_enabled") {
        this.SectorPlot.update({
          legend: {
            enabled: legendParam.legend_enabled
          }
        });
      } else {
        this.SectorPlot.update({
          legend: {
            itemStyle: {
              color: legendParam.legend_text_color,
              fontFamily: legendParam.legend_text_font,
              fontSize: legendParam.legend_text_size
            }
          }
        });
      }
    } else {
      if (name == "type" || name == "number") {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              dataLabels: {
                formatter: function () {
                  if (tagParam.number && tagParam.type) {
                    return this.point.name + ": " + this.point.y;
                  } else if (tagParam.number && !tagParam.type) {
                    return this.point.y;
                  } else if (!tagParam.number && tagParam.type) {
                    return this.point.name;
                  }
                }
              }
            }
          }
        });
      } else {
        this.SectorPlot.update({
          plotOptions: {
            pie: {
              dataLabels: {
                style: {
                  color: tagParam.tag_color,
                  fontFamily: tagParam.tag_font,
                  fontSize: tagParam.tag_size
                }
              }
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
        } else if (val == ".legend-text-color") {
          this.updateMethod("legendParam");
        } else {
          this.updateMethod("tagParam");
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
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
      params.plot_name = "SectorPlot";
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
    setItem("SectorPlot", plotparams);
  };

  createChart = () => {
    let {
      plot_data,
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      category_color
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    this.SectorPlot = Highcharts.chart("SectorPlot", {
      title: {
        text: themeParam.main_title,
        align: "center",
        verticalAlign: "top",
        style: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      colors: colors,
      tooltip: {
        headerFormat: "{series.name}<br>",
        pointFormat: "{point.name}: <b>{point.y}</b>"
      },
      credits: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      legend: {
        title: {
          text: legendParam.legend_title,
          style: {
            fontFamily: legendParam.legend_title_font,
            fontSize: legendParam.legend_title_size,
            color: legendParam.legend_title_color
          }
        },
        itemStyle: {
          color: legendParam.legend_text_color,
          fontFamily: legendParam.legend_text_font,
          fontSize: legendParam.legend_text_size
        },
        itemMarginTop: 5,
        layout: "vertical",
        align: "right",
        verticalAlign: "middle"
      },
      plotOptions: {
        pie: {
          dataLabels: {
            formatter: function () {
              if (tagParam.number && tagParam.type) {
                return this.point.name + ": " + this.point.y;
              } else if (tagParam.number && !tagParam.type) {
                return this.point.y;
              } else if (!tagParam.number && tagParam.type) {
                return this.point.name;
              }
            },
            distance: `${chartParam.tag_pos}%`,
            style: {
              color: tagParam.tag_color,
              fontFamily: tagParam.tag_font,
              fontSize: tagParam.tag_size
            }
          },
          showInLegend: true,
          opacity: chartParam.opacity,
          startAngle: -chartParam.start_angle,
          endAngle: chartParam.end_angle,
          center: ["50%", "50%"]
        }
      },
      series: [
        {
          type: "pie",
          name: "",
          innerSize: `${chartParam.inside_radius}%`,
          data: plot_data
        }
      ]
    });
  };

  downloadButton = value => {
    const svg = document.querySelector(".highcharts-root");
    svg.removeAttribute("style");
    svg.removeAttribute("viewBox");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "扇形图",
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
            handleCancel: this.handleCancel,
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
              title="扇形图"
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
                  className="SectorPlot"
                  id="SectorPlot"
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
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "start_angle",
                    element_name: "开始角度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 180,
                    step: 10,
                    prevIcon: "icon-starting_angle",
                    nextIcon: "icon-starting_end_angle"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "end_angle",
                    element_name: "结束角度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 180,
                    step: 10,
                    prevIcon: "icon-starting_angle",
                    nextIcon: "icon-end_angle"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "tag_pos",
                    element_name: "标签位置",
                    formValueChange: this.formValueChange,
                    min: -100,
                    max: 100,
                    step: 10,
                    prevIcon: "icon-within_the_circle",
                    nextIcon: "icon-outside_the_circle"
                  }}
                />
                <ChartSliderInputPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "inside_radius",
                    element_name: "内径大小",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 100,
                    step: 1,
                    prevIcon: "icon-Small_inner_diameter",
                    nextIcon: "icon-large_inner_diameter"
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
                {/* <ChartCheckComponent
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
                /> */}
                <ChartCheckBoxPlot
                  {...{
                    param: tagParam,
                    param_name: "tagParam",
                    checkArr: [
                      { name: "type", check_name: "类别名称" },
                      { name: "number", check_name: "数值" }
                    ],
                    element_name: "标签",
                    formValueChange: this.formValueChange
                  }}
                />
                {(tagParam.type || tagParam.number) && (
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
                      styleOther: { marginTop: "30px" }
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

export default SectorPlot;
