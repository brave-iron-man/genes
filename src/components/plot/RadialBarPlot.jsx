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
  ChartRadioComponent,
  downloadArr,
  ChartSelectPlotType,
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
highchartsMore(Highcharts);

const imageTypeArr = [
  {
    icon: "icon-g_stacking",
    selectIcon: "icon-stacking",
    name: "堆叠",
    value: "first"
  },
  {
    icon: "icon-g_normal",
    selectIcon: "icon-normal",
    name: "平铺",
    value: "second"
  }
];

class RadialBarPlot extends Component {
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
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        type: "first",
        opacity: 1,
        grid_line: true,
        end_angle: 270,
        orderBy: "none"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_text_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 14
      },
      yaxisParam: {
        y_text_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 14
      },
      legendParam: {
        legend_pos: "right",
        legend_title: "",
        legend_title_color: "#000000",
        legend_title_font: "Arial",
        legend_title_size: 14,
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
    if (getItem("RadialBarPlot")) {
      this.setState(
        {
          ...getItem("RadialBarPlot")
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
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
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
    let single_plot_data = {};
    if (plot_data.categories.length == 1) {
      let backup_plot_data = { categories: [], series: [] };
      plot_data.categories.forEach(item => {
        backup_plot_data.categories.push(item);
      });
      plot_data.series.forEach(item => {
        let obj = {};
        obj.data = [];
        obj.name = item.name;
        obj.data[0] = item.data[0];
        backup_plot_data.series.push(obj);
      });

      if (chartParam.orderBy == "none") {
        single_plot_data = plot_data;
      } else if (chartParam.orderBy == "number") {
        backup_plot_data.series.sort((a, b) => {
          return b.data[0] - a.data[0];
        });
        single_plot_data = backup_plot_data;
      } else {
        let new_plot_data = { categories: [], series: [] };
        let arr = [];
        plot_data.series.forEach(item => {
          arr.push(item.name);
        });
        arr.sort();
        new_plot_data.categories = arr;
        arr.forEach(item => {
          let obj = {};
          obj.data = [];
          obj.name = item;
          plot_data.series.forEach(data => {
            if (data.name == item) {
              obj.data[0] = data.data[0];
            }
          });
          new_plot_data.series.push(obj);
        });
        single_plot_data = new_plot_data;
      }
      this.setState({
        single_plot_data: single_plot_data
      });
    }
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          (plot_data.categories.length == 1
            ? single_plot_data
            : plot_data
          ).series.forEach((item, index) => {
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
    removeItem("RadialBarPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=RadialBarPlot").then(
      res => {
        if (res.data.code === 2000) {
          const data = res.data.data;
          const dataSource = dataReorganization(
            data.show_data.length > 51
              ? data.show_data.slice(0, 51)
              : data.show_data
          );
          const plot_data = res.data.json;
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

  formValueChange = (value, name, param, types) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      this.updateMethod(param, name);
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod(param);
    } else {
      legendParam[name] = value;
      if (types == "tag") {
        this.updateMethod(param, name, "tag");
      } else {
        this.updateMethod(param, name, "other");
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        legendParam: legendParam
      },
      () => {
        this.updateFn();
      }
    );
  };

  updateMethod = (type, name, tag) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (type == "chartParam") {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else if (name == "opacity") {
        this.RadialBarPlot.update({
          plotOptions: {
            column: {
              opacity: chartParam.opacity
            }
          }
        });
      } else if (name == "grid_line") {
        this.RadialBarPlot.update({
          xAxis: {
            gridLineWidth: chartParam.grid_line ? 1 : 0
          },
          yAxis: {
            gridLineWidth: chartParam.grid_line ? 1 : 0
          }
        });
      } else if (name == "type") {
        this.RadialBarPlot.update({
          chart: {
            type: chartParam.type == "first" ? "column" : "bar"
          }
        });
      } else if (name == "orderBy") {
        this.resizeChange("color_name");
      } else {
        this.RadialBarPlot.update({
          pane: {
            endAngle: chartParam.end_angle
          }
        });
      }
    } else if (type == "themeParam") {
      this.RadialBarPlot.update({
        title: {
          text: themeParam.main_title,
          style: {
            color: themeParam.main_title_color,
            fontFamily: themeParam.main_title_font,
            fontSize: themeParam.main_title_size
          }
        }
      });
    } else if (type == "xaxisParam") {
      this.RadialBarPlot.update({
        xAxis: {
          labels: {
            style: {
              fontSize: xaxisParam.x_text_size,
              fontFamily: xaxisParam.x_text_font,
              color: xaxisParam.x_text_color
            }
          }
        }
      });
    } else if (type == "yaxisParam") {
      this.RadialBarPlot.update({
        yAxis: {
          labels: {
            style: {
              fontSize: yaxisParam.y_text_size,
              fontFamily: yaxisParam.y_text_font,
              color: yaxisParam.y_text_color
            }
          }
        }
      });
    } else {
      if (tag == "tag") {
        this.RadialBarPlot.update({
          legend: {
            itemStyle: {
              color: legendParam.legend_text_color,
              fontFamily: legendParam.legend_text_font,
              fontSize: legendParam.legend_text_size
            }
          }
        });
      } else {
        if (name == "legend_pos") {
          this.createChart();
        } else {
          this.RadialBarPlot.update({
            legend: {
              title: {
                text: legendParam.legend_title,
                style: {
                  fontFamily: legendParam.legend_title_font,
                  fontSize: legendParam.legend_title_size,
                  color: legendParam.legend_title_color
                }
              }
            }
          });
        }
      }
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-color");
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
        } else if (val == ".xaxis-text-color") {
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-text-color") {
          this.updateMethod("yaxisParam");
        } else if (val == ".legend-color") {
          this.updateMethod("legendParam", key, "other");
        } else {
          this.updateMethod("legendParam", key, "tag");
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
      xaxisParam,
      yaxisParam,
      legendParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    );
    if (submit) {
      params.data_file = plot_file_path;
      params.plot_name = "RadialBarPlot";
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
          const plot_data = res.data.plot_data;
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
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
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
    setItem("RadialBarPlot", plotparams);
  };

  createChart = () => {
    let {
      plot_data,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      category_color
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    let single;
    let new_plot_data = {
      categories: [],
      series: [{ data: [], name: "value" }]
    };

    let chart_data = { categories: [], series: [] };
    if (plot_data.categories.length == 1) {
      single = true;
      this.state.single_plot_data.series.forEach((item, index) => {
        new_plot_data.categories.push(item.name);
        let obj = {};
        obj.color = category_color[index].color;
        obj.y = item.data[0];
        new_plot_data.series[0].data.push(obj);
      });
    } else {
      single = false;
      let other_data = [];
      plot_data.categories.forEach((item, index) => {
        plot_data.series.forEach(data => {
          let obj = {};
          obj.sample = item;
          obj.type = data.name;
          obj.value = data.data[index];
          other_data.push(obj);
        });
      });

      let number_data = [];
      for (let i = 0; i < plot_data.categories.length; i++) {
        number_data[i] = [];
      }
      plot_data.series.forEach(item => {
        item.data.forEach((data, index) => {
          number_data[index].push(data);
        });
      });
      let total_arr = [];
      number_data.forEach(item => {
        let total = item.reduce((prev, curr) => {
          return prev + curr;
        }, 0);
        total_arr.push(total);
      });
      let name_value_arr = [];
      plot_data.categories.forEach((item, index) => {
        let obj = {};
        obj.name = item;
        obj.value = total_arr[index];
        name_value_arr.push(obj);
      });
      plot_data.series.forEach(item => {
        let obj = {};
        obj.name = item.name;
        obj.data = [];
        chart_data.series.push(obj);
      });

      if (chartParam.orderBy == "number") {
        name_value_arr.sort((a, b) => {
          return b.value - a.value;
        });
        name_value_arr.forEach(item => {
          chart_data.categories.push(item.name);
        });
        chart_data.categories.forEach((item, index) => {
          other_data.forEach(data => {
            if (item == data.sample) {
              data.index = index;
            }
          });
        });
        chart_data.series.forEach(item => {
          other_data.forEach(data => {
            if (item.name == data.type) {
              item.data[data.index] = data.value;
            }
          });
        });
      } else if (chartParam.orderBy == "name") {
        let arr = [];
        plot_data.categories.forEach(item => {
          arr.push(item);
        });
        arr.sort();
        arr.forEach(item => {
          chart_data.categories.push(item);
        });
        chart_data.categories.forEach((item, index) => {
          other_data.forEach(data => {
            if (item == data.sample) {
              data.index = index;
            }
          });
        });
        chart_data.series.forEach(item => {
          other_data.forEach(data => {
            if (item.name == data.type) {
              item.data[data.index] = data.value;
            }
          });
        });
      } else {
        chart_data = plot_data;
      }
    }

    this.RadialBarPlot = Highcharts.chart("RadialBarPlot", {
      colors: colors,
      chart: {
        type: chartParam.type == "first" ? "column" : "bar",
        inverted: true,
        polar: true
      },
      exporting: {
        enabled: false
      },
      credits: { enabled: false },
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontFamily: themeParam.main_title_font,
          fontSize: themeParam.main_title_size
        }
      },
      tooltip: {
        outside: true
      },
      pane: {
        size: "90%",
        endAngle: chartParam.end_angle
      },
      xAxis: {
        tickInterval: 1,
        gridLineWidth: chartParam.grid_line ? 1 : 0,
        labels: {
          align: "right",
          allowOverlap: true,
          step: 1,
          y: 4,
          style: {
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font,
            color: xaxisParam.x_text_color
          }
        },
        lineWidth: 0,
        categories: single ? new_plot_data.categories : chart_data.categories
      },
      yAxis: {
        tickAmount: 6,
        lineWidth: 0,
        reversedStacks: false,
        endOnTick: true,
        showLastLabel: true,
        gridLineWidth: chartParam.grid_line ? 1 : 0,
        labels: {
          enabled: true,
          style: {
            color: yaxisParam.y_text_color,
            fontFamily: yaxisParam.y_text_font,
            fontSize: yaxisParam.y_text_size
          }
        }
      },
      legend: {
        enabled: single ? false : true,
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
        layout:
          legendParam.legend_pos == "left" || legendParam.legend_pos == "right"
            ? "vertical"
            : "horizontal",
        align:
          legendParam.legend_pos == "top"
            ? "center"
            : legendParam.legend_pos == "left"
            ? "left"
            : legendParam.legend_pos == "bottom"
            ? "center"
            : "right",
        verticalAlign:
          legendParam.legend_pos == "top"
            ? "top"
            : legendParam.legend_pos == "left"
            ? "middle"
            : legendParam.legend_pos == "bottom"
            ? "bottom"
            : "middle"
      },
      plotOptions: {
        column: {
          stacking: "normal",
          borderWidth: 0,
          pointPadding: 0,
          groupPadding: 0.15,
          opacity: chartParam.opacity
        }
      },
      series: single ? new_plot_data.series : chart_data.series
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
      prefix: "玉玦图",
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
      xaxisParam,
      yaxisParam,
      legendParam,
      chartOpen,
      chartState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      downloadUrl,
      category_color,
      modalVisible,
      resetColor,
      plot_data,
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
              title="交互玉玦图"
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
                  className="RadialBarPlot"
                  id="RadialBarPlot"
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
                {plot_data.categories && plot_data.categories.length !== 1 && (
                  <ChartSelectPlotType
                    {...{
                      imageTypeArr: imageTypeArr,
                      name: "type",
                      param: chartParam,
                      param_name: "chartParam",
                      formValueChange: this.formValueChange
                    }}
                  />
                )}

                <ChartCheckComponent
                  {...{
                    param_name: "chartParam",
                    name: "grid_line",
                    param: chartParam,
                    element_name: "图形样式",
                    check_name: "网格线",
                    formValueChange: this.formValueChange,
                    style:
                      plot_data.categories && plot_data.categories.length !== 1
                        ? { marginTop: 20 }
                        : {}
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
                    name: "end_angle",
                    element_name: "扇形角度",
                    formValueChange: this.formValueChange,
                    min: 0,
                    max: 360,
                    step: 10,
                    prevIcon: "icon-small_angle",
                    nextIcon: "icon-large_angle"
                  }}
                />
                <ChartRadioComponent
                  {...{
                    name: "orderBy",
                    param: chartParam,
                    param_name: "chartParam",
                    element_name: "排序方式",
                    radioArr: [
                      { name: "不排序", value: "none" },
                      { name: "按数值", value: "number" },
                      { name: "按名称", value: "name" }
                    ],
                    formValueChange: this.formValueChange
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
                  commonState: xaxisState,
                  diagramFn: () => {
                    this.diagramFn("xaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "X轴设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: xaxisParam,
                    param_name: "xaxisParam",
                    text_font: "x_text_font",
                    text_size: "x_text_size",
                    formValueChange: this.formValueChange,
                    classType: "xaxis-text-color",
                    color_key: "x_text_color"
                  }}
                />
              </CommonSetList>

              <CommonSetList
                {...{
                  commonState: yaxisState,
                  diagramFn: () => {
                    this.diagramFn("yaxisState");
                  },
                  chartOpen: chartOpen,
                  name: "Y轴设置"
                }}
              >
                <TagStyleComponent
                  {...{
                    param: yaxisParam,
                    param_name: "yaxisParam",
                    text_font: "y_text_font",
                    text_size: "y_text_size",
                    formValueChange: this.formValueChange,
                    classType: "yaxis-text-color",
                    color_key: "y_text_color"
                  }}
                />
              </CommonSetList>

              {plot_data.categories && plot_data.categories.length !== 1 && (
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
                  <TextStyleComponent
                    {...{
                      param: legendParam,
                      param_name: "legendParam",
                      title: "legend_title",
                      title_font: "legend_title_font",
                      title_size: "legend_title_size",
                      formValueChange: this.formValueChange,
                      classType: "legend-color",
                      color_key: "legend_title_color"
                    }}
                  />
                  <TagStyleComponent
                    {...{
                      param: legendParam,
                      param_name: "legendParam",
                      text_font: "legend_text_font",
                      text_size: "legend_text_size",
                      formValueChange: this.formValueChange,
                      classType: "legend-text-color",
                      color_key: "legend_text_color",
                      isTag: true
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
                </CommonSetList>
              )}
            </AdjustmentListContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RadialBarPlot;
