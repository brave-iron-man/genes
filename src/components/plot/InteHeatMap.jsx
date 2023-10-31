import React, { Component } from "react";
import * as d3 from "d3";
import { Checkbox, message, Spin, Select } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import { columnsData } from "../../utils/utils";
import {
  dataJsonMethod,
  stripscript,
  debounceOther,
  removeColPickMethod,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
} from "../../utils/tableMethods";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer,
} from "../common/plotCommon/AdjustmentContainer";
import {
  heatMapcoloArr,
  coloArr,
  valueArr,
  heatMapColor,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartRadioComponent,
  ChartSelectPlot,
  ChartCheckComponent,
  ChartSliderInputPlot,
  getTokenFn,
  downloadArr,
  ChartSelectIconPlot,
} from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut,
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import "../../style/InteStripBarplot";

const CheckboxGroup = Checkbox.Group;
const { Option } = Select;

const plot_arr = [
  { name: "rectangle", value: "rectangle", icon: "icon-Square" },
  { name: "color", value: "color", icon: "icon-heatmap1" },
  { name: "ellipse", value: "ellipse", icon: "icon-oval" },
  { name: "number", value: "number", icon: "icon-number" },
];
const rotateArr = [0, 45, -90];

class HeatMapPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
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
      chartParam: {
        color_name: "first_color",
        group_color: "first_color",
        type: true,
        rows_name: "1",
        cols_name: "1",
        show_group: "1",
        show_name: "cols_rows",
        clustering: "cols_rows",
        latin_italics: true,
        width_coe: 3,
        height_coe: 3,
        chartName: "rectangle",
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000",
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12,
        x_text_color: "#000000",
        x_text_rotate: -90,
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12,
        y_text_color: "#000000",
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: 12,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000",
        legend_title2: "Group",
        legend_title_font2: "Arial",
        legend_title_size2: 12,
        legend_title_color2: "#000000",
        legend_text_font2: "Arial",
        legend_text_size2: 12,
        legend_text_color2: "#000000",
      },
      width: 0,
      height: 0,
      margin: {
        top: 50,
        left: 50,
        bottom: 100,
        right: 0,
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
      checkedList: [],
      indeterminate: false,
      checkAll: true,
      plainOptions: [],
      category_color: [],
      category_color_group: [],
      modalVisible: false,
      modalVisible_group: false,
      chartOpen: false,
      old_obj1: {},
      old_obj2: {},
      isGetData: false,
      isLoading: false,
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("HeatMapPlot")) {
      this.setState(
        {
          ...getItem("HeatMapPlot"),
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

  previewData = (project_id) => {
    let {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      margin,
    } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
    };
    handleFetchGet(`${cloudApi.InteHeatMap}/${project_id}`).then((res) => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          group_file = res.data.group_file,
          param_data = res.data.param_data,
          plot_data = res.data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        let data1 = columnsData(data_file);
        let data2 = columnsData(group_file);
        let dataJson = plot_data;
        let data;
        if (dataJson.grouporder && dataJson.grouporder.length !== 0) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }
        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach((item) => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach((item) => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, (d) => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, (d) => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, (d) => {
          return d.group.length;
        });
        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 80;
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
            chartOpen: true,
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

  resizeChange = (name) => {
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
        category_color_group,
        old_obj1,
        old_obj2,
      } = this.state;
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (
          category_color.length == 0 ||
          name == "color_name" ||
          this.state.uploadRender == "re"
        ) {
          let backup_data = [...heatMapColor[chartParam.color_name]];
          const category_color_arr = getCategoryMethod({}, backup_data, true);
          const old_data1 = getOldMethod(
            category_color_arr,
            old_obj1,
            backup_data,
            chartParam.color_name
          );
          this.setState(
            {
              category_color: category_color_arr,
              resetColor: true,
              old_obj1: old_data1,
            },
            () => {
              this.setState({
                resetColor: false,
              });
            }
          );
        }

        if (
          category_color_group.length == 0 ||
          name == "group_color" ||
          this.state.uploadRender == "re"
        ) {
          let color_arr = valueArr[chartParam.group_color];
          const category_color_arr = getCategoryMethod(
            uniqueArr,
            color_arr,
            false
          );
          const old_data2 = getOldMethod(
            category_color_arr,
            old_obj2,
            color_arr,
            chartParam.group_color
          );

          this.setState(
            {
              category_color_group: category_color_arr,
              resetColor_group: true,
              old_obj2: old_data2,
            },
            () => {
              this.setState({
                resetColor_group: false,
              });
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
            ),
          },
          () => {
            this.drawChart();
          }
        );
      }
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("HeatMapPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.InteHeatMap).then((res) => {
      if (res.data.code === 2000) {
        let data_origin = { show_data: res.data.data.show_data };
        let data_origin2 = { show_data: res.data.group.show_group };
        let data1 = columnsData(data_origin);
        let data2 = columnsData(data_origin2);
        let dataJson = res.data.json;
        let margin = this.state.margin;
        let data;
        if (dataJson.grouporder && dataJson.grouporder.length !== 0) {
          data = dataJsonMethod(dataJson, dataJson.grouporder);
        } else {
          data = dataJsonMethod(dataJson);
        }

        let yLabel_length = [],
          xLabel_length = [];
        data.yLabel.forEach((item) => {
          yLabel_length.push(item.length);
        });
        data.xLabel.forEach((item) => {
          xLabel_length.push(item.length);
        });
        let max_length = d3.max(yLabel_length, (d) => {
          return d;
        });
        let max_x_length = d3.max(xLabel_length, (d) => {
          return d;
        });
        let group_max_length = d3.max(data.groupArr, (d) => {
          return d.group.length;
        });

        margin.right = max_length * 10 + group_max_length * 16 + 100;
        margin.bottom = max_x_length * 10 + 80;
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
            dataSource: data1.data,
            columns: data1.columns,
            dataSource2: data2.data,
            columns2: data2.columns,
            plot_file_path: res.data.data.data_path,
            plot_file_path2: res.data.group.group_path,
            submitState: 0,
            uploadRender: "re",
          },
          () => {
            this.resizeChange();
            this.state.uploadRender = "";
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
      legendParam,
      plot_file_path,
      plot_file_path2,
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
    params.data_file = plot_file_path;
    params.group_file = plot_file_path2;
    params.plot_param = plot_param;
    params.group = false;
    if (plot_param.clustering == "cols_rows") {
      params.clustering_method_rows = "average";
      params.clustering_method_cols = "average";
    } else if (plot_param.clustering == "rows") {
      params.clustering_method_rows = "average";
      params.clustering_method_cols = "none";
    } else if (plot_param.clustering == "cols") {
      params.clustering_method_rows = "none";
      params.clustering_method_cols = "average";
    } else {
      params.clustering_method_rows = "none";
      params.clustering_method_cols = "none";
    }
    return params;
  };

  submitFn = () => {
    handleFetchPostJson(cloudApi.InteHeatMap, this.paramsFn()).then((res) => {
      if (res.data.code === 2000) {
        if (res.data.plot_data.error_info) {
          message.error(res.data.plot_data.error_info);
          this.setState({
            submitState: 0,
          });
        } else {
          let dataJson = res.data.plot_data || {};
          let data;
          let { margin } = this.state;

          if (dataJson.grouporder && dataJson.grouporder.length !== 0) {
            data = dataJsonMethod(dataJson, dataJson.grouporder);
          } else {
            data = dataJsonMethod(dataJson);
          }

          let yLabel_length = [],
            xLabel_length = [];
          data.yLabel.forEach((item) => {
            yLabel_length.push(item.length);
          });
          data.xLabel.forEach((item) => {
            xLabel_length.push(item.length);
          });
          let max_length = d3.max(yLabel_length, (d) => {
            return d;
          });
          let max_x_length = d3.max(xLabel_length, (d) => {
            return d;
          });
          let group_max_length = d3.max(data.groupArr, (d) => {
            return d.group.length;
          });
          margin.right = max_length * 10 + group_max_length * 16 + 100;
          margin.bottom = max_x_length * 10 + 80;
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
              submitState: 1,
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              uploadRender: "re",
            },
            () => {
              this.saveArg();
              this.resizeChange();
              this.state.uploadRender = "";
            }
          );
        }
      } else {
        this.setState({
          submitState: 0,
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
      project_id,
      plot_file_path,
      plot_file_path2,
      isGetData,
    } = this.state;
    let params = {};
    params.project_id = project_id;
    let plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      {
        indeterminate: this.state.indeterminate,
        checkAll: this.state.checkAll,
      }
    );
    params.data_file = plot_file_path;
    params.group_file = plot_file_path2;
    params.plot_param = plot_param;
    params.group = false;
    if (plot_param.clustering == "cols_rows") {
      params.clustering_method_rows = "average";
      params.clustering_method_cols = "average";
    } else if (plot_param.clustering == "rows") {
      params.clustering_method_rows = "average";
      params.clustering_method_cols = "none";
    } else if (plot_param.clustering == "cols") {
      params.clustering_method_rows = "none";
      params.clustering_method_cols = "average";
    } else {
      params.clustering_method_rows = "none";
      params.clustering_method_cols = "none";
    }
    this.saveArg();

    handleFetchPut(cloudApi.InteHeatMap, params).then((res) => {
      if (res.data.code === 2000) {
        if (isGetData) {
          if (res.data.plot_data.error_info) {
            message.error(res.data.plot_data.error_info);
            this.setState({
              submitState: 0,
            });
          } else {
            let dataJson = res.data.plot_data || {};
            let data;
            let margin = this.state.margin;

            if (dataJson.grouporder && dataJson.grouporder.length !== 0) {
              data = dataJsonMethod(dataJson, dataJson.grouporder);
            } else {
              data = dataJsonMethod(dataJson);
            }

            let yLabel_length = [],
              xLabel_length = [];
            data.yLabel.forEach((item) => {
              yLabel_length.push(item.length);
            });
            data.xLabel.forEach((item) => {
              xLabel_length.push(item.length);
            });
            let max_length = d3.max(yLabel_length, (d) => {
              return d;
            });
            let max_x_length = d3.max(xLabel_length, (d) => {
              return d;
            });
            let group_max_length = d3.max(data.groupArr, (d) => {
              return d.group.length;
            });
            margin.right = max_length * 10 + group_max_length * 16 + 100;
            margin.bottom = max_x_length * 10 + 80;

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
                project_id: res.data.project_id,
                uploadRender: "re",
                isGetData: false,
                isLoading: false,
              },
              () => {
                this.resizeChange();
                this.state.uploadRender = "";
              }
            );
          }
        }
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
      legendParam: stateValue.legendParam,
      dataSource: stateValue.dataSource,
      columns: stateValue.columns,
      dataSource2: stateValue.dataSource2,
      columns2: stateValue.columns2,
      yLines: stateValue.yLines,
      xLines: stateValue.xLines,
      plainOptions: stateValue.plainOptions,
      checkedList: stateValue.checkedList,
      indeterminate: stateValue.indeterminate,
      checkAll: stateValue.checkAll,
      heatMapData: stateValue.heatMapData,
      colJSON: stateValue.colJSON,
      rowJSON: stateValue.rowJSON,
      groupArr: stateValue.groupArr,
      uniqueArr: stateValue.uniqueArr,
      max_length: stateValue.max_length,
      max_x_length: stateValue.max_x_length,
      group_max_length: stateValue.group_max_length,
      renameArr: stateValue.xLines,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      margin: stateValue.margin,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj1: stateValue.old_obj1,
      old_obj2: stateValue.old_obj2,
    };
    setItem("HeatMapPlot", plotparams);
  };

  submitImg = () => {
    this.setState(
      {
        submitState: 2,
      },
      () => {
        this.submitFn();
      }
    );
  };

  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam,
    });
    this.resizeChange();
    this.updateFn();
  };

  onCheckAllChange = (e) => {
    const { plainOptions } = this.state;
    this.setState(
      {
        checkedList: e.target.checked ? plainOptions : [],
        indeterminate: false,
        checkAll: e.target.checked,
      },
      () => {
        this.resizeChange();
        this.updateFn();
      }
    );
  };

  onChange = (checkedList) => {
    const { plainOptions } = this.state;
    this.setState(
      {
        checkedList,
        indeterminate:
          !!checkedList.length && checkedList.length < plainOptions.length,
        checkAll: checkedList.length === plainOptions.length,
      },
      () => {
        this.resizeChange();
        this.updateFn();
      }
    );
  };

  formValueChange = (value, name, param, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam, legendParam } =
      this.state;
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
          if (name == "clustering") {
            this.setState({
              isGetData: true,
              isLoading: true,
            });
          } else {
            this.drawChart();
          }
        }
      }
    } else if (param === "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
      this.updateMethod(param);
      this.drawChart();
      if (types === "tag") {
        this.updateMethodTag(param);
      }
    } else if (param === "yaxisParam") {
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
        if (types === "tag") {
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
        legendParam: legendParam,
      },
      () => {
        this.updateFn();
      }
    );
  };

  updateMethodTag = (type, group) => {
    const { xaxisParam, yaxisParam, legendParam } = this.state;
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
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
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
    chartParam[name] = e;
    d3.selectAll(".rect-details-item").style(
      "stroke-width",
      chartParam.type ? "0.7px" : "0px"
    );
    this.setState(
      {
        chartParam: chartParam,
      },
      () => {
        this.updateFn();
      }
    );
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e;
    this.setState(
      {
        chartParam: chartParam,
      },
      () => {
        this.updateFn();
      }
    );
    if (name !== "show_group") {
      d3.select(".yLabels-container")
        .selectAll("text")
        .attr("font-style", chartParam.latin_italics ? "italic" : "normal");
    } else {
      this.resizeChange();
    }
  };

  colorSelectWrap = () => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    this.colorSelect(themeParam, "main_title_color", ".theme-color");
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color");
    this.colorSelect(xaxisParam, "x_text_color", ".xaxis-text-color");
    this.colorSelect(yaxisParam, "y_text_color", ".yaxis-text-color");
    this.colorSelect(legendParam, "legend_title_color", ".legend-color");
    this.colorSelect(legendParam, "legend_text_color", ".legend-text-color");
    this.colorSelect(legendParam, "legend_title_color2", ".legend-color2");
    this.colorSelect(legendParam, "legend_text_color2", ".legend-text-color2");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (val == ".theme-color") {
          this.updateMethod("themeParam");
        } else if (val == ".xaxis-color") {
          this.updateMethod("xaxisParam");
        } else if (val == ".yaxis-color") {
          this.updateMethod("yaxisParam");
        } else if (val == ".xaxis-text-color") {
          this.updateMethodTag("xaxisParam");
        } else if (val == ".yaxis-text-color") {
          this.updateMethodTag("yaxisParam");
        } else if (val == ".legend-color") {
          this.updateMethod("legendParam");
        } else if (val == ".legend-text-color") {
          this.updateMethodTag("legendParam");
        } else if (val == ".legend-color2") {
          this.updateMethod("legendParam", "group");
        } else if (val == ".legend-text-color2") {
          this.updateMethodTag("legendParam", "group");
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      },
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

  downloadButton = (value) => {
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
      size: [width + toRight, height + toBottom],
    })
      .then((res) => {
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
      category_color,
    } = this.state;

    this.state.groupHeight = chartParam.show_group == "0" ? -2 : 20;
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
    yLines_nodes.forEach((item) => {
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
    xLines_nodes.forEach((item) => {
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
      toBottom: toBottom,
    });

    /*
     正式绘图 
    */
    const colors = [];
    category_color.forEach((item) => {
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
      .attr("class", (d) => {
        return `y-${stripscript(d)}`;
      })
      .attr("display", (d) => {
        return `${this.state.checkedList.indexOf(d) >= 0 ? "block" : "none"}`;
      })
      .text((d) => {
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
      .attr("font-size", yaxisParam.y_text_size)
      .attr(
        "opacity",
        chartParam.show_name === "rows" || chartParam.show_name === "cols_rows"
          ? "1"
          : "0"
      );

    let newXlinesArr = [];
    this.state.renameArr.forEach((item, index) => {
      let obj = {};
      obj.old = xLines[index];
      obj.new = item;
      newXlinesArr.push(obj);
    });
    const textOffset = {
      45: 20,
      0: 15,
      "-90": 6,
    };
    svg
      .append("g")
      .attr("class", "xLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".xLabels")
      .data(newXlinesArr)
      .enter()
      .append("text")
      .attr("class", (d) => {
        return `x-${stripscript(d.old)}`;
      })
      .text((d) => {
        return d.new;
      })
      .attr("transform", (d, i) => {
        return `translate(${
          i * gridSizeWidth + 5 + gridSizeWidth / 2 + toRight
        },${
          yLines.length * gridSizeHeight +
          toBottom +
          textOffset[xaxisParam.x_text_rotate]
        }) rotate(${xaxisParam.x_text_rotate})`;
      })
      .attr("text-anchor", "end")
      .attr("fill", xaxisParam.x_text_color)
      .attr("font-family", xaxisParam.x_text_font)
      .attr("font-size", xaxisParam.x_text_size)
      .attr(
        "opacity",
        chartParam.show_name === "cols" || chartParam.show_name === "cols_rows"
          ? "1"
          : "0"
      );

    //数据的三个重要的值
    const data_tip = [
      d3.min(heatMapData, (d) => {
        return d.value;
      }),
      // this.state.scale == "row" || this.state.scale == "column"
      //   ?
      0,
      // : d3.median(heatMapData, d => {
      //     return d.value;
      // })
      d3.max(heatMapData, (d) => {
        return d.value;
      }),
    ];

    const data_tip_backup = [];
    data_tip.map((item) => {
      data_tip_backup.push(item.toFixed(2));
    });

    const colorScale = d3.scaleLinear().domain(data_tip_backup).range(colors);

    heatMapData.sort((a, b) => {
      return a.value - b.value;
    });
    const draw = (chartName) => {
      const chartNameArr = ["rectangle", "color", "number"];
      // 正方形
      if (chartNameArr.includes(chartName)) {
        svg
          .append("g")
          .attr("class", "rect-container")
          .attr("transform", `translate(${margin.left},${margin.top})`)
          .selectAll(".rect")
          .data(heatMapData)
          .enter()
          .append("rect")
          .attr("class", (d) => {
            return `xLines${Number.parseInt(
              xLines.indexOf(d.hour) * gridSizeWidth + toRight
            )} yLines${Number.parseInt(
              yLines.indexOf(d.day) * gridSizeHeight + toBottom
            )} rect-details-item`;
          })
          .attr("x", (d) => {
            return Number.parseInt(
              xLines.indexOf(d.hour) * gridSizeWidth + toRight
            );
          })
          .attr("y", (d) => {
            return Number.parseInt(
              yLines.indexOf(d.day) * gridSizeHeight + toBottom
            );
          })
          .attr("id", (d) => {
            return d.value;
          })
          .attr("width", gridSizeWidth)
          .attr("height", gridSizeHeight)
          .style("cursor", "pointer")
          .on("mouseover", function (e) {
            d3.selectAll(
              `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
            ).style("fill-opacity", "0.4");
            d3.selectAll(
              `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
            ).style("fill-opacity", "0.4");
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
            ).style("fill-opacity", "1");
            d3.selectAll(
              `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
            ).style("fill-opacity", "1");

            !that.state.xSelectedArr.includes(e.hour) &&
              d3
                .selectAll(`.x-${stripscript(e.hour)}`)
                .attr("fill", xaxisParam.x_text_color);

            !that.state.ySelectedArr.includes(e.day) &&
              d3
                .selectAll(`.y-${stripscript(e.day)}`)
                .attr("fill", yaxisParam.y_text_color);
          })
          .attr("fill", (d) => {
            if (chartName !== "number") {
              return colorScale(d.value);
            }
            return "#fff";
          })
          .attr("stroke", () => {
            if (chartName === "rectangle") {
              return "#fefefe";
            }
            if (chartName === "number") {
              return "#666";
            }
            if (chartName === "color") {
              return "none";
            }
          })
          .style("stroke-width", chartParam.type ? "0.7px" : "0px")
          .style("opacity", 0.2)
          .transition()
          .duration(1500)
          .style("opacity", 1);

        if (chartName === "number") {
          svg
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`)
            .selectAll("text")
            .data(heatMapData)
            .join("text")
            .text((d) => {
              const val = parseInt(chartParam.width_coe - 3);
              return Number(d.value).toFixed(val > 0 ? val : 0);
            })
            .attr("text-anchor", "middle")
            .attr("x", (d) => {
              return (
                Number.parseInt(
                  xLines.indexOf(d.hour) * gridSizeWidth + toRight
                ) +
                gridSizeWidth / 2
              );
            })
            .attr("y", (d) => {
              return (
                Number.parseInt(
                  yLines.indexOf(d.day) * gridSizeHeight + toBottom
                ) +
                gridSizeHeight / 2 +
                5
              );
            })
            .attr("fill", (d) => colorScale(d.value));
        }
      } else if (chartName === "ellipse") {
        // 椭圆
        svg
          .append("g")
          .attr("class", "rect-container")
          .attr("transform", `translate(${margin.left},${margin.top})`)
          .selectAll("ellipse")
          .data(heatMapData)
          .join("ellipse")
          .attr("class", (d) => {
            return `xLines${Number.parseInt(
              xLines.indexOf(d.hour) * gridSizeWidth + toRight
            )} yLines${Number.parseInt(
              yLines.indexOf(d.day) * gridSizeHeight + toBottom
            )} rect-details-item`;
          })
          .attr("cx", (d) => {
            return (
              Number.parseInt(
                xLines.indexOf(d.hour) * gridSizeWidth + toRight
              ) +
              gridSizeWidth / 2
            );
          })
          .attr("cy", (d) => {
            return (
              Number.parseInt(
                yLines.indexOf(d.day) * gridSizeHeight + toBottom
              ) +
              gridSizeHeight / 2
            );
          })
          .attr("id", (d) => {
            return d.value;
          })
          .attr("rx", gridSizeWidth / 2)
          .attr("ry", gridSizeHeight / 2)
          .style("cursor", "pointer")
          .attr("fill", (d) => {
            return colorScale(d.value);
          })
          .on("mouseover", function (e) {
            d3.select(".rect-container")
              .selectAll("ellipse")
              .attr("opacity", (d) => {
                if (d.hour === e.hour || d.day === e.day) {
                  return "0.4";
                }
                return "1";
              });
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
            d3.select(".rect-container")
              .selectAll("ellipse")
              .attr("opacity", "1");

            !that.state.xSelectedArr.includes(e.hour) &&
              d3
                .selectAll(`.x-${stripscript(e.hour)}`)
                .attr("fill", xaxisParam.x_text_color);

            !that.state.ySelectedArr.includes(e.day) &&
              d3
                .selectAll(`.y-${stripscript(e.day)}`)
                .attr("fill", yaxisParam.y_text_color);
          })
          .attr("stroke", "#fefefe")
          .style("stroke-width", chartParam.type ? "0.7px" : "0px")
          .attr("opacity", 0.2)
          .transition()
          .duration(1500)
          .attr("opacity", 1);
      }
    };

    draw(chartParam.chartName);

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
      .text((d) => {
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
    groupArr.forEach((item) => {
      let obj = {
        x: 0,
        w: 0,
        group: 0,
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
      .attr("x", (d) => {
        return d.x * gridSizeWidth + toRight;
      })
      .attr("y", toBottom - this.state.groupHeight)
      .attr("width", (d) => {
        return d.w * gridSizeWidth;
      })
      .attr(
        "height",
        this.state.chartParam.show_group === "1"
          ? this.state.groupHeight - 3
          : 0
      )
      .style("fill", (d) => {
        return category_color_group[d.group].color;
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
        return category_color_group[i].color;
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
      .text((d) => {
        return d;
      })
      .attr("y", (d, i) => {
        return i * 20 + 20 / 2 + 15;
      })
      .attr("x", 20 + 5)
      .attr("text-anchor", "start")
      .attr("fill", legendParam.legend_text_color2)
      .attr("font-size", legendParam.legend_text_size2)
      .attr("font-family", legendParam.legend_text_font2);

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
      .attr("font-size", themeParam.main_title_size)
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
        } ${height + toBottom - 2})`
      )
      .attr("text-anchor", "middle")
      .text(xaxisParam.x_title)
      .attr("font-size", xaxisParam.x_title_size)
      .attr("font-family", xaxisParam.x_title_font)
      .attr("fill", xaxisParam.x_title_color);

    svg
      .append("g")
      .attr("class", "yaxis-title-container")
      .append("text")
      .attr("class", "yaxis-title")
      .attr(
        "transform",
        `translate(${20} ${
          (height - margin.top - margin.bottom) / 2 + margin.top + toBottom
        }) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yaxisParam.y_title)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font)
      .attr("fill", yaxisParam.y_title_color);
    /*
    
  
  横向树状图

  
  */

    let yLines_num = [];
    for (let i = 0; i < yLines.length; i++) {
      yLines_num.push({
        name: yLines[i],
        num: gridSizeHeight / 2 + i * gridSizeHeight,
      });
    }

    yLines_new_depthArr = Array.from(new Set(yLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const transverse_tree = svg
      .append("g")
      .attr("class", "transverse")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    transverse_tree.selectAll(".transverse").data(yLines_nodes, (d) => {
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
        isClick: false,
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
            x: data.num + toBottom,
          });
        }
      }
    }

    for (let i = 0; i < yLines_nodes.length; i++) {
      let item = yLines_nodes[i];
      for (let j = 0; j < outsideX1.length; j++) {
        let data = outsideX1[j];
        if (item.data.name === data.name) {
          item.x = data.x;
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
            item.x =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _transverseFunLine = transverse_tree
      .selectAll("path.links")
      .data(yLines_links, (d) => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", (d) => {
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
        num: gridSizeWidth / 2 + i * gridSizeWidth,
      });
    }

    xLines_new_depthArr = Array.from(new Set(xLines_depthArr)).sort((a, b) => {
      return b - a;
    });

    const portrait_tree = svg
      .append("g")
      .attr("class", "portrait")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    portrait_tree.selectAll(".portrait").data(xLines_nodes, (d) => {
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
        isClick: false,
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
            x: data.num + toRight,
          });
        }
      }
    }

    for (let i = 0; i < xLines_nodes.length; i++) {
      let item = xLines_nodes[i];
      for (let j = 0; j < outsideX2.length; j++) {
        let data = outsideX2[j];
        if (item.data.name === data.name) {
          item.x = data.x;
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
            item.x =
              (childrenArr[childrenArr.length - 1]["x"] - childrenArr[0]["x"]) /
                2 +
              childrenArr[0]["x"];
          }
        }
      }
    }

    const _portraitFunLine = portrait_tree
      .selectAll("path.links")
      .data(xLines_links, (d) => {
        return d.target.id;
      })
      .enter()
      .insert("path", "g")
      .attr("id", (d) => {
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
    // x轴聚类树
    if (
      chartParam.clustering === "cols" ||
      chartParam.clustering === "cols_rows"
    ) {
      _portraitFunLine.attr("d", this.portraitFunLine);
    }
    // y轴聚类树
    if (
      chartParam.clustering === "rows" ||
      chartParam.clustering === "cols_rows"
    ) {
      _transverseFunLine.attr("d", this.transverseFunLine);
    }
  };

  mouseOperation = (nodes_arr, self, lines_tip) => {
    const now_id_item = nodes_arr.filter((items) => {
      return `${lines_tip}_${items.id}` === d3.select(self).attr("id");
    })[0];
    const id_arr = [],
      all_arr = [],
      selectedX = [],
      selectedY = [];
    this.getAllChildrenMethod(now_id_item.parent, id_arr, lines_tip);
    this.state.backup_xLines.forEach((item) => {
      if (item.isClick) {
        selectedX.push(item);
      }
    });

    this.state.backup_yLines.forEach((item) => {
      if (item.isClick) {
        selectedY.push(item);
      }
    });

    if (lines_tip === "xLines") {
      let isSame = this.arrMethod(selectedX, id_arr);
      id_arr.forEach((item) => {
        this.state.backup_xLines.forEach((data) => {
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
      id_arr.forEach((item) => {
        this.state.backup_yLines.forEach((data) => {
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

    nodes_arr.forEach((item) => {
      all_arr.push({
        id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
        name: item.data.name,
      });
    });

    const set = id_arr.map((item) => {
      return item.id;
    });
    const resArr = all_arr.filter((item) => !set.includes(item.id));
    resArr.forEach((item) => {
      item.isClick = false;
    });

    let { xSelectedArr, ySelectedArr } = this.state;
    if (lines_tip === "xLines") {
      xSelectedArr.length = 0;
    } else {
      ySelectedArr.length = 0;
    }

    id_arr.forEach((item) => {
      if (lines_tip === "xLines") {
        if (item.isClick) {
          xSelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_xLines.forEach((data) => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          xSelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_xLines.forEach((data) => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      } else {
        if (item.isClick) {
          ySelectedArr.length = 0;
          d3.select(`#${item.id}`).style("stroke", "#333333");
          this.state.backup_yLines.forEach((data) => {
            if (item.id === data.id) {
              data.isClick = false;
            }
          });
        } else {
          ySelectedArr.push(item.name);
          d3.select(`#${item.id}`).style("stroke", "red");
          this.state.backup_yLines.forEach((data) => {
            if (item.id === data.id) {
              data.isClick = true;
            }
          });
        }
      }
    });

    this.setState({
      xSelectedArr: [...new Set(xSelectedArr)],
      ySelectedArr: [...new Set(ySelectedArr)],
    });

    this.state.xLines.forEach((item) => {
      xSelectedArr.includes(item)
        ? d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.x-${stripscript(item)}`).attr("fill", "black");
    });

    this.state.yLines.forEach((item) => {
      ySelectedArr.includes(item)
        ? d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "red")
        : d3.selectAll(`.y-${stripscript(item)}`).attr("fill", "black");
    });

    resArr.forEach((item) => {
      d3.select(`#${item.id}`).style("stroke", "#333333");
    });
  };

  //判断数组是否相同
  arrMethod = (arr1, arr2) => {
    const new_arr1 = [],
      new_arr2 = [];
    arr1.forEach((item) => {
      new_arr1.push(item.id);
    });
    arr2.forEach((item) => {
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
      obj.forEach((item) => {
        id_arr.push({
          id: (lines_tip === "xLines" ? "xLines_" : "yLines_") + item.id,
          name: item.data.name,
          isClick: false,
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

  signMethod = (arr) => {
    arr.forEach((item) => {
      if (item.children) {
        this.signMethod(item.children);
        item.children.forEach((d) => {
          if (d.depth > 1 && d.children) {
            d.parent.children.forEach((data) => {
              data.isChildren = true;
            });
          }
        });
      }
    });
  };

  transverseFunLine = (obj) => {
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

  portraitFunLine = (obj) => {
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

  modalContentGroup = () => {
    this.setState({
      modalVisible_group: true,
    });
  };

  handleCancel_group = () => {
    this.setState({
      modalVisible_group: false,
    });
  };

  handleOk_group = (old_obj) => {
    const chartParam = this.state.chartParam;
    chartParam.group_color = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible_group: false,
        category_color_group: old_obj.category_color,
        old_obj2: old_obj,
      },
      () => {
        this.resizeChange();
      }
    );
  };

  modalContent = () => {
    this.setState({
      modalVisible: true,
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false,
    });
  };

  handleOk = (old_obj) => {
    const chartParam = this.state.chartParam;
    chartParam.color_name = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj1: old_obj,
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
      });
    }
  };

  collapseChange = (value) => {
    this.setState(
      {
        activeKey: value,
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  // 切换图形样式
  chartTypeChange = (value) => {
    this.setState(
      {
        chartParam: {
          ...this.state.chartParam,
          chartName: value,
        },
      },
      () => {
        if (this.state.heatMapData.length > 0) {
          this.drawChart();
        }
        this.updateFn();
      }
    );
  };

  render() {
    const {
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
      legendParam,
      category_color,
      category_color_group,
      modalVisible,
      modalVisible_group,
      resetColor,
      resetColor_group,
      chartOpen,
      old_obj1,
      old_obj2,
      isLoading,
      indeterminate,
      checkAll,
      plainOptions,
      checkedList,
      activeKey,
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;
    console.log(category_color);
    console.log(heatMapColor);
    console.log(heatMapcoloArr);
    return (
      <div className="plot">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: heatMapcoloArr,
            valueArr: heatMapColor,
            color_name: chartParam.color_name,
            reset: resetColor,
            old_obj: old_obj1,
          }}
        />

        <ColorModalComponent
          {...{
            modalVisible: modalVisible_group,
            handleCancel: this.handleCancel_group,
            handleOk: this.handleOk_group,
            category_color: category_color_group,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.group_color,
            reset: resetColor_group,
            old_obj: old_obj2,
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative",
                textAlign: "center",
              }}
            >
              {isLoading ? (
                <div
                  className="loading-container"
                  style={{ position: "relative", top: "200px" }}
                >
                  <Spin tip="Loading..." />
                </div>
              ) : (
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
              )}
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent
              tabFn={this.tabFn}
              tab={tab}
            />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "分组文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={dataSource2}
              titleNode={
                <div>
                  <p>
                    1.列名不能为纯数字、不要包含中文、逗号、空格或者其它特殊符号；
                  </p>
                  <p>2.数据中不能包含重复行名；</p>
                  <p>3.数据要求都是数值型。 </p>
                  <p>4.数据至少要2行2列。</p>
                </div>
              }
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey,
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name",
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContent,
                        isModal: true,
                        selectList: heatMapcoloArr,
                      }}
                    />
                    <ChartSelectIconPlot
                      param={chartParam}
                      name={"chartName"}
                      selectIconList={plot_arr}
                      element_name={"图形样式"}
                      formValueChange={this.chartTypeChange}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: "chartParam",
                        param: chartParam,
                        name: "show_group",
                        element_name: "显示分组",
                        formValueChange: (value) => {
                          this.radioChange(value, "show_group");
                        },
                        radioArr: [
                          { name: "是", value: "1" },
                          { name: "否", value: "0" },
                        ],
                      }}
                    />
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "group_color",
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContentGroup,
                        isModal: true,
                        selectList: coloArr,
                        element_name: "分组颜色",
                        disabled: chartParam.show_group == "1" ? false : true,
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "clustering",
                        selectArr: [
                          { name: "行列", value: "cols_rows" },
                          { name: "列", value: "cols" },
                          { name: "行", value: "rows" },
                          { name: "无", value: "none" },
                        ],
                        element_name: "显示聚类",
                        formValueChange: this.formValueChange,
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "show_name",
                        selectArr: [
                          { name: "行列", value: "cols_rows" },
                          { name: "列", value: "cols" },
                          { name: "行", value: "rows" },
                          { name: "无", value: "none" },
                        ],
                        element_name: "显示名称",
                        formValueChange: this.formValueChange,
                      }}
                    />
                    {chartParam.show_name == "cols_rows" ||
                    chartParam.show_name == "rows" ? (
                      <div>
                        <div
                          className="chart-color cancel-border-bottom"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="chart-style-item1 new-chart-title"></div>
                          <Checkbox
                            indeterminate={indeterminate}
                            onChange={(value) => this.onCheckAllChange(value)}
                            checked={checkAll}
                          >
                            全部行名
                          </Checkbox>
                        </div>
                        <div
                          className="chart-style-item2-container"
                          style={{ marginLeft: "93px", width: "227px" }}
                        >
                          <CheckboxGroup
                            options={plainOptions}
                            value={checkedList}
                            onChange={(value) => this.onChange(value)}
                          />
                        </div>
                      </div>
                    ) : null}
                    <ChartCheckComponent
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "type",
                        formValueChange: (value) => {
                          this.plotStyleFn(value, "type");
                        },
                        element_name: "图表样式",
                        check_name: "添加网格线",
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: "chartParam",
                        param: chartParam,
                        name: "latin_italics",
                        element_name: "是否斜体",
                        formValueChange: (value) => {
                          this.radioChange(value, "latin_italics");
                        },
                        radioArr: [
                          { name: "是", value: true },
                          { name: "否", value: false },
                        ],
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "width_coe",
                        element_name: "单元格宽度",
                        formValueChange: (value) => {
                          this.transparencyChange(value, "width_coe");
                        },
                        min: 1,
                        max: 10,
                        step: 0.5,
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "height_coe",
                        element_name: "单元格高度",
                        formValueChange: (value) => {
                          this.transparencyChange(value, "height_coe");
                        },
                        min: 1,
                        max: 10,
                        step: 0.5,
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
                        title: "main_title",
                        title_font: "main_title_font",
                        title_size: "main_title_size",
                        formValueChange: this.formValueChange,
                        classType: "theme-color",
                        color_key: "main_title_color",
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
                        title: "x_title",
                        title_font: "x_title_font",
                        title_size: "x_title_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-color",
                        color_key: "x_title_color",
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: xaxisParam,
                        param_name: "xaxisParam",
                        text_font: "x_text_font",
                        text_size: "x_text_size",
                        formValueChange: this.formValueChange,
                        classType: "xaxis-text-color",
                        color_key: "x_text_color",
                        isTag: true,
                      }}
                    />
                    <div style={{ marginTop: "30px" }}>
                      <span style={{ display: "inline-block", width: "92px" }}>
                        角度
                      </span>
                      <Select
                        defaultValue={90}
                        style={{ width: 230 }}
                        onChange={(val) => {
                          this.formValueChange(
                            val,
                            "x_text_rotate",
                            "xaxisParam"
                          );
                        }}
                      >
                        {rotateArr.map((item, index) => {
                          return (
                            <Option
                              value={item}
                              key={index}
                            >
                              {Math.abs(item)}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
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
                        title: "y_title",
                        title_font: "y_title_font",
                        title_size: "y_title_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-color",
                        color_key: "y_title_color",
                      }}
                    />
                    <TagStyleComponent
                      {...{
                        param: yaxisParam,
                        param_name: "yaxisParam",
                        text_font: "y_text_font",
                        text_size: "y_text_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-text-color",
                        color_key: "y_text_color",
                        isTag: true,
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "热图图例",
                  "legendParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TextStyleComponent
                      {...{
                        param: legendParam,
                        param_name: "legendParam",
                        title: "legend_title",
                        title_font: "legend_title_font",
                        title_size: "legend_title_size",
                        formValueChange: this.formValueChange,
                        classType: "legend-color",
                        color_key: "legend_title_color",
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
                        isTag: true,
                      }}
                    />
                  </PanelList>
                )}
                {chartParam.show_group === "1" &&
                  PanelContainer(
                    "分组图例",
                    "groupParam",
                    panelState,
                    chartOpen,
                    <PanelList>
                      <TextStyleComponent
                        {...{
                          param: legendParam,
                          param_name: "legendParam",
                          title: "legend_title2",
                          title_font: "legend_title_font2",
                          title_size: "legend_title_size2",
                          formValueChange: this.formValueChange,
                          classType: "legend-color2",
                          color_key: "legend_title_color2",
                        }}
                      />
                      <TagStyleComponent
                        {...{
                          param: legendParam,
                          param_name: "legendParam",
                          text_font: "legend_text_font2",
                          text_size: "legend_text_size2",
                          formValueChange: this.formValueChange,
                          classType: "legend-text-color2",
                          color_key: "legend_text_color2",
                          isTag: true,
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

export default HeatMapPlot;
