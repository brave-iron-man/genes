import React, { Component } from "react";
import * as d3 from "d3";
import { message, Tabs, Slider, Select, Modal, Input, Table } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import { colorPrefix } from "../../utils/utils";
import {
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  stripscript
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  heatMapcoloArr,
  coloArr,
  valueArr,
  heatMapColor,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlotType,
  ChartCheckComponent,
  ChartSelectPlot,
  ChartRadioComponent,
  ChartInputPlot,
  getTokenFn,
  downloadArr
} from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../style/goEnrichmentPlot";

const { TabPane } = Tabs;
const imageTypeArr = [
  {
    icon: "icon-g_histogram",
    selectIcon: "icon-histogram",
    name: "垂直柱状图",
    value: "v"
  },
  {
    icon: "icon-g_cluster",
    selectIcon: "icon-cluster",
    name: "水平柱状图",
    value: "h"
  }
];

const { Option } = Select;
const { Search } = Input;

class KeggEnrichmentPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      imageType: true,
      project_id: "",
      tab: 0,
      plot_file_path: "",
      plot_file_path2: "",
      submitState: 0,
      columns: [],
      columns2: [],
      dataSource: [],
      dataSource2: [],
      activeKey: [],
      pathway: "ko",
      chartParam: {
        color_name: "first_color",
        color_name2: "first_color",
        add_grid: false,
        number: false,
        type: "h",
        isPvalue: "Pvalue",
        coefficient: 7,
        coefficient2: 0.75,
        bar_padding: 0.2
      },
      parameterParam: {
        padjustMethod: "BH",
        topN: "20"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000",
        main_title2: "",
        main_title_font2: "Arial",
        main_title_size2: 12,
        main_title_color2: "#000000"
      },
      xaxisParam: {
        x_title: "KEGG Pathway",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        x_title2: "Rich factor",
        x_title_font2: "Arial",
        x_title_size2: 12,
        x_title_color2: "#000000",
        x_text_font2: "Arial",
        x_text_size2: 12,
        x_text_color2: "#000000"
      },
      yaxisParam: {
        y_title: "-log10(P value)",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000",
        y_title2: "KEGG Pathway",
        y_title_font2: "Arial",
        y_title_size2: 12,
        y_title_color2: "#000000",
        y_text_font2: "Arial",
        y_text_size2: 12,
        y_text_color2: "#000000"
      },
      legendParam: {
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: 12,
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: 12,
        legend_text_color2: "#000000"
      },
      bar_width: 0,
      bar_height: 0,
      bar_margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      },
      container_width: 500,
      widthSecond: 0,
      middleRect: 220,
      heightSecond: 0,
      margin: {
        top: 40,
        left: 80,
        bottom: 50,
        right: 120
      },
      second_y_max_length: 0,
      plot_data: {},
      selectedValue: ["v", "h"],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {},
      visible: false,
      input_str: "",
      short_name: "",
      total: 0,
      current: 1,
      pageSize: 5,
      dataSource_modal: []
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getData(this.state.current, this.state.input_str);
    if (getItem("KeggEnrichmentPlot")) {
      this.setState(
        {
          ...getItem("KeggEnrichmentPlot")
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

  getData = (current, input_str) => {
    handleFetchPostJson("/plottool/sepcies/", {
      page: current,
      input_str: input_str
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            dataSource_modal: res.data.result_list,
            total: res.data.total_page
          },
          () => {
            const value = stripscript(this.state.short_name);
            $(`.select-button${value}`).css("color", "#1890ff");
            $(`.modal-table-div[value != select-button${value}]`).css(
              "color",
              "rgba(0,0,0,0.6)"
            );
          }
        );
      }
    });
  };

  selectPathway = value => {
    if (value == "other-select-icon") {
      this.setState(
        {
          visible: true,
          short_name: this.state.pathway
        },
        () => {
          if (this.state.pathway !== "") {
            const value = stripscript(this.state.pathway);
            setTimeout(() => {
              $(`.select-button${value}`).css("color", "#1890ff");
              $(`.modal-table-div[value != select-button${value}]`).css(
                "color",
                "rgba(0,0,0,0.6)"
              );
            }, 100);
          }
        }
      );
    } else {
      this.pathWaycallBack(value);
      this.setState({
        short_name: value
      });
    }
  };

  createComparison = () => {
    this.setState({
      visible: false
    });
    this.pathWaycallBack(this.state.short_name);
  };

  cancelClick = () => {
    this.setState({
      visible: false
    });
  };

  searchMethod = value => {
    this.setState({
      input_str: value
    });
    this.getData(this.state.page, value);
  };

  pageChage = page => {
    this.setState({ current: page });
    this.getData(page, this.state.input_str);
  };

  selectRow = record => {
    this.setState({
      short_name: record.short_name
    });
    const value = stripscript(record.short_name);
    $(`.select-button${value}`).css("color", "#1890ff");
    $(`.modal-table-div[value != select-button${value}]`).css(
      "color",
      "rgba(0,0,0,0.6)"
    );
  };

  previewData = project_id => {
    let { chartParam, themeParam, xaxisParam, yaxisParam, parameterParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      parameterParam: parameterParam
    };
    handleFetchGet(`${cloudApi.KEGGenrich}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let annotation_data = res.data.annotation_data,
          genelist_data = res.data.genelist_data,
          param_data = res.data.param_data,
          plot_data = res.data.json;
        for (let key in param_data) {
          let value = param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        let data1 = dataReorganization(
          annotation_data.show_data.length > 51
            ? annotation_data.show_data.slice(0, 51)
            : annotation_data.show_data
        );
        let data2 = dataReorganization(
          genelist_data.show_data.length > 51
            ? genelist_data.show_data.slice(0, 51)
            : genelist_data.show_data
        );
        const Pathway = plot_data.Pathway;
        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: annotation_data.data_path,
            plot_file_path2: genelist_data.data_path,
            dataSource: data1.data,
            columns: data1.columns,
            dataSource2: data2.data,
            columns2: data2.columns,
            tab: 1,
            chartOpen: true,
            second_y_max_length: second_y_max_length,
            plot_data: plot_data,
            pathway: param_data.pathway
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
    const {
      second_y_max_length,
      imageType,
      middleRect,
      plot_data,
      bar_margin,
      chartParam,
      category_color,
      old_obj
    } = this.state;
    const resize_node = document.getElementById("plot-content-img-box");

    const maxLength = d3.max(plot_data.Pathway, d => {
      return d.length;
    });
    const maxCategoryLength = d3.max(plot_data.category, d => {
      return d.length;
    });
    const maxlogPvalue = d3.max(plot_data.logPvalue, d => {
      return d;
    });

    let category_color1 = [];
    if (category_color.length == 0 || name == "color_name") {
      let new_color_arr = [...valueArr[chartParam.color_name]].splice(
        0,
        [...new Set([...plot_data.category])].length
      );
      let new_category = [...new Set([...plot_data.category])];
      new_color_arr.forEach((item, index) => {
        let obj = {};
        obj.color = item;
        obj.name = new_category[index];
        obj.selected = index == 0 ? true : false;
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

    const maxWidth = maxLength * chartParam.coefficient;
    const maxCategoryWidth = maxCategoryLength * 7;
    let rectWidth = 350,
      rectHeight = 350;

    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.state.margin.left = second_y_max_length * 6;
        this.setState(
          {
            container_width: clientWidth * 0.95,
            heightSecond: clientHeight * 0.8,
            widthSecond:
              second_y_max_length * 6 + middleRect + this.state.margin.right
          },
          () => {
            if (imageType) {
              if (this.state.chartParam.type === "h") {
                bar_margin.left = maxWidth;
                bar_margin.right = maxCategoryWidth + 100;
                bar_margin.top = 50;
                bar_margin.bottom = 70;
                this.setState(
                  {
                    bar_width: bar_margin.left + rectWidth + bar_margin.right,
                    bar_height: clientHeight * chartParam.coefficient2,
                    rectWidth: rectWidth,
                    maxlogPvalue: maxlogPvalue
                  },
                  () => {
                    this.createBar();
                  }
                );
              } else {
                bar_margin.left = 70;
                bar_margin.right = maxCategoryWidth + 100;
                bar_margin.top = 50;
                bar_margin.bottom = maxWidth;
                this.setState(
                  {
                    bar_width: clientWidth * chartParam.coefficient2,
                    bar_height: bar_margin.top + rectHeight + bar_margin.bottom,
                    rectHeight: rectHeight,
                    maxlogPvalue: maxlogPvalue
                  },
                  () => {
                    this.createBar();
                  }
                );
              }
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

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("KeggEnrichmentPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.KEGGenrich).then(res => {
      if (res.data.code === 2000) {
        let data_origin = { show_data: res.data.annotation_data.show_data };
        let data_origin2 = { show_data: res.data.genelist_data.show_data };
        let data1 = dataReorganization(
          data_origin.show_data.length > 51
            ? data_origin.show_data.slice(0, 51)
            : data_origin.show_data
        );
        let newShow = [];
        newShow.push(["genelist"]);
        if (data_origin2.show_data.length > 0) {
          data_origin2.show_data.slice(0, 51).forEach(item => {
            let arr = [];
            arr[0] = item[0];
            newShow.push(arr);
          });
        }
        let data2 = dataReorganization(newShow);
        const plot_data = res.data.json;
        const Pathway = plot_data.Pathway;

        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });

        this.setState(
          {
            dataSource: data1.data,
            columns: data1.columns,
            dataSource2: data2.data,
            columns2: data2.columns,
            plot_file_path: res.data.annotation_data.data_path,
            plot_file_path2: res.data.genelist_data.data_path,
            submitState: 0,
            second_y_max_length: second_y_max_length,
            plot_data: plot_data
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      }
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
    plot_param.pathway = this.state.pathway;
    params.annotation_file = plot_file_path;
    params.genelist_file = plot_file_path2;
    params.plot_param = plot_param;
    return params;
  };

  submitImg = () => {
    let params = this.paramsFn();
    if (params.plot_param.pathway == "") {
      message.warning("请选择参考物种");
      return false;
    }
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.KEGGenrich, params).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data;
        const Pathway = plot_data.Pathway;
        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });
        this.setState(
          {
            second_y_max_length: second_y_max_length,
            plot_data: plot_data,
            chartOpen: true,
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
          },
          () => {
            this.saveArg();
            this.resizeChange("color_name");
          }
        );
      } else {
        this.setState({
          submitState: 0
        });
        message.error(res.data.message);
      }
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      project_id,
      parameterParam,
      isParameter
    } = this.state;
    let params = {};
    params.project_id = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    );
    params.plot_param = plot_param;
    handleFetchPut(cloudApi.KEGGenrich, params).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data;
        const Pathway = plot_data.Pathway;
        const second_y_max_length = d3.max(Pathway, item => {
          return item.length;
        });
        this.setState(
          {
            second_y_max_length: second_y_max_length,
            plot_data: plot_data,
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
          },
          () => {
            this.saveArg();
            if (isParameter) {
              this.resizeChange("color_name");
            }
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
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      parameterParam: stateValue.parameterParam,
      dataSource: stateValue.dataSource,
      columns: stateValue.columns,
      dataSource2: stateValue.dataSource2,
      columns2: stateValue.columns2,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      pathway: stateValue.pathway,
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      second_y_max_length: stateValue.second_y_max_length,
      plot_data: stateValue.plot_data,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("KeggEnrichmentPlot", plotparams);
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  pathWaycallBack = value => {
    this.setState({
      pathway: value
    });
  };

  formValueChange = (value, name, param, imageTypes, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, parameterParam } =
      this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (imageTypes == "bar") {
        if (name == "type") {
          chartParam.coefficient2 = value === "h" ? 0.8 : 0.9;
        }
        this.resizeChange(name);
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
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod(param, imageTypes);
      if (types == "tag") {
        this.updateMethodTag(param, imageTypes);
      }
    } else {
      parameterParam[name] = value;
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam,
        parameterParam: parameterParam,
        isParameter: param == "parameterParam" ? true : false
      },
      () => {
        this.updateFn();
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
        d3.select(".bar-xAxis-container")
          .selectAll("text")
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_text_font);
      }
    } else {
      if (imageTypes == "factor") {
        d3.select(".yAxis-container")
          .selectAll("text")
          .attr("fill", yaxisParam.y_text_color2)
          .attr("font-size", yaxisParam.y_text_size2)
          .attr("font-family", yaxisParam.y_text_font2);
      } else {
        d3.select(".bar-yAxis-container")
          .selectAll("text")
          .attr("fill", yaxisParam.y_text_color)
          .attr("font-size", yaxisParam.y_text_size)
          .attr("font-family", yaxisParam.y_text_font);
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
        d3.select(".bar-main-title-container")
          .selectAll("text")
          .text(themeParam.main_title)
          .attr("fill", themeParam.main_title_color)
          .attr("font-size", themeParam.main_title_size)
          .attr("font-family", themeParam.main_title_font);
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
        d3.select(".bar-xAxis-title-container")
          .selectAll("text")
          .text(xaxisParam.x_title)
          .attr("fill", xaxisParam.x_title_color)
          .attr("font-size", xaxisParam.x_title_size)
          .attr("font-family", xaxisParam.x_title_font);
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
        d3.select(".bar-yAxis-title-container")
          .selectAll("text")
          .text(yaxisParam.y_title)
          .attr("fill", yaxisParam.y_title_color)
          .attr("font-size", yaxisParam.y_title_size)
          .attr("font-family", yaxisParam.y_title_font);
      }
    }
  };

  plotStyleFn = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e;
    this.setState(
      {
        chartParam: chartParam,
        isParameter: false
      },
      () => {
        this.updateFn();
        this.resizeChange();
      }
    );
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e;
    this.setState(
      {
        chartParam: chartParam,
        isParameter: false
      },
      () => {
        this.createFactor();
        this.updateFn();
      }
    );
  };

  transparencyChange = (value, key) => {
    const chartParam = this.state.chartParam;
    chartParam[key] = value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.updateFn();
        this.resizeChange();
      }
    );
  };

  colorSelectWrap = () => {
    this.colorSelect(".chartparam-color");
    this.colorSelect(".theme-color");
    this.colorSelect(".xaxis-color");
    this.colorSelect(".yaxis-color");
    this.colorSelect(".xaxis-text-color");
    this.colorSelect(".yaxis-text-color");
  };

  fixColor = val => {
    let { themeParam, chartParam, xaxisParam, yaxisParam } = this.state;
    if (val == ".theme-color") {
      return colorPrefix(themeParam.main_title_color);
    } else if (val == ".chartparam-color") {
      return colorPrefix(chartParam.text_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    }
  };

  colorSelect = val => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      onSubmit: (hsb, hex, rgb, el) => {
        let { imageType, themeParam, chartParam, xaxisParam, yaxisParam } =
          this.state;
        if (val == ".theme-color") {
          themeParam[imageType ? "main_title_color" : "main_title_color2"] =
            "#" + hex;
          this.updateMethod("themeParam", imageType ? "bar" : "factor");
        } else if (val == ".chartparam-color") {
          chartParam[imageType ? "text_color" : "text_color2"] = "#" + hex;
          this.updateMethod("chartParam", imageType ? "bar" : "factor");
        } else if (val == ".xaxis-color") {
          xaxisParam[imageType ? "x_title_color" : "x_title_color2"] =
            "#" + hex;
          this.updateMethod("xaxisParam", imageType ? "bar" : "factor");
        } else if (val == ".yaxis-color") {
          yaxisParam[imageType ? "y_title_color" : "y_title_color2"] =
            "#" + hex;
          this.updateMethod("yaxisParam", imageType ? "bar" : "factor");
        } else if (val == ".xaxis-text-color") {
          xaxisParam[imageType ? "x_text_color" : "x_text_color2"] = "#" + hex;
          this.updateMethodTag("xaxisParam", imageType ? "bar" : "factor");
        } else if (val == ".yaxis-text-color") {
          yaxisParam[imageType ? "y_text_color" : "y_text_color2"] = "#" + hex;
          this.updateMethodTag("yaxisParam", imageType ? "bar" : "factor");
        }
        this.setState(
          {
            isParameter: false,
            chartParam: chartParam,
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam
          },
          () => {
            this.updateFn();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  dataMethod = plot_data => {
    const Pvalue = plot_data.Pvalue,
      logPvalue = plot_data.logPvalue,
      Pathway = plot_data.Pathway,
      category = [...plot_data.category],
      category1 = [...new Set(category)];
    let series = [];
    let obj_other = {};
    category1.forEach(item => {
      obj_other[item] = [];
      category.forEach((data, index) => {
        if (item === data) {
          let obj = {};
          obj.category_tips = data;
          obj.Pvalue = Pvalue[index];
          obj.logPvalue = logPvalue[index];
          obj.Pathway = Pathway[index];
          obj_other[item].push(obj);
        }
      });
    });

    for (let key in obj_other) {
      obj_other[key].forEach(item => {
        series.push(item);
      });
    }
    let Pathway_new = [];
    series.forEach(item => {
      Pathway_new.push(item.Pathway);
    });
    return { series: series, Pathway: Pathway_new, category: category1 };
  };

  createBar = () => {
    const {
      bar_width,
      bar_height,
      bar_margin,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      rectWidth,
      rectHeight,
      maxlogPvalue,
      plot_data,
      category_color
    } = this.state;
    let data = this.dataMethod(plot_data);
    d3.selectAll(".charts").select("svg").remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "goenrich")
      .attr("width", bar_width)
      .attr("height", bar_height);

    const legend_container = svg
      .append("g")
      .attr(
        "transform",
        `translate(${bar_width - bar_margin.right + 40},${bar_margin.top})`
      )
      .attr("class", "legend-container");

    legend_container
      .selectAll(".legend-rect-detail")
      .data(data.category)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, index) => {
        return 25 * index + 10;
      })
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", (d, index) => {
        return category_color[index].color;
      });

    legend_container
      .selectAll(".legend-text-detail")
      .data(data.category)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, index) => {
        return 25 * index + 22;
      });

    if (chartParam.type == "h") {
      const xScale = d3
        .scaleBand()
        .domain(data.Pathway)
        .rangeRound([bar_margin.top, bar_height - bar_margin.bottom])
        .padding(Number(chartParam.bar_padding));

      let yMax =
        d3.ticks(0, maxlogPvalue, 10)[
          d3.ticks(0, maxlogPvalue, 10).length - 1
        ] + d3.tickStep(0, maxlogPvalue, 10);

      const yScale = d3
        .scaleLinear()
        .range([bar_margin.left, bar_margin.left + rectWidth])
        .domain([0, yMax]);

      const yAxis = d3.axisBottom(yScale);
      const xAxis = d3.axisLeft(xScale);

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},0)`)
        .attr("class", "bar-xAxis-container")
        .call(xAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-xAxis-text")
            .attr("fill", xaxisParam.x_text_color)
            .attr("font-size", xaxisParam.x_text_size)
            .attr("font-family", xaxisParam.x_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(0,${bar_height - bar_margin.bottom})`)
        .attr("class", "bar-yAxis-container")
        .call(yAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-yAxis-text")
            .attr("fill", yaxisParam.y_text_color)
            .attr("font-size", yaxisParam.y_text_size)
            .attr("font-family", yaxisParam.y_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-text-container")
        .selectAll(".bar-text-details")
        .data(data.series)
        .enter()
        .append("text")
        .text(d => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", d => {
          return yScale(d.logPvalue) - yScale(0) + 20;
        })
        .attr("y", d => {
          return xScale(d.Pathway) + xScale.bandwidth() / 2 + 5;
        })
        .attr("display", chartParam.number ? "block" : "none")
        .attr("font-size", 12);

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-container")
        .selectAll(".bar-detail")
        .data(data.series)
        .enter()
        .append("rect")
        .attr("x", 0)
        .attr("y", d => {
          return xScale(d.Pathway);
        })
        .attr("height", xScale.bandwidth())
        .attr("cursor", "pointer")
        .on("mousemove", function (e) {
          let x_offset = d3.mouse(this)[0];
          let y_offset = d3.mouse(this)[1];
          d3.select(".tool-tips-container")
            .style("display", "block")
            .style("left", x_offset + bar_margin.left + 20 + "px")
            .style("top", y_offset + "px")
            .style("border-color", d3.select(this).attr("fill"));
          d3.select(".name").text(e.Pathway);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", d => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .transition()
        .duration(1000)
        .attr("width", d => {
          return yScale(d.logPvalue) - yScale(0);
        });

      svg
        .append("g")
        .attr(
          "transform",
          `translate(${bar_margin.left + rectWidth / 2},${bar_margin.top / 2})`
        )
        .attr("class", "bar-main-title-container")
        .append("text")
        .text(themeParam.main_title)
        .attr("text-anchor", "middle")
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font)
        .attr("color", themeParam.main_title_color);

      svg
        .append("g")
        .attr("class", "bar-xAxis-title-container")
        .attr(
          "transform",
          `translate(${20},${
            bar_margin.top +
            (bar_height - bar_margin.top - bar_margin.bottom) / 2
          }) rotate(-90)`
        )
        .append("text")
        .text(xaxisParam.x_title)
        .attr("class", "bar-xAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);

      svg
        .append("g")
        .attr("class", "bar-yAxis-title-container")
        .attr(
          "transform",
          `translate(${bar_margin.left + rectWidth / 2},${
            bar_height - bar_margin.bottom + 40
          })`
        )
        .append("text")
        .text(yaxisParam.y_title)
        .attr("class", "bar-yAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else {
      const xScale = d3
        .scaleBand()
        .domain(data.Pathway)
        .rangeRound([bar_margin.left, bar_width - bar_margin.right])
        .padding(Number(chartParam.bar_padding));

      let yMax =
        d3.ticks(0, maxlogPvalue, 10)[
          d3.ticks(0, maxlogPvalue, 10).length - 1
        ] + d3.tickStep(0, maxlogPvalue, 10);

      const yScale = d3
        .scaleLinear()
        .range([bar_margin.top + rectHeight, bar_margin.top])
        .domain([0, yMax]);

      const yAxis = d3.axisLeft(yScale);
      const xAxis = d3.axisBottom(xScale);

      svg
        .append("g")
        .attr("transform", `translate(${0},${bar_margin.top + rectHeight})`)
        .attr("class", "bar-xAxis-container")
        .call(xAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-xAxis-text")
            .attr("transform", `rotate(90 1 13)`)
            .attr("text-anchor", "start")
            .attr("fill", xaxisParam.x_text_color)
            .attr("font-size", xaxisParam.x_text_size)
            .attr("font-family", xaxisParam.x_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${bar_margin.left},${0})`)
        .attr("class", "bar-yAxis-container")
        .call(yAxis)
        .call(g => {
          g.selectAll("text")
            .attr("class", "bar-yAxis-text")
            .attr("fill", yaxisParam.y_text_color)
            .attr("font-size", yaxisParam.y_text_size)
            .attr("font-family", yaxisParam.y_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(${0},${0})`)
        .attr("class", "bar-text-container")
        .selectAll(".bar-text-details")
        .data(data.series)
        .enter()
        .append("text")
        .text(d => {
          return d.logPvalue;
        })
        .attr("text-anchor", "middle")
        .attr("x", d => {
          return xScale(d.Pathway) + xScale.bandwidth() / 2;
        })
        .attr("y", d => {
          return (
            bar_margin.top + rectHeight - (-yScale(d.logPvalue) + yScale(0)) - 5
          );
        })
        .attr("display", chartParam.number ? "block" : "none")
        .attr("font-size", 12);

      svg
        .append("g")
        .attr("transform", `translate(${0},${0})`)
        .attr("class", "bar-container")
        .selectAll(".bar-detail")
        .data(data.series)
        .enter()
        .append("rect")
        .attr("x", d => {
          return xScale(d.Pathway);
        })

        .attr("width", xScale.bandwidth())
        .on("mousemove", function (e) {
          let x_offset = d3.mouse(this)[0];
          let y_offset = d3.mouse(this)[1];
          d3.select(".tool-tips-container")
            .style("display", "block")
            .style("left", x_offset + 20 + "px")
            .style("top", y_offset + "px")
            .style("border-color", d3.select(this).attr("fill"));
          d3.select(".name").text(e.Pathway);
          d3.select(".category-name").text(`category: ${e.category_tips}`);
          d3.select(".value").text(`Pvalue: ${e.Pvalue}`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips-container").style("display", "none");
        })
        .attr("fill", d => {
          return category_color[data.category.indexOf(d.category_tips)].color;
        })
        .attr("y", yScale(0))
        .transition()
        .duration(1000)
        .attr("y", d => {
          return (
            bar_margin.top + rectHeight - (-yScale(d.logPvalue) + yScale(0))
          );
        })
        .attr("height", d => {
          return -yScale(d.logPvalue) + yScale(0);
        });

      svg
        .append("g")
        .attr(
          "transform",
          `translate(${
            (bar_width - bar_margin.left - bar_margin.right) / 2 +
            bar_margin.left
          },${bar_margin.top / 2})`
        )
        .attr("class", "bar-main-title-container")
        .append("text")
        .text(themeParam.main_title)
        .attr("text-anchor", "middle")
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font)
        .attr("color", themeParam.main_title_color);

      svg
        .append("g")
        .attr("class", "bar-xAxis-title-container")
        .attr(
          "transform",
          `translate(${
            (bar_width - bar_margin.left - bar_margin.right) / 2 +
            bar_margin.left
          },${bar_margin.top + rectHeight + bar_margin.bottom - 40})`
        )
        .append("text")
        .text(xaxisParam.x_title)
        .attr("class", "bar-xAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);

      svg
        .append("g")
        .attr("class", "bar-yAxis-title-container")
        .attr(
          "transform",
          `translate(20,${bar_margin.top + rectHeight / 2}) rotate(-90)`
        )
        .append("text")
        .text(yaxisParam.y_title)
        .attr("class", "bar-yAxis-title-text")
        .attr("text-anchor", "middle")
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    }
  };

  math_method = value => {
    let p = Math.floor(Math.log(value) / Math.LN10);
    let n = value * Math.pow(10, -p);
    return n + "e" + p;
  };

  createFactor = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      widthSecond,
      heightSecond,
      margin,
      middleRect,
      plot_data
    } = this.state;

    const Pathway = plot_data.Pathway,
      Pvalue = plot_data.Pvalue,
      number = plot_data.number,
      adjustPvalue = plot_data.adjustPvalue,
      rich = plot_data.rich;
    const second_x_max = d3.max(rich, item => {
      return item;
    });

    //基准大小为4
    const point_size = 8;
    const colors = heatMapColor[chartParam.color_name2];
    let value = chartParam.isPvalue == "Pvalue" ? Pvalue : adjustPvalue,
      max_value = d3.max(value, d => {
        return d;
      }),
      median_value =
        d3.max(value, d => {
          return d;
        }) / 2;
    const data_tip = [
      0,
      median_value < 0.009
        ? this.math_method(median_value)
        : Number(median_value).toFixed(3),
      max_value < 0.009
        ? this.math_method(max_value)
        : Number(max_value).toFixed(3)
    ];
    const colorScale = d3.scaleLinear().domain(data_tip).range(colors);
    const point_data = [];
    let max = d3.max(number, d => {
      return d;
    });
    let number_tip =
      max >= 3
        ? [
            (max * (1 / 3)).toFixed(0),
            (max * (2 / 3)).toFixed(0),
            max.toFixed(0)
          ]
        : [0, 1, 2];

    d3.selectAll(".charts2").select("svg").remove();
    const svg = d3
      .select(".charts2")
      .append("svg")
      .attr("id", "chart-second")
      .attr("width", widthSecond)
      .attr("height", heightSecond);

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0 - second_x_max * 0.1, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(Pathway)
        .rangeRound([margin.top, heightSecond - margin.bottom]);

    Pathway.forEach((item, index) => {
      let obj = {};
      obj.y = yScale(item);
      obj.x = xScale(rich[index]);
      obj.color = colorScale(
        chartParam.isPvalue == "Pvalue" ? Pvalue[index] : adjustPvalue[index]
      );
      obj.number = (number[index] * point_size) / number_tip[2];
      point_data.push(obj);
    });

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(heightSecond - margin.top - margin.bottom));

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(widthSecond - margin.left - margin.right));

    svg
      .append("g")
      .attr("transform", `translate(0,${heightSecond - margin.bottom})`)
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
          heightSecond - margin.bottom / 2 + 20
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
          (heightSecond - margin.top - margin.bottom) / 2 + margin.top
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
      .attr("cursor", "pointer");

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

    let data_tip1 = [];
    data_tip.forEach((item, index) => {
      if (item.toString().indexOf("e") !== -1) {
        data_tip1[index] =
          Number(item.toString().split("e")[0]).toFixed(0) +
          "e" +
          item.toString().split("e")[1];
      } else {
        data_tip1[index] = item;
      }
    });

    legend_container
      .append("g")
      .selectAll(".ledend-text")
      .data(data_tip1)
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

  downloadButton = value => {
    let svg, width, height;
    const {
      bar_margin,
      rectWidth,
      rectHeight,
      bar_height,
      bar_width,
      chartParam,
      imageType
    } = this.state;
    if (imageType) {
      svg = document.querySelector("#goenrich");
      if (chartParam.type === "h") {
        width = bar_margin.left + rectWidth + bar_margin.right + 30;
        height = bar_height;
      } else {
        width = bar_width + 30;
        height = bar_margin.top + rectHeight + bar_margin.bottom;
      }
    } else {
      svg = document.querySelector("#chart-second");
      width = this.state.widthSecond;
      height = this.state.heightSecond;
    }

    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);

    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: this.state.imageType ? "柱状图" : "因子图",
      legend: "",
      type: value,
      size: [width, height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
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

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [`dataSource${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path,
        pathway: ""
      });
    }
  };

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      imageType,
      tab,
      plot_file_path,
      plot_file_path2,
      columns,
      columns2,
      dataSource,
      dataSource2,
      submitState,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam,
      chartOpen,
      activeKey,
      old_obj,
      modalVisible,
      resetColor,
      category_color,
      visible,
      dataSource_modal,
      total,
      current,
      pageSize,
      short_name,
      container_width,
      heightSecond,
      pathway
    } = this.state;

    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    const selectList = [
      { name: "Default Pathway", value: "ko" },
      { name: "Arabidopsis thaliana (thale cress)", value: "ath" },
      { name: "Bos taurus (cow)", value: "bta" },
      { name: "Drosophila melanogaster (fruit fly)", value: "dme" },
      { name: "Danio rerio (zebrafish)", value: "dre" },
      { name: "Gallus gallus (chicken)", value: "gga" },
      { name: "Glycine max (soybean)", value: "gmx" },
      { name: "Homo sapiens (human)", value: "hsa" },
      { name: "Mus musculus (mouse)", value: "mmu" },
      { name: "Ovis aries (sheep)", value: "oas" },
      { name: "Rattus norvegicus (rat)", value: "rno" },
      { name: "Solanum lycopersicum (tomato)", value: "sly" },
      { name: "Sus scrofa (pig)", value: "ssc" },
      { name: "Zea mays (maize)", value: "zma" },
      { name: "", value: "other-select-icon" }
    ];

    const columns_other = [
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              {record.name}
            </span>
          );
        }
      },
      {
        title: "Abbreviation",
        dataIndex: "short_name",
        key: "short_name",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              {record.short_name}
            </span>
          );
        }
      },
      {
        title: "Operation",
        dataIndex: "Operation",
        key: "Operation",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              <IconFont
                icon="icon-g_select"
                style={{
                  fontSize: "15px",
                  marginRight: "5px"
                }}
              />
            </span>
          );
        }
      }
    ];

    return (
      <div className="plot">
        <Modal
          centered
          visible={visible}
          okText="确认"
          cancelText="取消"
          title={
            <div
              style={{
                textAlign: "center",
                fontSize: "18px",
                fontFamily: "PingFang",
                fontWeight: "bold",
                color: "rgba(0,0,0,0.8)"
              }}
            >
              选择物种
            </div>
          }
          onOk={this.createComparison}
          onCancel={this.cancelClick}
          width={700}
        >
          <div className="pathway-modal-container">
            <Search
              placeholder=""
              onSearch={value => this.searchMethod(value)}
              enterButton
              style={{ width: "300px", marginBottom: "20px" }}
            />

            <Table
              bordered={true}
              columns={columns_other}
              dataSource={dataSource_modal}
              pagination={{
                total: total,
                current: current,
                pageSize: pageSize,
                size: "small",
                onChange: this.pageChage
              }}
              onRow={record => ({
                onClick: () => {
                  this.selectRow(record);
                }
              })}
              rowKey={(record, index) => `tableKey${index}`}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                position: "relative",
                top: "-40px",
                width: "300px"
              }}
            >
              <span>已选择物种</span>
              <Input
                value={short_name}
                disabled={true}
                style={{ width: "120px", marginLeft: "20px" }}
              />
            </div>
          </div>
        </Modal>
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
              resultBool={true}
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
              <div
                className="tabs-container"
                id="tabs-container"
                style={{
                  width: container_width / 0.95,
                  paddingTop: "5px"
                }}
              >
                <Tabs defaultActiveKey="first-image" onChange={this.tabChange}>
                  <TabPane tab="柱状图" key="first-image">
                    <div
                      className="chart-container-bar charts"
                      key="chart1"
                      style={{
                        width: container_width,
                        height: heightSecond,
                        overflow: "auto"
                      }}
                    >
                      <div className="tool-tips-container">
                        <div className="name"></div>
                        <div className="category-name"></div>
                        <div className="value"></div>
                      </div>
                    </div>
                  </TabPane>
                  <TabPane tab="因子图" key="second-image">
                    <div
                      className="charts2"
                      key="chart2"
                      style={{
                        width: container_width,
                        overflow: "auto",
                        textAlign: "center"
                      }}
                    ></div>
                  </TabPane>
                </Tabs>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              uploadFileTile={["注释信息", "基因列表"]}
              plot_file_path={plot_file_path}
              plot_file_path2={plot_file_path2}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              columns2={columns2}
              data2={dataSource2}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            >
              <div className="subtitle" style={{ marginTop: "20px" }}>
                分析参数
              </div>
              <div style={{ height: "80px" }}>
                <div className="upload">
                  <div className="upload-item1">
                    <div
                      style={{
                        marginRight: "20px",
                        position: "relative",
                        top: "8px"
                      }}
                    >
                      参考物种
                    </div>
                    <Select
                      value={pathway}
                      style={{ width: "310px" }}
                      onChange={value => this.selectPathway(value)}
                      className="uploadfile-violin"
                    >
                      {selectList.map(item =>
                        item.value === "other-select-icon" ? (
                          <Option
                            value="other-select-icon"
                            key="other-select-icon"
                          >
                            <IconFontSymbol
                              icon="icon-add_group"
                              style={{ fontSize: "12px", marginRight: "5px" }}
                            />
                            选择其他物种
                          </Option>
                        ) : (
                          <Option key={item.value} value={item.value}>
                            {item.name}
                          </Option>
                        )
                      )}
                    </Select>
                  </div>
                </div>
              </div>
            </ReconstructionMultipleUploadComponent>

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    {imageType ? (
                      <div>
                        <ChartColorSelect
                          {...{
                            param: chartParam,
                            param_name: "chartParam",
                            name: "color_name",
                            formValueChange: value => {
                              this.formValueChange(
                                value,
                                "color_name",
                                "chartParam",
                                "bar",
                                "chart"
                              );
                            },
                            isModal: true,
                            selectList: coloArr,
                            modalContent: this.modalContent
                          }}
                        />

                        <ChartSelectPlotType
                          {...{
                            imageTypeArr: imageTypeArr,
                            name: "type",
                            param: chartParam,
                            param_name: "chartParam",
                            formValueChange: value => {
                              this.formValueChange(
                                value,
                                "type",
                                "chartParam",
                                "bar",
                                "chart"
                              );
                            }
                          }}
                        />

                        <ChartCheckComponent
                          {...{
                            param: chartParam,
                            param_name: "chartParam",
                            name: "number",
                            element_name: "图形样式",
                            formValueChange: value => {
                              this.plotStyleFn(value, "number");
                            },
                            check_name: "显示数值",
                            style: { marginTop: "10px" }
                          }}
                        />

                        <ChartSelectPlot
                          {...{
                            param_name: "chartParam",
                            param: chartParam,
                            name: "bar_padding",
                            formValueChange: value => {
                              this.formValueChange(
                                value,
                                "bar_padding",
                                "chartParam",
                                "bar",
                                "chart"
                              );
                            },
                            element_name: "条形间距",
                            selectArr: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]
                          }}
                        />

                        <div
                          className="chart-style cancel-border-bottom chart-common-plot"
                          style={{ paddingTop: "0px" }}
                        >
                          <div className="chart-style-item1 new-chart-title">
                            {chartParam.type == "h" ? "图表宽度" : "图表高度"}
                          </div>
                          <div className="chart-style-item2">
                            <Slider
                              min={1}
                              max={20}
                              step={0.5}
                              value={chartParam.coefficient}
                              onChange={value =>
                                this.transparencyChange(value, "coefficient")
                              }
                              style={{
                                width: 220
                              }}
                            />
                          </div>
                        </div>

                        <div
                          className="chart-style cancel-border-bottom chart-common-plot"
                          style={{ paddingTop: "0px" }}
                        >
                          <div className="chart-style-item1 new-chart-title">
                            {chartParam.type !== "h" ? "图表宽度" : "图表高度"}
                          </div>
                          <div className="chart-style-item2">
                            <Slider
                              min={0.1}
                              max={1.5}
                              step={0.1}
                              value={chartParam.coefficient2}
                              onChange={value =>
                                this.transparencyChange(value, "coefficient2")
                              }
                              style={{
                                width: 220
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <ChartColorSelect
                          {...{
                            param: chartParam,
                            param_name: "chartParam",
                            name: "color_name2",
                            formValueChange: value => {
                              this.formValueChange(
                                value,
                                "color_name2",
                                "chartParam",
                                "factor",
                                "chart"
                              );
                            },
                            selectList: heatMapcoloArr
                          }}
                        />

                        <ChartRadioComponent
                          {...{
                            param_name: "chartParam",
                            param: chartParam,
                            name: "isPvalue",
                            element_name: "颜色映射",
                            formValueChange: value => {
                              this.radioChange(value, "isPvalue");
                            },
                            radioArr: [
                              { name: "Pvalue", value: "Pvalue" },
                              { name: "AdjustPvalue", value: "AdjustPvalue" }
                            ]
                          }}
                        />
                      </div>
                    )}
                  </PanelList>
                )}

                {PanelContainer(
                  "参数调整",
                  "parameterParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartSelectPlot
                      {...{
                        param_name: "parameterParam",
                        param: parameterParam,
                        name: "padjustMethod",
                        formValueChange: this.formValueChange,
                        element_name: "检验方法",
                        selectArr: ["BH", "Bonferroni", "Holm"]
                      }}
                    />

                    <ChartInputPlot
                      {...{
                        param: parameterParam,
                        param_name: "parameterParam",
                        name: "topN",
                        placeholder: "1~30之间的整数",
                        formValueChange: this.formValueChange,
                        element_name: "通路数目"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "主标题设置",
                  "themeParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: themeParam,
                        param_name: "themeParam",
                        title: imageType ? "main_title" : "main_title2",
                        title_font: imageType
                          ? "main_title_font"
                          : "main_title_font2",
                        title_size: imageType
                          ? "main_title_size"
                          : "main_title_size2",
                        formValueChange: (value, key, param_name) => {
                          this.formValueChange(
                            value,
                            key,
                            param_name,
                            imageType ? "bar" : "factor",
                            "theme"
                          );
                        },
                        classType: "theme-color",
                        color_key: imageType
                          ? "main_title_color"
                          : "main_title_color2"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        title: imageType ? "x_title" : "x_title2",
                        title_font: imageType
                          ? "x_title_font"
                          : "x_title_font2",
                        title_size: imageType
                          ? "x_title_size"
                          : "x_title_size2",
                        formValueChange: (value, key, param_name) => {
                          this.formValueChange(
                            value,
                            key,
                            param_name,
                            imageType ? "bar" : "factor",
                            "x_title"
                          );
                        },
                        classType: "xaxis-color",
                        color_key: imageType
                          ? "x_title_color"
                          : "x_title_color2"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        title: imageType ? "y_title" : "y_title2",
                        title_font: imageType
                          ? "y_title_font"
                          : "y_title_font2",
                        title_size: imageType
                          ? "y_title_size"
                          : "y_title_size2",
                        formValueChange: (value, key, param_name) => {
                          this.formValueChange(
                            value,
                            key,
                            param_name,
                            imageType ? "bar" : "factor",
                            "y_title"
                          );
                        },
                        classType: "yaxis-color",
                        color_key: imageType
                          ? "y_title_color"
                          : "y_title_color2"
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        text_font: imageType ? "y_text_font" : "y_text_font2",
                        text_size: imageType ? "y_text_size" : "y_text_size2",
                        formValueChange: (value, key, param_name) => {
                          this.formValueChange(
                            value,
                            key,
                            param_name,
                            imageType ? "bar" : "factor",
                            "tag"
                          );
                        },
                        classType: "yaxis-text-color",
                        color_key: imageType ? "y_text_color" : "y_text_color2"
                      }}
                    />
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default KeggEnrichmentPlot;
