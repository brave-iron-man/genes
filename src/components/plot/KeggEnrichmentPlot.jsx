import React, { Component } from "react";
import * as d3 from "d3";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Radio,
  Tabs,
  Slider,
  Modal
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadEnrichment from "../common/plotCommon/UploadEnrichment";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  fontsize_list,
  font_list
} from "../../utils/tableMethods";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  heatMapcoloArr,
  coloArr,
  valueArr,
  heatMapColor
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import "../../style/InteStripBarplot";
import "../../style/flowerplot";
import "../../style/goEnrichmentPlot";

const { Option } = Select;
const { TabPane } = Tabs;
class KeggEnrichmentPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      isModalVisible: false,
      imageType: true,
      submitTxt: "提交绘图",
      project_id: "",
      tab: -1,
      downloadUrl: "",
      downloadUrl2: "",
      plot_file_path: "",
      plot_file_path2: "",
      select: false,
      select2: false,
      error: "",
      error2: "",
      cloudFile: false,
      cloudFile2: false,
      fileState: 0,
      fileState2: 0,
      submitState: 0,
      uploadState: false,
      uploadState2: false,
      columns: [],
      columns2: [],
      dataSource: [],
      dataSource2: [],
      isFontweight: false,
      isFontweight2: false,
      graphState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      parameterState: false,

      pathway: "ko",
      chartParam: {
        color_name: "first_color",
        color_name2: "first_color",
        add_grid: false,
        number: false,
        type: "h",
        isPvalue: "Pvalue",
        chart_type: true,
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
        main_title_size: "12",
        main_title_color: "#000000",
        main_title2: "",
        main_title_font2: "Arial",
        main_title_size2: "12",
        main_title_color2: "#000000"
      },
      xaxisParam: {
        x_title: "KEGG Pathway",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000",
        x_title2: "KEGG Pathway",
        x_title_font2: "Arial",
        x_title_size2: "12",
        x_title_color2: "#000000",
        x_text_font2: "Arial",
        x_text_size2: "12",
        x_text_color2: "#000000"
      },
      yaxisParam: {
        y_title: "-log10(P value)",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000",
        y_title2: "Rich factor",
        y_title_font2: "Arial",
        y_title_size2: "12",
        y_title_color2: "#000000",
        y_text_font2: "Arial",
        y_text_size2: "12",
        y_text_color2: "#000000"
      },
      legendParam: {
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: "12",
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
        right: 100
      },
      second_y_max_length: 0,
      plot_data: {},
      iconSelectedArr: [
        {
          icon: "icon-g_histogram",
          iconActive: "icon-histogram",
          name: "垂直柱状图"
        },
        {
          icon: "icon-g_cluster",
          iconActive: "icon-cluster",
          name: "水平柱状图"
        }
      ],
      selected: [false, true],
      selectedValue: ["v", "h"],
      new_category_color: [],
      new_column_color: [],
      pick_color: "#000000"
    };
    this.chartOpen = false;
    this.uploadTimeout = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("KeggEnrichmentPlot")) {
      var plot = JSON.parse(storageFn("KeggEnrichmentPlot"));
      this.chartOpen = plot.noState.chartOpen;
      const selected = this.state.selected;
      const typeArr = ["v", "h"];
      typeArr.forEach((item, index) => {
        if (item == plot.submit.chartParam.type) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });

      this.setState(
        {
          ...plot.submit,
          ...plot.other,
          selected: selected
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
        this.sampleFn(false);
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      parameterParam: parameterParam
    };
    handleFetchPostJson("/plottool/kegg_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let annotation_data = res.data.annotation_data,
          genelist_data = res.data.genelist_data,
          param_data = res.data.param_data,
          plot_data = res.data.json;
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
          if (parameterParam.hasOwnProperty(key)) {
            param["parameterParam"][key] = value;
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

        const selected = this.state.selected;
        const typeArr = ["v", "h"];
        typeArr.forEach((item, index) => {
          if (item == param_data.type) {
            selected[index] = true;
          } else {
            selected[index] = false;
          }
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

            second_y_max_length: second_y_max_length,
            plot_data: plot_data,
            selected: selected,

            pathway: param_data.pathway,
            isFontweight: true,
            isFontweight2: true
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
      new_category_color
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

    let new_category_color1 = [];
    let new_column_color1 = [];
    if (new_category_color.length == 0 || name == "color_name") {
      let new_color_arr = [...valueArr[chartParam.color_name]].splice(
        0,
        [...new Set([...plot_data.category])].length
      );
      let new_category = [...new Set([...plot_data.category])];
      new_color_arr.forEach((item, index) => {
        let obj = {};
        obj["color"] = item;
        obj["name"] = new_category[index];
        if (index == 0) {
          obj["selected"] = true;
        } else {
          obj["selected"] = false;
        }
        new_category_color1.push(obj);
      });

      valueArr[chartParam.color_name].forEach((item, index) => {
        let obj = {};
        obj["color"] = item;
        obj["selected"] = index == 0 ? true : false;
        new_column_color1.push(obj);
      });
      this.setState({
        new_category_color: new_category_color1,
        new_column_color: new_column_color1
      });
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

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "annotation_data");
        }
      );
    }
    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          cloudFile2: false,
          submitState: 0,
          plot_file_path2: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "genelist_data");
        }
      );
    }
  }

  getCloudData = (path, tips) => {
    getShowTableResponse(path).then(res => {
      if (tips == "annotation_data") {
        let obj = getShowTable(res);
        this.setState(
          {
            dataSource: obj.data,
            columns: obj.columns,
            error: "文件上传成功",
            uploadState: true,
            isFontweight: true,
            pathway: ""
          },
          () => {
            this.uploadTimeout = setTimeout(() => {
              this.setState({
                uploadState: false,
                error: ""
              });
            }, 3000);
          }
        );
      } else {
        let obj = getShowTable(res, "enrichment");
        this.setState(
          {
            dataSource2: obj.data,
            columns2: obj.columns,
            error2: "文件上传成功",
            uploadState2: true,
            isFontweight2: true
          },
          () => {
            this.uploadTimeout = setTimeout(() => {
              this.setState({
                uploadState2: false,
                error2: ""
              });
            }, 3000);
          }
        );
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("KeggEnrichmentPlot");
    clearTimeout(this.uploadTimeout);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/kegg_sample/").then(res => {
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
            error: "",
            error2: "",
            downloadUrl: res.data.annotation_data.data_path,
            downloadUrl2: res.data.genelist_data.data_path,
            isFontweight: isFontweight,
            isFontweight2: isFontweight,

            second_y_max_length: second_y_max_length,
            plot_data: plot_data
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        this.setState({
          downloadUrl: "",
          downloadUrl2: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦",
          error2: (res && res.data && res.data.message) || "示例文件出错啦"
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

  showUpload2 = () => {
    this.setState({
      select2: !this.state.select2,
      error2: ""
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
      this.setState({
        pathway: "ko"
      });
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

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
      this.setState({
        pathway: "ko"
      });
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      fileState2: index,
      select2: false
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
    plot_param["pathway"] = this.state.pathway;
    params["annotation_file"] = plot_file_path;
    params["genelist_file"] = plot_file_path2;
    params["plot_param"] = plot_param;
    return params;
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    } else if (this.state.submitState) {
      return false;
    }
    let params;
    params = this.paramsFn();
    if (params.plot_param.pathway == "") {
      message.warning("请选择参考物种");
      return false;
    }
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/kegg/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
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
            submitTxt: "提交绘图",
            tab: 1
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
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    );
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/kegg/", params).then(res => {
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
    let state = this.state;
    let plotparams = {
      submit: {
        chartParam: state.chartParam,
        themeParam: state.themeParam,
        xaxisParam: state.xaxisParam,
        yaxisParam: state.yaxisParam,
        parameterParam: state.parameterParam
      },
      other: {
        dataSource: state.dataSource,
        columns: state.columns,
        dataSource2: state.dataSource2,
        columns2: state.columns2,
        fileState: state.fileState,
        fileState2: state.fileState2,
        graphState: state.graphState,
        themeState: state.themeState,
        xaxisState: state.xaxisState,
        yaxisState: state.yaxisState,
        parameterState: state.parameterState,
        submitState: state.submitState,
        project_id: state.project_id,
        pathway: state.pathway,
        plot_file_path: state.plot_file_path,
        plot_file_path2: state.plot_file_path2,

        second_y_max_length: state.second_y_max_length,
        plot_data: state.plot_data
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("KeggEnrichmentPlot", JSON.stringify(plotparams));
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  pathWaycallBack = value => {
    this.setState({
      pathway: value
    });
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "theme":
        this.setState({
          themeState: !themeState
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: !xaxisState
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: !yaxisState
        });
        break;
      case "parameter":
        this.setState({
          parameterState: !parameterState
        });
        break;
    }
  };

  formValueChange = (value, name, param, imageTypes, types) => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (imageTypes == "bar") {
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

  selectClick = index => {
    let { selected, selectedValue, chartParam, xaxisParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    chartParam["type"] = selectedValue[selected.indexOf(true)];
    chartParam["chart_type"] =
      selectedValue[selected.indexOf(true)] == "v" ? true : false;
    chartParam["coefficient2"] =
      selectedValue[selected.indexOf(true)] === "h" ? 0.8 : 0.9;
    this.setState(
      {
        selected,
        chartParam,
        isParameter: false,
        xaxisParam
      },
      () => {
        this.resizeChange();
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
    chartParam[name] = e.target.checked;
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
    chartParam[name] = e.target.value;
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
    this.colorSelect(".chartparam-color", ".chartparamcolor-colpick");
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    let {
      themeParam,
      chartParam,
      xaxisParam,
      yaxisParam,
      pick_color
    } = this.state;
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
    } else {
      return colorPrefix(pick_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        let {
          imageType,
          themeParam,
          chartParam,
          xaxisParam,
          yaxisParam,
          pick_color,
          new_category_color,
          new_column_color
        } = this.state;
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
        } else {
          pick_color = "#" + hex;
          new_category_color.forEach(item => {
            if (item.selected) {
              item.color = pick_color;
            }
          });
          new_column_color.forEach(item => {
            if (item.color == pick_color) {
              item.selected = true;
            } else {
              item.selected = false;
            }
          });
        }
        this.setState(
          {
            isParameter: false,
            chartParam: chartParam,
            themeParam: themeParam,
            xaxisParam: xaxisParam,
            yaxisParam: yaxisParam,
            pick_color: pick_color,
            new_category_color: new_category_color,
            new_column_color: new_column_color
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
          obj["category_tips"] = data;
          obj["Pvalue"] = Pvalue[index];
          obj["logPvalue"] = logPvalue[index];
          obj["Pathway"] = Pathway[index];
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
      new_category_color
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
        return new_category_color[index].color;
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
          return new_category_color[data.category.indexOf(d.category_tips)]
            .color;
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
          return new_category_color[data.category.indexOf(d.category_tips)]
            .color;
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
    const data_tip = [0, 0.5, 1];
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
    const offsetX =
      $("#chart-second").offset().left - $(".charts2").offset().left;

    let xScale = d3
        .scaleLinear()
        .range([margin.left, margin.left + middleRect])
        .domain([0, second_x_max + second_x_max * 0.1]),
      yScale = d3
        .scaleBand()
        .domain(Pathway)
        .rangeRound([margin.top, heightSecond - margin.bottom]);

    Pathway.forEach((item, index) => {
      let obj = {};
      obj["y"] = yScale(item);
      obj["x"] = xScale(rich[index]);
      obj["color"] = colorScale(
        chartParam.isPvalue ? Pvalue[index] : adjustPvalue[index]
      );
      obj["number"] = (number[index] * point_size) / number_tip[2];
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
      // .attr("class", d => {
      //   return `circle-details-${stripscript(d.Regu)}`;
      // })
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
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        // d3.select(".tips-content1")
        //   .style("display", "block")
        //   .style(
        //     "left",
        //     xScale(selectValue == "first-image" ? e.X : e.A) +
        //       15 +
        //       offsetX +
        //       "px"
        //   )
        //   .style(
        //     "top",
        //     yScale(selectValue == "first-image" ? e.Y : e.X) - 40 + "px"
        //   );
        // d3.select(".data-tips1").text(selectValue == "first-image" ? e.X : e.A);
        // d3.select(".value-tips1").text(
        //   selectValue == "first-image" ? e.Y : e.X
        // );
        // d3.select(".group-tips1").text(e.name);
      })
      .on("mouseout", function () {
        // d3.select(".tips-content1").style("display", "none");
      });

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

    legend_container
      .append("g")
      .selectAll(".ledend-text")
      .data(data_tip)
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
      bar_width
    } = this.state;
    if (this.state.imageType) {
      svg = document.querySelector("#goenrich");
      if (this.state.chartParam.type === "h") {
        width = bar_margin.left + rectWidth + bar_margin.right;
        height = bar_height;
      } else {
        width = bar_width;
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

  callBackFile = (obj, success, type) => {
    if (success) {
      if (type == "first_props") {
        const dataSource = dataReorganization(
          obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
        );
        this.setState(
          {
            submitState: 0,
            dataSource: dataSource.data,
            uploadState: true,
            columns: dataSource.columns,
            plot_file_path: obj.file_save_path,
            isFontweight: true,
            error: "文件上传成功",
            pathway: ""
          },
          () => {
            this.uploadTimeout = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        let newShow = [];
        newShow.push(["genelist"]);
        if (obj.show_data.length > 0) {
          obj.show_data.slice(0, 51).forEach(item => {
            let arr = [];
            arr[0] = item[0];
            newShow.push(arr);
          });
        }
        const dataSource = dataReorganization(newShow);
        this.setState(
          {
            submitState: 0,
            dataSource2: dataSource.data,
            uploadState2: true,
            columns2: dataSource.columns,
            plot_file_path2: obj.file_save_path,
            isFontweight2: true,
            error2: "文件上传成功",
            pathway: ""
          },
          () => {
            this.uploadTimeout = setTimeout(() => {
              this.setState({
                error2: "",
                uploadState2: false
              });
            }, 3000);
          }
        );
      }
    } else {
      if (type == "first_props") {
        this.setState({
          error: obj.error
        });
      } else {
        this.setState({
          error2: obj.error
        });
      }
    }
  };

  modalContent = () => {
    this.setState(
      {
        isModalVisible: true
      },
      () => {
        this.uploadTimeout = setTimeout(() => {
          this.colorSelect(".modal-color", ".modal-color-colpick");
        }, 500);
      }
    );
  };

  handleOk = () => {
    this.setState({
      isModalVisible: false
    });
    this.createBar();
  };

  handleCancel = () => {
    const { chartParam, plot_data } = this.state;
    let new_color_arr = [...valueArr[chartParam.color_name]].splice(
      0,
      [...new Set([...plot_data.category])].length
    );
    let new_category = [...new Set([...plot_data.category])];
    let new_category_color = [];
    new_color_arr.forEach((item, index) => {
      let obj = {};
      obj["color"] = item;
      obj["name"] = new_category[index];
      if (index == 0) {
        obj["selected"] = true;
      } else {
        obj["selected"] = false;
      }
      new_category_color.push(obj);
    });

    let new_column_color = [];
    valueArr[chartParam.color_name].forEach((item, index) => {
      let obj = {};
      obj["color"] = item;
      obj["selected"] = index == 0 ? true : false;
      new_column_color.push(obj);
    });

    this.setState({
      new_category_color: new_category_color,
      new_column_color: new_column_color,
      isModalVisible: false
    });
  };

  selectColor = (name, color) => {
    let { new_category_color, new_column_color } = this.state;
    new_category_color.forEach(item => {
      if (item.name === name) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    new_column_color.forEach(item => {
      if (item.color == color) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    this.setState({
      new_category_color: new_category_color,
      new_column_color: new_column_color
    });
  };

  selectDetailColor = color => {
    let { new_category_color, new_column_color } = this.state;
    new_column_color.forEach(item => {
      if (item.color == color) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    new_category_color.forEach(item => {
      if (item.selected) {
        item.color = color;
      }
    });
    this.setState({
      new_category_color: new_category_color,
      new_column_color: new_column_color
    });
  };

  render() {
    const {
      imageType,
      tab,
      plot_file_path,
      plot_file_path2,
      select,
      select2,
      error,
      error2,
      fileState,
      fileState2,
      uploadState,
      uploadState2,
      columns,
      columns2,
      dataSource,
      dataSource2,
      submitState,
      submitTxt,
      isFontweight,
      isFontweight2,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      parameterParam,
      new_category_color,
      new_column_color
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <Modal
          title="颜色编辑"
          visible={this.state.isModalVisible}
          onOk={this.handleOk}
          onCancel={this.handleCancel}
          okText="确定"
          cancelText="取消"
          width="640px"
          className="modal-new-container"
        >
          <div className="modal-enrichment-container">
            <div className="left-container">
              <div className="title">数值类别</div>
              <div className="color-list">
                {new_category_color.map(item => {
                  return (
                    <div
                      className="list-detail"
                      key={item.name}
                      style={{
                        cursor: "pointer",
                        background: item.selected ? "#E7E7E7" : "#ffffff"
                      }}
                      onClick={() => this.selectColor(item.name, item.color)}
                    >
                      <span
                        className="first-span"
                        style={{ background: item.color, fontWeight: "bold" }}
                      ></span>
                      <span
                        className="second-span"
                        style={{ color: item.selected ? "#53A9FF" : "#000000" }}
                      >
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="middle-container"></div>
            <div className="right-container">
              <div className="middle-select">
                <div className="title">配色方案</div>
                <Select
                  value={chartParam.color_name}
                  className="chart-color-select new-right-element"
                  onChange={value =>
                    this.formValueChange(
                      value,
                      "color_name",
                      "chartParam",
                      "bar",
                      "chart"
                    )
                  }
                >
                  {coloArr.map((item, index) => {
                    return (
                      <Option key={index} value={item.value}>
                        <div className="select-icon-column">
                          <IconFontSymbol icon={item.icon} />
                          <span> {item.name}</span>
                        </div>
                      </Option>
                    );
                  })}
                </Select>
              </div>

              <div className="bottom-container">
                {new_column_color.map((item, index) => {
                  return (
                    <div key={index}>
                      {!item.selected ? (
                        <div
                          className="list-details"
                          style={{ background: item.color }}
                          onClick={() => this.selectDetailColor(item.color)}
                        ></div>
                      ) : (
                        <div
                          className="list-details other-details"
                          style={{ border: `1px solid ${item.color}` }}
                        >
                          <div
                            className="outside-details"
                            style={{ background: item.color }}
                            onClick={() => this.selectDetailColor(item.color)}
                          >
                            <Icon type="check" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="pick-color-container">
                <div
                  className="color-type"
                  style={{ background: this.state.pick_color }}
                ></div>
                <div className="color-text modal-color">自定义颜色</div>
              </div>
              <div className="colpick-move modal-color-colpick"></div>
            </div>
          </div>
        </Modal>
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              title="KEGG富集分析"
              resultTitle="查看结果"
              helpTitle="查看帮助"
              resultBool={true}
              helpBool={true}
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative"
              }}
            >
              <div
                className="menu-down-container"
                style={{ top: "60px", right: "0px" }}
              >
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
              <div
                className="tabs-container"
                id="tabs-container"
                style={{
                  width: this.state.container_width / 0.95,
                  paddingTop: "5px"
                }}
              >
                <Tabs defaultActiveKey="first-image" onChange={this.tabChange}>
                  <TabPane tab="柱状图" key="first-image">
                    <div
                      className="chart-container-bar charts"
                      key="chart1"
                      style={{
                        width: this.state.container_width,
                        height: this.state.heightSecond,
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
                        width: this.state.container_width,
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

            <UploadEnrichment
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              downloadUrl2={this.state.downloadUrl2}
              plot_file_path2={plot_file_path2}
              showUpload2={this.showUpload2}
              select2={select2}
              fileTab2={this.fileTab2}
              fileState2={fileState2}
              uploadState2={uploadState2}
              error2={error2}
              columns2={columns2}
              data2={dataSource2}
              isFontweight2={isFontweight2}
              callBackFile={this.callBackFile}
              pathWaycallBack={this.pathWaycallBack}
              pathway={this.state.pathway}
              isKegg={true}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                {imageType ? (
                  <ItemListContainer tips={this.state.graphState}>
                    <div
                      className="chart-color"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        图表颜色
                      </div>
                      <Select
                        value={chartParam.color_name}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "color_name",
                            "chartParam",
                            "bar",
                            "chart"
                          )
                        }
                      >
                        {coloArr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <div className="select-icon-column">
                                <IconFontSymbol icon={item.icon} />
                                <span>{item.name}</span>
                              </div>
                            </Option>
                          );
                        })}
                      </Select>

                      <IconFontSymbol
                        icon={"icon-add_group"}
                        style={{
                          marginLeft: "10px",
                          fontSize: "20px",
                          cursor: "pointer"
                        }}
                        onClick={this.modalContent}
                      />
                    </div>

                    <div
                      className="chart-type"
                      style={{ borderBottom: "none", paddingBottom: "0px" }}
                    >
                      <div className="chart-type-item1 new-chart-title">
                        图表类型
                      </div>
                      <div className="chart-type-item2">
                        <div className="chart-top form-element">
                          <SelectedIcon
                            selectClick={this.selectClick}
                            selected={this.state.selected}
                            iconSelectedArr={this.state.iconSelectedArr}
                          />
                        </div>
                      </div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none", paddingTop: "0px" }}
                    >
                      <div className="chart-style-item1 new-chart-title">
                        图表样式
                      </div>
                      <div className="chart-style-item2">
                        <Checkbox
                          checked={chartParam.number}
                          onChange={e => this.plotStyleFn(e, "number")}
                        >
                          <span className="check-val">显示数值</span>
                        </Checkbox>
                      </div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        条形间距
                      </div>
                      <Select
                        value={chartParam.bar_padding}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "bar_padding",
                            "chartParam",
                            "bar",
                            "chart"
                          )
                        }
                      >
                        <Option value="0.1">0.1</Option>
                        <Option value="0.2">0.2</Option>
                        <Option value="0.3">0.3</Option>
                        <Option value="0.4">0.4</Option>
                        <Option value="0.5">0.5</Option>
                        <Option value="0.6">0.6</Option>
                        <Option value="0.7">0.7</Option>
                        <Option value="0.8">0.8</Option>
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none", paddingTop: "0px" }}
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
                      className="chart-style"
                      style={{ borderBottom: "none", paddingTop: "0px" }}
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
                  </ItemListContainer>
                ) : (
                  <ItemListContainer tips={this.state.graphState}>
                    <div
                      className="chart-color"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        图表颜色
                      </div>
                      <Select
                        value={chartParam.color_name2}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "color_name2",
                            "chartParam",
                            "factor",
                            "chart"
                          )
                        }
                      >
                        {heatMapcoloArr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <div className="select-icon-column">
                                <IconFontSymbol icon={item.icon} />
                                <span> {item.name}</span>
                              </div>
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-style-item1 new-chart-title">
                        颜色映射
                      </div>
                      <div className="chart-style-item2">
                        <Radio.Group
                          onChange={e => this.radioChange(e, "isPvalue")}
                          value={chartParam.isPvalue}
                        >
                          <Radio value="Pvalue">Pvalue</Radio>
                          <Radio value="AdjustPvalue">AdjustPvalue</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  </ItemListContainer>
                )}

                {/*参数调整 */}
                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      检验方法
                    </div>
                    <Select
                      value={parameterParam.padjustMethod}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "padjustMethod",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="BH">BH</Option>
                      <Option value="Bonferroni">Bonferroni</Option>
                      <Option value="Holm">Holm</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      通路数目
                    </div>
                    <Input
                      value={parameterParam.topN}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "topN",
                          "parameterParam"
                        )
                      }
                      placeholder="1~30之间的整数"
                      className="caption-item2 new-right-element"
                    />
                  </div>
                </ItemListContainer>

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={
                        themeParam[imageType ? "main_title" : "main_title2"]
                      }
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "main_title" : "main_title2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={
                        themeParam[
                          imageType ? "main_title_font" : "main_title_font2"
                        ]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "main_title_font" : "main_title_font2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={
                        themeParam[
                          imageType ? "main_title_size" : "main_title_size2"
                        ]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "main_title_size" : "main_title_size2",
                          "themeParam",
                          imageType ? "bar" : "factor",
                          "theme"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background:
                              themeParam[
                                imageType
                                  ? "main_title_color"
                                  : "main_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            themeParam[
                              imageType
                                ? "main_title_color"
                                : "main_title_color2"
                            ]
                          )}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={xaxisParam[imageType ? "x_title" : "x_title2"]}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "x_title" : "x_title2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_title_font" : "x_title_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_title_font" : "x_title_font2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={
                        xaxisParam[imageType ? "x_title_size" : "x_title_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_title_size" : "x_title_size2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "x_title"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background:
                              xaxisParam[
                                imageType ? "x_title_color" : "x_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            xaxisParam[
                              imageType ? "x_title_color" : "x_title_color2"
                            ]
                          )}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={
                        xaxisParam[imageType ? "x_text_font" : "x_text_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_text_font" : "x_text_font2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={
                        xaxisParam[imageType ? "x_text_size" : "x_text_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "x_text_size" : "x_text_size2",
                          "xaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background:
                              xaxisParam[
                                imageType ? "x_text_color" : "x_text_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            xaxisParam[
                              imageType ? "x_text_color" : "x_text_color2"
                            ]
                          )}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={yaxisParam[imageType ? "y_title" : "y_title2"]}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          imageType ? "y_title" : "y_title2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_title_font" : "y_title_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_title_font" : "y_title_font2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={
                        yaxisParam[imageType ? "y_title_size" : "y_title_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_title_size" : "y_title_size2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "y_title"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background:
                              yaxisParam[
                                imageType ? "y_title_color" : "y_title_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            yaxisParam[
                              imageType ? "y_title_color" : "y_title_color2"
                            ]
                          )}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={
                        yaxisParam[imageType ? "y_text_font" : "y_text_font2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_text_font" : "y_text_font2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={
                        yaxisParam[imageType ? "y_text_size" : "y_text_size2"]
                      }
                      onChange={value =>
                        this.formValueChange(
                          value,
                          imageType ? "y_text_size" : "y_text_size2",
                          "yaxisParam",
                          imageType ? "bar" : "factor",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background:
                              yaxisParam[
                                imageType ? "y_text_color" : "y_text_color2"
                              ]
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(
                            yaxisParam[
                              imageType ? "y_text_color" : "y_text_color2"
                            ]
                          )}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default KeggEnrichmentPlot;
