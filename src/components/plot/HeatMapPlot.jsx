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
  Slider
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import Uploadfile from "../common/plotCommon/Uploadfile";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import {
  colorRgb,
  dataJsonMethod,
  stripscript,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  font_list,
  fontsize_list
} from "../../utils/tableMethods";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  LegendSet,
  ThemeSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import {
  heatMapcoloArr,
  coloArr,
  valueArr,
  heatMapColor
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const { Option } = Select;
const CheckboxGroup = Checkbox.Group;

class HeatMapPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      downloadUrl2: "",
      project_id: "",
      tab: -1,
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
      submitTxt: "提交绘图",
      isFontweight: false,
      isFontweight2: false,
      graphState: false,
      themeState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      chartParam: {
        color_name: "first_color",
        group_color: "first_color",
        type: "1",
        rows_name: "1",
        cols_name: "1",
        show_group: "1",
        show_name: "cols_rows",
        clustering: "cols_rows",
        latin_italics: true,
        width_coe: 3,
        height_coe: 3
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000",
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: "12",
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: "12",
        legend_text_color2: "#000000"
      },

      width: 0,
      height: 0,
      margin: {
        top: 50,
        left: 50,
        bottom: 100,
        right: 0
      },
      gridSizeWidth: 0,
      gridSizeHeight: 0,
      backup_xLines: [],
      backup_yLines: [],
      groupHeight: 20,
      treeDepth_num: 10,
      heatMapData: [],
      colJSON: [],
      rowJSON: [],
      groupArr: [],
      uniqueArr: [],
      xLines: [],
      yLines: [],
      xSelectedArr: [],
      ySelectedArr: [],
      max_length: 0,
      max_x_length: 0,
      group_max_length: 0,
      renameArr: [],
      is_group: false,

      checkedList: [],
      indeterminate: false,
      checkAll: true,

      plainOptions: [],

      category_color: [],
      category_color_group: [],
      modalVisible: false,
      modalVisible_group: false
    };
    this.chartOpen = false;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("HeatMapPlot")) {
      let plot = JSON.parse(storageFn("HeatMapPlot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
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
      legendParam,
      margin
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    };
    handleFetchPostJson("plot/preview_iheatmap/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          group_file = res.data.group_file,
          param_data = res.data.param_data,
          plot_data = res.data.plot_data;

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

        let data1 = columnsData(data_file);
        let data2 = columnsData(group_file);
        let dataJson = plot_data;
        let data;
        if (dataJson.grouporder) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }
        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach(item => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach(item => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, d => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, d => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, d => {
          return d.group.length;
        });
        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 80;
        chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";

        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            plot_file_path2: group_file.path,
            dataSource: data1.data,
            columns: data1.columns,
            dataSource2: data2.data,
            columns2: data2.columns,
            tab: 1,
            yLines: data.yLabel,
            plainOptions: data.yLabel,
            checkedList: data.yLabel,
            indeterminate: param_data.indeterminate,
            checkAll: param_data.checkAll,
            xLines: data.xLabel,
            heatMapData: data.heatMapData,
            colJSON: data.colJSON,
            rowJSON: data.rowJSON,
            groupArr: data.groupArr,
            uniqueArr: data.uniqueArr,
            max_length: max_length,
            max_x_length: max_x_length,
            group_max_length: group_max_length,
            renameArr: data.xLabel,
            chartParam: chartParam,
            is_group: dataJson.group.length == 0 ? true : false,
            groupHeight: dataJson.group.length == 0 ? -2 : 20
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const {
        margin,
        yLines,
        xLines,
        group_max_length,
        max_x_length,
        max_length,
        chartParam,
        uniqueArr,
        category_color,
        category_color_group
      } = this.state;
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (
          category_color.length == 0 ||
          name == "color_name" ||
          this.state.uploadRender == "re"
        ) {
          let category_color1 = [
            { name: "lower", color: "", selected: true },
            { name: "middle", color: "", selected: false },
            { name: "high", color: "", selected: false }
          ];
          const backup_data = [...heatMapColor[chartParam.color_name]];
          category_color1.forEach((item, index) => {
            item.color = backup_data[index];
          });
          this.setState(
            {
              category_color: category_color1,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }

        if (
          category_color_group.length == 0 ||
          name == "group_color" ||
          this.state.uploadRender == "re"
        ) {
          let category_color_group1 = [];
          uniqueArr.forEach((item, index) => {
            let obj = {};
            obj.name = item;
            obj.color = valueArr[chartParam.group_color][index];
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color_group1.push(obj);
          });
          this.setState(
            {
              category_color_group: category_color_group1,
              resetColor_group: true
            },
            () => {
              this.state.resetColor_group = false;
            }
          );
        }

        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 20;
        this.setState(
          {
            width: Number.parseInt(
              clientWidth * (chartParam.width_coe / 100) * xLines.length +
                margin.left +
                margin.right
            ),
            height: Number.parseInt(
              clientWidth * (chartParam.height_coe / 100) * yLines.length +
                margin.top +
                margin.bottom
            ),
            gridSizeWidth: Number.parseInt(
              clientWidth * (chartParam.width_coe / 100)
            ),
            gridSizeHeight: Number.parseInt(
              clientWidth * (chartParam.height_coe / 100)
            )
          },
          () => {
            this.drawChart();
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
          plot_file_path: this.props.args.path,
          plot_file_path2: ""
        },
        () => {
          this.getShowTable(this.props.args.path, "data_file");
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
          this.getShowTable(this.props.args.path, "group_file");
        }
      );
    }
  }

  getShowTable = (path, tips) => {
    handleFetchPostJson("plot/show_file/", { path: path }).then(res => {
      if (res.data.code === 2000) {
        if (tips === "data_file") {
          let data1 = columnsData(res.data);
          this.setState({
            dataSource: data1.data,
            columns: data1.columns
          });
        } else {
          let data2 = columnsData(res.data);
          this.setState({
            dataSource2: data2.data,
            columns2: data2.columns
          });
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("HeatMapPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("plot/iheatmap_sample/").then(res => {
      if (res.data.code === 2000) {
        let data_origin = { show_data: res.data.data.show_data };
        let data_origin2 = { show_data: res.data.group.show_group };
        let data1 = columnsData(data_origin);
        let data2 = columnsData(data_origin2);
        let dataJson = res.data.json;
        let margin = this.state.margin;
        let data;
        if (dataJson.grouporder) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }

        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach(item => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach(item => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, d => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, d => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, d => {
          return d.group.length;
        });

        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 80;
        let chartParam = this.state.chartParam;
        chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
        this.setState(
          {
            yLines: data.yLabel,
            xLines: data.xLabel,
            plainOptions: data.yLabel,
            checkedList: data.yLabel,
            heatMapData: data.heatMapData,
            colJSON: data.colJSON,
            rowJSON: data.rowJSON,
            groupArr: data.groupArr,
            uniqueArr: data.uniqueArr,
            max_length: max_length,
            max_x_length: max_x_length,
            group_max_length: group_max_length,
            renameArr: data.xLabel,
            chartParam: chartParam,
            is_group: dataJson.group.length == 0 ? true : false,
            groupHeight: dataJson.group.length == 0 ? -2 : 20,
            dataSource: data1.data,
            columns: data1.columns,
            dataSource2: data2.data,
            columns2: data2.columns,
            plot_file_path: res.data.data.data_path,
            plot_file_path2: res.data.group.group_path,
            submitState: 0,
            error: "",
            error2: "",
            downloadUrl: res.data.data.data_path,
            downloadUrl2: res.data.group.group_path,
            isFontweight: isFontweight,
            isFontweight2: isFontweight,
            uploadRender: "re"
          },
          () => {
            this.resizeChange();
            this.state.uploadRender = "";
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
      legendParam,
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
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["group_file"] = plot_file_path2;
    params["plot_param"] = plot_param;
    return params;
  };

  submitFn = () => {
    let params;
    params = this.paramsFn();
    handleFetchPostJson("plot/iheatmap/", params).then(res => {
      if (res.data.code === 2000) {
        let dataJson = res.data.plot_data || {};
        let data;
        let margin = this.state.margin;

        if (dataJson.grouporder) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }

        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach(item => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach(item => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, d => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, d => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, d => {
          return d.group.length;
        });
        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 80;
        this.chartOpen = true;
        let chartParam = this.state.chartParam;
        chartParam["show_group"] = dataJson.group.length == 0 ? "0" : "1";
        this.setState(
          {
            yLines: data.yLabel,
            xLines: data.xLabel,
            plainOptions: data.yLabel,
            checkedList: data.yLabel,
            heatMapData: data.heatMapData,
            colJSON: data.colJSON,
            rowJSON: data.rowJSON,
            groupArr: data.groupArr,
            uniqueArr: data.uniqueArr,
            max_length: max_length,
            max_x_length: max_x_length,
            group_max_length: group_max_length,
            renameArr: data.xLabel,
            chartParam: chartParam,
            is_group: dataJson.group.length == 0 ? true : false,
            groupHeight: dataJson.group.length == 0 ? -2 : 20,
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            uploadRender: "re"
          },
          () => {
            this.saveArg();
            this.resizeChange();
            this.state.uploadRender = "";
          }
        );
      } else {
        this.setState({
          submitState: 0,
          submitTxt: "提交绘图"
        });
        if (res.data.code === 4011) {
          message.warning(res.data.message);
        } else {
          message.error(res.data.message);
        }
      }
    });
  };

  updateFn = debounceOther(() => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      project_id
    } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      {
        indeterminate: this.state.indeterminate,
        checkAll: this.state.checkAll
      }
    );
    params["plot_param"] = plot_param;
    handleFetchPostJson("plot/update_iheatmap/", params).then(res => {
      if (res.data.code === 2000) {
        this.saveArg();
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
        legendParam: state.legendParam
      },
      other: {
        dataSource: state.dataSource,
        columns: state.columns,
        dataSource2: state.dataSource2,
        columns2: state.columns2,
        yLines: state.yLines,
        xLines: state.xLines,
        plainOptions: state.plainOptions,
        checkedList: state.checkedList,
        indeterminate: state.indeterminate,
        checkAll: state.checkAll,
        heatMapData: state.heatMapData,
        colJSON: state.colJSON,
        rowJSON: state.rowJSON,
        groupArr: state.groupArr,
        uniqueArr: state.uniqueArr,
        max_length: state.max_length,
        max_x_length: state.max_x_length,
        group_max_length: state.group_max_length,
        renameArr: state.xLines,
        fileState: state.fileState,
        fileState2: state.fileState2,
        graphState: state.graphState,
        themeState: state.themeState,
        xaxisState: state.xaxisState,
        yaxisState: state.yaxisState,
        legendState: state.legendState,
        submitState: state.submitState,
        project_id: state.project_id,
        is_group: state.is_group,
        plot_file_path: state.plot_file_path,
        plot_file_path2: state.plot_file_path2,
        margin: state.margin
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("HeatMapPlot", JSON.stringify(plotparams));
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    } else if (this.state.submitState) {
      return false;
    }
    this.setState(
      {
        submitTxt: "绘图中...",
        submitState: 2
      },
      () => {
        this.submitFn();
      }
    );
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState
    } = this.state;
    if (!storageFn("token") || !this.chartOpen) return;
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
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.resizeChange();
    this.updateFn();
  };

  onCheckAllChange = e => {
    const { plainOptions } = this.state;
    this.setState(
      {
        checkedList: e.target.checked ? plainOptions : [],
        indeterminate: false,
        checkAll: e.target.checked
      },
      () => {
        this.resizeChange();
        this.updateFn();
      }
    );
  };

  onChange = checkedList => {
    const { plainOptions } = this.state;
    this.setState(
      {
        checkedList,
        indeterminate:
          !!checkedList.length && checkedList.length < plainOptions.length,
        checkAll: checkedList.length === plainOptions.length
      },
      () => {
        this.resizeChange();
        this.updateFn();
      }
    );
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
      if (name == "show_name") {
        d3.select(".yLabels-container")
          .selectAll("text")
          .attr("opacity", value == "cols_rows" || value == "rows" ? "1" : "0");
        d3.select(".xLabels-container")
          .selectAll("text")
          .attr("opacity", value == "cols_rows" || value == "cols" ? "1" : "0");
      } else {
        if (name == "color_name" || name == "group_color") {
          this.resizeChange(name);
        } else {
          this.drawChart();
        }
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
      this.updateMethod(param);
      if (types == "tag") {
        this.updateMethodTag(param);
      }
    } else {
      if (
        name == "legend_title" ||
        name == "legend_title_font" ||
        name == "legend_title_size" ||
        name == "legend_text_size" ||
        name == "legend_text_font"
      ) {
        legendParam[name] = value;
        this.updateMethod(param);
        if (types == "tag") {
          this.updateMethodTag(param);
        }
      } else {
        legendParam[name] = value;
        this.updateMethod(param, "group");
        if (types == "tag") {
          this.updateMethodTag(param, "group");
        }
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

  updateMethodTag = (type, group) => {
    const xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam,
      legendParam = this.state.legendParam;
    if (type == "xaxisParam") {
      d3.select(".xLabels-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else if (type == "yaxisParam") {
      d3.select(".yLabels-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    } else if (type == "legendParam") {
      if (group == "group") {
        d3.selectAll(".group-text-detail")
          .attr("fill", legendParam.legend_text_color2)
          .attr("font-size", legendParam.legend_text_size2)
          .attr("font-family", legendParam.legend_text_font2);
      } else {
        d3.selectAll(".legend-text")
          .attr("fill", legendParam.legend_text_color)
          .attr("font-size", legendParam.legend_text_size)
          .attr("font-family", legendParam.legend_text_font);
      }
    }
  };

  updateMethod = (type, group) => {
    const themeParam = this.state.themeParam,
      xaxisParam = this.state.xaxisParam,
      yaxisParam = this.state.yaxisParam,
      legendParam = this.state.legendParam;

    if (type == "themeParam") {
      d3.select(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      d3.select(".xaxis-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else if (type == "yaxisParam") {
      d3.select(".yaxis-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    } else if (type == "legendParam") {
      if (group == "group") {
        d3.selectAll(".legend-group-detail")
          .text(legendParam.legend_title2)
          .attr("fill", legendParam.legend_title_color2)
          .attr("font-size", legendParam.legend_title_size2)
          .attr("font-family", legendParam.legend_title_font2);
      } else {
        d3.select(".legend-title-container")
          .selectAll("text")
          .text(legendParam.legend_title)
          .attr("fill", legendParam.legend_title_color)
          .attr("font-size", legendParam.legend_title_size)
          .attr("font-family", legendParam.legend_title_font);
      }
    }
  };

  plotStyleFn = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked ? "1" : "0";
    d3.selectAll(".rect-details-item").style(
      "stroke-width",
      chartParam.type == "1" ? "0.7px" : "0px"
    );
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.updateFn();
      }
    );
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.value;
    this.setState(
      {
        chartParam: chartParam
      },
      () => {
        this.updateFn();
      }
    );
    if (name == "show_group") {
      this.setState(
        {
          groupHeight: e.target.value === "1" ? 20 : -2
        },
        () => {
          this.drawChart();
        }
      );
    } else {
      d3.select(".yLabels-container")
        .selectAll("text")
        .attr("font-style", chartParam.latin_italics ? "italic" : "normal");
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-color", ".legend-color-colpick");
    this.colorSelect(".legend-text-color", "legend-text-color-colpick");
    this.colorSelect(".legend-color2", ".legend-color-colpick2");
    this.colorSelect(".legend-text-color2", "legend-text-color-colpick2");
  };

  fixColor = val => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    if (val == ".theme-color") {
      return colorPrefix(themeParam.main_title_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    } else if (val == ".legend-text-color") {
      return colorPrefix(legendParam.legend_text_color);
    } else if (val == ".legend-color") {
      return colorPrefix(legendParam.legend_title_color);
    } else if (val == ".legend-text-color2") {
      return colorPrefix(legendParam.legend_text_color2);
    } else if (val == ".legend-color2") {
      return colorPrefix(legendParam.legend_title_color2);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
          this.updateMethod("yaxisParam");
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
          this.updateMethodTag("xaxisParam");
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
          this.updateMethodTag("yaxisParam");
        } else if (val == ".legend-color") {
          legendParam.legend_title_color = "#" + hex;
          this.updateMethod("legendParam");
        } else if (val == ".legend-text-color") {
          legendParam.legend_text_color = "#" + hex;
          this.updateMethodTag("legendParam");
        } else if (val == ".legend-color2") {
          legendParam.legend_title_color2 = "#" + hex;
          this.updateMethod("legendParam", "group");
        } else if (val == ".legend-text-color2") {
          legendParam.legend_text_color2 = "#" + hex;
          this.updateMethodTag("legendParam", "group");
        }
        this.setState({
          themeParam: themeParam,
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          legendParam: legendParam
        });
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  group = (array, subGroupLength) => {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  downloadButton = value => {
    const { width, height, toRight, toBottom } = this.state;
    const svg = document.querySelector("#heatmap_chart");
    const xml = new XMLSerializer().serializeToString(svg);
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "热图",
      type: value,
      size: [width + toRight, height + toBottom]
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

  drawChart = () => {
    var that = this;
    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSizeWidth,
      gridSizeHeight,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      heatMapData,
      colJSON,
      rowJSON,
      groupArr,
      uniqueArr,
      treeDepth_num,
      legendParam,
      category_color_group,
      category_color
    } = this.state;

    this.state.backup_xLines = [];
    this.state.backup_yLines = [];
    /*
      横向树状图所需要的变量
    */
    const yLines_treeRoot = d3.hierarchy(rowJSON !== null ? rowJSON : []);
    d3.tree(yLines_treeRoot);
    //nodes
    const yLines_nodes = yLines_treeRoot.descendants();
    //links
    const yLines_links = yLines_treeRoot.links();
    const yLines_depthArr = [];
    let yLines_depthNum,
      i1 = 0,
      yLines_new_depthArr,
      toRight = 0;
    yLines_nodes.forEach(item => {
      yLines_depthArr.push(item.depth);
    });
    yLines_depthNum = yLines_treeRoot.height;
    /*
      纵向树状图所需要的变量 
     */
    const xLines_treeRoot = d3.hierarchy(colJSON !== null ? colJSON : []);
    d3.tree(xLines_treeRoot);
    //nodes
    const xLines_nodes = xLines_treeRoot.descendants();
    //links
    const xLines_links = xLines_treeRoot.links();
    const xLines_depthArr = [];
    let xLines_depthNum,
      i2 = 0,
      xLines_new_depthArr,
      toBottom = 0;
    xLines_nodes.forEach(item => {
      xLines_depthArr.push(item.depth);
    });
    xLines_depthNum = xLines_treeRoot.height;

    if (chartParam.clustering === "rows") {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = 0 + this.state.groupHeight + 2;
    } else if (chartParam.clustering === "cols") {
      toRight = 0;
      toBottom = xLines_depthNum * treeDepth_num + this.state.groupHeight + 2;
    } else if (chartParam.clustering === "none") {
      toRight = 0;
      toBottom = 0 + this.state.groupHeight + 2;
    } else {
      toRight = yLines_depthNum * treeDepth_num;
      toBottom = xLines_depthNum * treeDepth_num + this.state.groupHeight + 2;
    }

    this.setState({
      toRight: toRight,
      toBottom: toBottom
    });

    /*
     正式绘图 
    */
    const colors = []; //heatMapColor[chartParam.color_name];
    category_color.forEach(item => {
      colors.push(item.color);
    });

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width + toRight)
      .attr("height", height + toBottom);

    const offsetX =
      $("#heatmap_chart").offset().left - $(".charts").offset().left;

    svg
      .append("g")
      .attr("class", "yLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".yLabels")
      .data(yLines)
      .enter()
      .append("text")
      .attr("class", d => {
        return `y-${stripscript(d)}`;
      })
      .attr("display", d => {
        return `${this.state.checkedList.indexOf(d) >= 0 ? "block" : "none"}`;
      })
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(${xLines.length * gridSizeWidth + 5 + toRight},${
          i * gridSizeHeight + gridSizeHeight / 2 + toBottom + 5
        })`;
      })
      .attr("text-anchor", "start")
      .attr("fill", yaxisParam.y_text_color)
      .attr("font-style", chartParam.latin_italics ? "italic" : "normal")
      .attr("font-family", yaxisParam.y_text_font)
      .attr("font-size", yaxisParam.y_text_size + "px")
      .attr(
        "opacity",
        chartParam.show_name === "rows" || chartParam.show_name === "cols_rows"
          ? "1"
          : "0"
      );

    let newXlinesArr = [];
    this.state.renameArr.forEach((item, index) => {
      let obj = {};
      obj["old"] = xLines[index];
      obj["new"] = item;
      newXlinesArr.push(obj);
    });

    svg
      .append("g")
      .attr("class", "xLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".xLabels")
      .data(newXlinesArr)
      .enter()
      .append("text")
      .attr("class", d => {
        return `x-${stripscript(d.old)}`;
      })
      .text(d => {
        return d.new;
      })
      .attr("transform", (d, i) => {
        return `translate(${
          i * gridSizeWidth + 5 + gridSizeWidth / 2 + toRight
        },${yLines.length * gridSizeHeight + 6 + toBottom})rotate(-90)`;
      })
      .attr("text-anchor", "end")
      .attr("fill", xaxisParam.x_text_color)
      .attr("font-family", xaxisParam.x_text_font)
      .attr("font-size", xaxisParam.x_text_size + "px")
      .attr(
        "opacity",
        chartParam.show_name === "cols" || chartParam.show_name === "cols_rows"
          ? "1"
          : "0"
      );

    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, d => {
        return d.value;
      }),
      // this.state.scale == "row" || this.state.scale == "column"
      //   ?
      0,
      // : d3.median(heatMapData, d => {
      //     return d.value;
      // })
      d3.max(heatMapData, d => {
        return d.value;
      })
    ];

    const data_tip_backup = [];
    data_tip.map(item => {
      data_tip_backup.push(item.toFixed(2));
    });

    const colorScale = d3.scaleLinear().domain(data_tip_backup).range(colors);

    heatMapData.sort((a, b) => {
      return a.value - b.value;
    });

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".rect")
      .data(heatMapData)
      .enter()
      .append("rect")
      .attr("class", d => {
        return `xLines${Number.parseInt(
          xLines.indexOf(d.hour) * gridSizeWidth + toRight
        )} yLines${Number.parseInt(
          yLines.indexOf(d.day) * gridSizeHeight + toBottom
        )} rect-details-item`;
      })
      .attr("x", d => {
        return Number.parseInt(
          xLines.indexOf(d.hour) * gridSizeWidth + toRight
        );
      })
      .attr("y", d => {
        return Number.parseInt(
          yLines.indexOf(d.day) * gridSizeHeight + toBottom
        );
      })
      .attr("id", d => {
        return d.value;
      })
      .attr("width", gridSizeWidth)
      .attr("height", gridSizeHeight)
      .style("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "0.4");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "0.4");
        d3.select(".tips-content")
          .style("display", "block")
          .style(
            "left",
            (xLines.indexOf(e.hour) + 1) * gridSizeWidth +
              toRight +
              margin.left +
              offsetX +
              "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSizeHeight +
              toBottom +
              margin.top +
              "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(
          that.state.renameArr[xLines.indexOf(e.hour)]
        );
        d3.select(".value-tips").text(e.value);
        d3.select(`.x-${stripscript(e.hour)}`).attr("fill", "red");
        d3.select(`.y-${stripscript(e.day)}`).attr("fill", "red");
      })
      .on("mouseout", function (e) {
        d3.select(".tips-content").style("display", "none");
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "1");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "1");

        !that.state.xSelectedArr.includes(e.hour) &&
          d3
            .selectAll(`.x-${stripscript(e.hour)}`)
            .attr("fill", xaxisParam.x_text_color);

        !that.state.ySelectedArr.includes(e.day) &&
          d3
            .selectAll(`.y-${stripscript(e.day)}`)
            .attr("fill", yaxisParam.y_text_color);
      })
      .style("fill", d => {
        return colorScale(d.value);
      })
      .style("stroke", "#fefefe")
      .style("stroke-width", chartParam.type === "1" ? "0.7px" : "0px")
      .style("opacity", 0.2)
      .transition()
      .duration(1500)
      .style("opacity", 1);

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSizeWidth * xLines.length +
          toRight +
          this.state.max_length * 10
        },${margin.top + toBottom})`
      );

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .append("text")
      .attr("x", -5)
      .attr("y", 5)
      .attr("class", "legend-title")
      .text(legendParam.legend_title)
      .attr("fill", legendParam.legend_title_color)
      .attr("font-family", legendParam.legend_title_font)
      .attr("font-size", legendParam.legend_title_size);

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
      .selectAll(".ledend_text")
      .data(data_tip_backup)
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
      .attr("fill", legendParam.legend_text_color)
      .attr("font-size", legendParam.legend_text_size)
      .attr("font-family", legendParam.legend_text_font);

    const newGroup = [];
    let nums = 0;
    groupArr.forEach(item => {
      let obj = {
        x: 0,
        w: 0,
        group: 0
      };
      obj.x = nums;
      nums += item.data.length;
      obj.w = item.data.length;
      obj.group = item.groupIndex;
      newGroup.push(obj);
    });

    const group_container = svg
      .append("g")
      .attr("class", "group-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .style(
        "display",
        this.state.chartParam.show_group === "1" ? "block" : "none"
      );

    group_container
      .selectAll(".group-rect")
      .data(newGroup)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x * gridSizeWidth + toRight;
      })
      .attr("y", toBottom - this.state.groupHeight)
      .attr("width", d => {
        return d.w * gridSizeWidth;
      })
      .attr(
        "height",
        this.state.chartParam.show_group === "1"
          ? this.state.groupHeight - 3
          : 0
      )
      .style("fill", d => {
        return category_color_group[d.group].color; //valueArr[chartParam.group_color][d.group];
      });

    const group_legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          margin.left +
          gridSizeWidth * xLines.length +
          toRight +
          50 +
          this.state.max_length * 10
        },${margin.top + toBottom})`
      )
      .style(
        "display",
        this.state.chartParam.show_group === "1" ? "block" : "none"
      );

    group_legend_container
      .selectAll(".rect-group")
      .data(uniqueArr)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => {
        return i * 20 + 10;
      })
      .attr("height", 20)
      .attr("width", 20)
      .style("fill", (d, i) => {
        return category_color_group[i].color; //valueArr[chartParam.group_color][i];
      });

    group_legend_container
      .append("text")
      .attr("class", "legend-group-detail")
      .text(legendParam.legend_title2)
      .attr("x", 12)
      .attr("y", 4)
      .attr("text-anchor", "middle")
      .attr("fill", legendParam.legend_title_color2)
      .attr("font-size", legendParam.legend_title_size2)
      .attr("font-family", legendParam.legend_title_font2);

    const group_text_container = group_legend_container
      .append("g")
      .attr("class", "group-text");
    group_text_container
      .selectAll(".text-group")
      .data(uniqueArr)
      .enter()
      .append("text")
      .attr("class", "group-text-detail")
      .text(d => {
        return d;
      })
      .attr("y", (d, i) => {
        return i * 20 + 20 / 2 + 15;
      })
      .attr("x", 20 + 5)
      .attr("text-anchor", "start")
      .attr("fill", legendParam.legend_text_color2)
      .attr("font-size", legendParam.legend_text_size2)
      .attr("font-family", legendParam.legend_title_font2);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr(
        "transform",
        `translate(${
          (width - margin.left - margin.right) / 2 + toRight + margin.left
        } 25)`
      )
      .attr("text-anchor", "middle")
      .text(themeParam.main_title)
      .attr("font-size", themeParam.main_title_size + "px")
      .attr("font-family", themeParam.main_title_font)
      .attr("fill", themeParam.main_title_color);

    svg
      .append("g")
      .attr("class", "xaxis-title-container")
      .append("text")
      .attr("class", "xaxis-title")
      .attr(
        "transform",
        `translate(${
          (width - margin.left - margin.right) / 2 + margin.left + toRight
        } ${height + toBottom})`
      )
      .attr("text-anchor", "middle")
      .text(xaxisParam.x_title)
      .attr("font-size", xaxisParam.x_title_size + "px")
      .attr("font-family", xaxisParam.x_title_font)
      .attr("fill", xaxisParam.x_title_color);

    svg
      .append("g")
      .attr("class", "yaxis-title-container")
      .append("text")
      .attr("class", "yaxis-title")
      .attr(
        "transform",
        `translate(${10} ${
          (height - margin.top - margin.bottom) / 2 + margin.top + toBottom
        }) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yaxisParam.y_title)
      .attr("font-size", yaxisParam.y_title_size + "px")
      .attr("font-family", yaxisParam.y_title_font)
      .attr("fill", yaxisParam.y_title_color);
    /*
    
  
  横向树状图

  
  */

    let yLines_num = [];
    for (let i = 0; i < yLines.length; i++) {
      yLines_num.push({
        name: yLines[i],
        num: gridSizeHeight / 2 + i * gridSizeHeight
      });
    }

    yLines_new_depthArr = Array.from(new Set(yLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const transverse_tree = svg
      .append("g")
      .attr("class", "transverse")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    transverse_tree.selectAll(".transverse").data(yLines_nodes, d => {
      return d.id || (d.id = ++i1);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(yLines_nodes);

    //树的深度每层乘以一定的系数
    for (let i = 0; i < yLines_nodes.length; i++) {
      let item = yLines_nodes[i];
      this.state.backup_yLines.push({
        id: "yLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 2;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * treeDepth_num;
        }
      } else {
        item.y = yLines_depthNum * treeDepth_num;
      }
    }

    const outsideArr1 = [];
    function getOutsideArr1(obj) {
      if (obj !== undefined) {
        for (let i = 0; i < obj.length; i++) {
          let item = obj[i];
          if (item.children) {
            getOutsideArr1(item.children);
          } else {
            outsideArr1.push(item.name);
          }
        }
      }
    }
    if (rowJSON !== null) {
      getOutsideArr1(rowJSON.children);
    }

    const outsideX1 = [];
    for (let i = 0; i < outsideArr1.length; i++) {
      let item = outsideArr1[i];
      for (let j = 0; j < yLines_num.length; j++) {
        let data = yLines_num[j];
        if (item === data.name) {
          outsideX1.push({
            name: item,
            x: data.num + toBottom
          });
        }
      }
    }

    for (let i = 0; i < yLines_nodes.length; i++) {
      let item = yLines_nodes[i];
      for (let j = 0; j < outsideX1.length; j++) {
        let data = outsideX1[j];
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      }
    }

    for (let i = 0; i < yLines_new_depthArr.length; i++) {
      let data = yLines_new_depthArr[i];
      for (let j = 0; j < yLines_nodes.length; j++) {
        let item = yLines_nodes[j];
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _transverseFunLine = transverse_tree
      .selectAll("path.links")
      .data(yLines_links, d => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `yLines_${d.target.id}`;
      })
      .attr("class", "links")
      .style("cursor", "pointer")
      .style("fill", "none")
      .style("stroke", "#333333")
      .style("stroke-width", "2px")
      .on("click", function () {
        const self = this;
        that.mouseOperation(yLines_nodes, self, "yLines");
      });

    /**
     *
     *
     *
     * 纵向树状图
     */

    let xLines_num = [];
    for (let i = 0; i < xLines.length; i++) {
      xLines_num.push({
        name: xLines[i],
        num: gridSizeWidth / 2 + i * gridSizeWidth
      });
    }

    xLines_new_depthArr = Array.from(new Set(xLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const portrait_tree = svg
      .append("g")
      .attr("class", "portrait")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    portrait_tree.selectAll(".portrait").data(xLines_nodes, d => {
      return d.id || (d.id = ++i2);
    });

    //数据中添加标识 判断是否需要计算
    this.signMethod(xLines_nodes);

    //树的深度每层乘以一定的系数
    for (let i = 0; i < xLines_nodes.length; i++) {
      let item = xLines_nodes[i];
      this.state.backup_xLines.push({
        id: "xLines_" + item.id,
        name: item.data.name,
        isClick: false
      });
      if (item.children) {
        if (item.depth === 1) {
          item.y = 2;
        } else if (item.depth === 0) {
          item.y = 0;
        } else {
          item.y = item.depth * treeDepth_num;
        }
      } else {
        item.y = xLines_depthNum * treeDepth_num;
      }
    }

    const outsideArr2 = [];
    function getOutsideArr2(obj) {
      if (obj !== undefined) {
        for (let i = 0; i < obj.length; i++) {
          let item = obj[i];
          if (item.children) {
            getOutsideArr2(item.children);
          } else {
            outsideArr2.push(item.name);
          }
        }
      }
    }

    if (colJSON !== null) {
      getOutsideArr2(colJSON.children);
    }

    const outsideX2 = [];
    for (let i = 0; i < outsideArr2.length; i++) {
      let item = outsideArr2[i];
      for (let j = 0; j < xLines_num.length; j++) {
        let data = xLines_num[j];
        if (item === data.name) {
          outsideX2.push({
            name: item,
            x: data.num + toRight
          });
        }
      }
    }

    for (let i = 0; i < xLines_nodes.length; i++) {
      let item = xLines_nodes[i];
      for (let j = 0; j < outsideX2.length; j++) {
        let data = outsideX2[j];
        if (item.data.name === data.name) {
          item["x"] = data.x;
        }
      }
    }

    for (let i = 0; i < xLines_new_depthArr.length; i++) {
      let data = xLines_new_depthArr[i];
      for (let j = 0; j < xLines_nodes.length; j++) {
        let item = xLines_nodes[j];
        if (item.children) {
          if (data === item.depth) {
            let childrenArr = item.children;
            item["x"] =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _portraitFunLine = portrait_tree
      .selectAll("path.links")
      .data(xLines_links, d => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", d => {
        return `xLines_${d.target.id}`;
      })
      .attr("class", "links")
      .style("cursor", "pointer")
      .style("fill", "none")
      .style("stroke", "#333333")
      .style("stroke-width", "2px")
      .on("click", function () {
        const self = this;
        that.mouseOperation(xLines_nodes, self, "xLines");
      });

    if (
      chartParam.clustering === "cols" ||
      chartParam.clustering === "cols_rows"
    ) {
      _portraitFunLine.attr("d", this.portraitFunLine);
    }

    if (
      chartParam.clustering === "rows" ||
      chartParam.clustering === "cols_rows"
    ) {
      _transverseFunLine.attr("d", this.transverseFunLine);
    }
  };

  mouseOperation = (nodes_arr, self, lines_tip) => {
    const now_id_item = nodes_arr.filter(items => {
      return `${lines_tip}_${items.id}` === d3.select(self).attr("id");
    })[0];
    const id_arr = [],
      all_arr = [],
      selectedX = [],
      selectedY = [];
    this.getAllChildrenMethod(now_id_item.parent, id_arr, lines_tip);
    this.state.backup_xLines.forEach(item => {
      if (item.isClick) {
        selectedX.push(item);
      }
    });

    this.state.backup_yLines.forEach(item => {
      if (item.isClick) {
        selectedY.push(item);
      }
    });

    if (lines_tip === "xLines") {
      let isSame = this.arrMethod(selectedX, id_arr);
      id_arr.forEach(item => {
        this.state.backup_xLines.forEach(data => {
          if (id_arr.length === selectedX.length && isSame) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    } else {
      let isSamey = this.arrMethod(selectedY, id_arr);
      id_arr.forEach(item => {
        this.state.backup_yLines.forEach(data => {
          if (id_arr.length === selectedY.length && isSamey) {
            if (item.id === data.id) {
              item.isClick = data.isClick;
            }
          } else {
            item.isClick = false;
            data.isClick = false;
          }
        });
      });
    }

    nodes_arr.forEach(item => {
      all_arr.push({
        id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
        name: item.data.name
      });
    });

    const set = id_arr.map(item => {
      return item.id;
    });
    const resArr = all_arr.filter(item => !set.includes(item.id));
    resArr.forEach(item => {
      item["isClick"] = false;
    });

    let { xSelectedArr, ySelectedArr } = this.state;
    if (lines_tip === "xLines") {
      xSelectedArr.length = 0;
    } else {
      ySelectedArr.length = 0;
    }

    id_arr.forEach(item => {
      if (lines_tip === "xLines") {
        if (item.isClick) {
          xSelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          xSelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_xLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      } else {
        if (item.isClick) {
          ySelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          ySelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_yLines.forEach(data => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      }
    });

    this.setState({
      xSelectedArr: [...new Set(xSelectedArr)],
      ySelectedArr: [...new Set(ySelectedArr)]
    });

    this.state.xLines.forEach(item => {
      xSelectedArr.includes(item)
        ? d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "black");
    });

    this.state.yLines.forEach(item => {
      ySelectedArr.includes(item)
        ? d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "black");
    });

    resArr.forEach(item => {
      d3.select(`#${item.id}`).style("stroke", "#333333");
    });
  };

  //判断数组是否相同
  arrMethod = (arr1, arr2) => {
    const new_arr1 = [],
      new_arr2 = [];
    arr1.forEach(item => {
      new_arr1.push(item.id);
    });
    arr2.forEach(item => {
      new_arr2.push(item.id);
    });
    if (new_arr1.sort().toString() === new_arr2.sort().toString()) {
      return true;
    } else {
      return false;
    }
  };

  getAllChildrenMethod = (obj, id_arr, lines_tip) => {
    if (Object.prototype.toString.call(obj) === "[object Array]") {
      obj.forEach(item => {
        id_arr.push({
          id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
          name: item.data.name,
          isClick: false
        });
        if (item.children) {
          this.getAllChildrenMethod(item.children, id_arr, lines_tip);
        }
      });
    } else {
      if (obj.children) {
        this.getAllChildrenMethod(obj.children, id_arr, lines_tip);
      }
    }
  };

  signMethod = arr => {
    arr.forEach(item => {
      if (item.children) {
        this.signMethod(item.children);
        item.children.forEach(d => {
          if (d.depth > 1 && d.children) {
            d.parent.children.forEach(data => {
              data["isChildren"] = true;
            });
          }
        });
      }
    });
  };

  transverseFunLine = obj => {
    //路径 根据节点坐标绘制path的路径
    const s = obj.source,
      t = obj.target,
      treeDepth_num = this.state.treeDepth_num;
    if (t.isChildren) {
      return `M${s.y},${s.x}L${s.y + treeDepth_num},${s.x}L${
        s.y + treeDepth_num
      },${t.x}L${t.y},${t.x}`;
    } else {
      return `M${s.y},${s.x}L${s.y + (t.y - s.y) / 2},${s.x}L${
        s.y + (t.y - s.y) / 2
      },${t.x}L${t.y},${t.x}`;
    }
  };

  portraitFunLine = obj => {
    //路径 根据节点坐标绘制path的路径
    const s = obj.source,
      t = obj.target,
      treeDepth_num = this.state.treeDepth_num;

    if (t.isChildren) {
      return `M${s.x},${s.y}L${s.x},${s.y + treeDepth_num}L${t.x},${
        s.y + treeDepth_num
      }L${t.x},${t.y}`;
    } else {
      return `M${s.x},${s.y}L${s.x},${s.y + (t.y - s.y) / 2}L${t.x},${
        s.y + (t.y - s.y) / 2
      }L${t.x},${t.y}`;
    }
  };

  callBackFile = (obj, success, type) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      if (type == "first_props") {
        this.setState(
          {
            submitState: 0,
            dataSource: dataSource.data,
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
        this.setState(
          {
            submitState: 0,
            dataSource2: dataSource.data,
            uploadState2: true,
            columns2: dataSource.columns,
            plot_file_path2: obj.file_save_path,
            isFontweight2: true,
            error2: "文件上传成功"
          },
          () => {
            this.timeOut = setTimeout(() => {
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

  formValueChangeGroup = value => {
    this.formValueChange(value, "group_color", "chartParam");
  };

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true
    });
  };

  handleCancel_group = category_color => {
    this.setState({
      modalVisible_group: false,
      category_color_group: category_color
    });
  };

  handleOk_group = category_color => {
    this.setState(
      {
        modalVisible_group: false,
        category_color_group: category_color
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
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
      legendParam,
      category_color,
      category_color_group,
      modalVisible,
      modalVisible_group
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
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />

        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.group_color,
            formValueChange: this.formValueChangeGroup,
            reset: this.state.resetColor_group
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "60px", top: "100px" }}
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
            <CloudTitleComponent
              helpBool={true}
              title="交互热图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative",
                textAlign: "center"
              }}
            >
              <div className="plot-content-img-download">
                <div className="charts"></div>
                <div className="tips-content">
                  <div>
                    <span>样品</span>
                    <span className="hour-tips"></span>
                  </div>
                  <div>
                    <span>物种</span>
                    <span className="data-tips"></span>
                  </div>
                  <div>
                    <span>数值</span>
                    <span className="value-tips"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <Uploadfile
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
              callBackFile={this.callBackFile}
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
              isHeatmap={true}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {heatMapcoloArr.map((item, index) => {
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      显示分组
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_group")}
                        value={chartParam.show_group}
                        disabled={this.state.is_group}
                      >
                        <Radio value="1">是</Radio>
                        <Radio value="0">否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      分组颜色
                    </div>
                    <Select
                      value={chartParam.group_color}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "group_color", "chartParam")
                      }
                      disabled={chartParam.show_group == "1" ? false : true}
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
                      onClick={this.modalContentGroup}
                    />
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      显示聚类
                    </div>
                    <Select
                      value={chartParam.clustering}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "clustering", "chartParam")
                      }
                    >
                      <Option value="cols_rows">行列</Option>
                      <Option value="cols">列</Option>
                      <Option value="rows">行</Option>
                      <Option value="none">无</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      显示名称
                    </div>
                    <Select
                      value={chartParam.show_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "show_name", "chartParam")
                      }
                    >
                      <Option value="cols_rows">行列</Option>
                      <Option value="rows">行</Option>
                      <Option value="cols">列</Option>
                      <Option value="none">无</Option>
                    </Select>
                  </div>
                  {chartParam.show_name == "cols_rows" ||
                  chartParam.show_name == "rows" ? (
                    <div>
                      <div
                        className="chart-color"
                        style={{ borderBottom: "none", marginTop: "10px" }}
                      >
                        <div className="chart-style-item1 new-chart-title"></div>
                        <Checkbox
                          indeterminate={this.state.indeterminate}
                          onChange={value => this.onCheckAllChange(value)}
                          checked={this.state.checkAll}
                        >
                          全部行名
                        </Checkbox>
                      </div>
                      <div
                        className="chart-style-item2-container"
                        style={{ marginLeft: "93px", width: "227px" }}
                      >
                        <CheckboxGroup
                          options={this.state.plainOptions}
                          value={this.state.checkedList}
                          onChange={value => this.onChange(value)}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.type === "1" ? true : false}
                        onChange={e => this.plotStyleFn(e, "type")}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      是否斜体
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "latin_italics")}
                        value={chartParam.latin_italics}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingBottom: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      单元格宽度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Slider
                        min={1}
                        max={10}
                        step={0.5}
                        value={chartParam.width_coe}
                        onChange={value =>
                          this.transparencyChange(value, "width_coe")
                        }
                        style={{
                          width: 220,
                          marginLeft: 0,
                          marginRight: 0,
                          position: "relative",
                          top: 0
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <span>1</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "75px",
                          marginRight: "75px",
                          textAlign: "center"
                        }}
                        disabled={true}
                        value={chartParam.width_coe}
                      />
                      <span>10</span>
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingBottom: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      单元格高度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Slider
                        min={1}
                        max={10}
                        step={0.5}
                        value={chartParam.height_coe}
                        onChange={value =>
                          this.transparencyChange(value, "height_coe")
                        }
                        style={{
                          width: 220,
                          marginLeft: 0,
                          marginRight: 0,
                          position: "relative",
                          top: 0
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <span>1</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "75px",
                          marginRight: "75px",
                          textAlign: "center"
                        }}
                        disabled={true}
                        value={chartParam.height_coe}
                      />
                      <span>10</span>
                    </div>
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
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={themeParam.main_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_font",
                          "themeParam"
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
                      value={themeParam.main_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_size",
                          "themeParam"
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
                          style={{ background: themeParam.main_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_title_color)}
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
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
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
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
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
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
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
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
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
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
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
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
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
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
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
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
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
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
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
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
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
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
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
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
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

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">标题样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={legendParam.legend_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title",
                          "legendParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font",
                          "legendParam"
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
                      value={legendParam.legend_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size",
                          "legendParam"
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
                          style={{ background: legendParam.legend_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color)}
                        </div>
                        <div className="legend-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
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
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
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
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>

                  {/* 这是分隔符 */}

                  <div className="third-title">分组图例</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={legendParam.legend_title2}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title2",
                          "legendParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_title_font2}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font2",
                          "legendParam"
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
                      value={legendParam.legend_title_size2}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size2",
                          "legendParam"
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
                            background: legendParam.legend_title_color2
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color2)}
                        </div>
                        <div className="legend-color2 color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick2"></div>
                  </div>

                  <div className="third-title">分组图例标签</div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font2}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font2",
                          "legendParam",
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
                      value={legendParam.legend_text_size2}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size2",
                          "legendParam",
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
                          style={{ background: legendParam.legend_text_color2 }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color2)}
                        </div>
                        <div className="legend-text-color2 color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick2"></div>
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

export default HeatMapPlot;
