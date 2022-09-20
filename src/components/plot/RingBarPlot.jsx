import React, { Component } from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5radar from "@amcharts/amcharts5/radar";
import * as am5xy from "@amcharts/amcharts5/xy";
import ColorModalComponent from "../common/plotCommon/ColorModalComponent";
import { message, Input, Button } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  removeColPickMethod,
  dataReorganization,
  debounceOther,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
  deepcopy
} from "../../utils/tableMethods";
import {
  heatMapColor,
  heatMapcoloArr,
  coloArr,
  valueArr,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlot,
  getTokenFn,
  ChartSliderInputPlot
} from "../common/analysisCommon/FormComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  }
];
const imageArr = [
  { img: "straigh_line", value: "0" },
  { img: "short_straight_line", value: "10,10" },
  { img: "point", value: "2,2" },
  { img: "dash_dot", value: "10,10,2,2" },
  { img: "long_dash", value: "2,10,2,2" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
  let obj = {};
  obj.name = (
    <img src={require(`../../image/${item.img}.png`)} style={{ width: 180 }} />
  );
  obj.value = item.value;
  lineShapeArr.push(obj);
});
const fontsize_list = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];

let new_heatMapColor = deepcopy(heatMapColor);
for (let key in new_heatMapColor) {
  new_heatMapColor[key].pop();
}

class RingBarPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      chartData: [],
      activeKey: [],
      chartParam: {
        color_name: "first_color",
        color_name_bar: "fourth_color",
        grid_style: "2,2",
        grid_opacity: 0.5,
        inner_size: 40,
        out_size: 65,
        start_number: 0,
        end_number: 0
      },
      xaxisParam: {
        x_text_color: "#000000",
        x_text_font: "Arial",
        x_text_size: 12
      },
      yaxisParam: {
        y_text_color: "#000000",
        y_text_font: "Arial",
        y_text_size: 12
      },
      groupParam: {
        group_color: "#ffffff",
        group_size: 12,
        group_font: "Arial"
      },
      labelParam: {
        label_color: "#673ab7",
        label_size: 25,
        label_font: "Arial"
      },
      width: 0,
      height: 0,
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {},
      category_color_bar: [],
      modalVisible_bar: false,
      old_obj_bar: {},
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("RingBarPlot")) {
      this.setState(
        {
          ...getItem("RingBarPlot")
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
    let { chartParam, xaxisParam, yaxisParam, labelParam, groupParam } =
      this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      labelParam: labelParam,
      groupParam: groupParam
    };
    handleFetchGet(`${cloudApi.RingBarPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
          if (labelParam.hasOwnProperty(key)) {
            param.labelParam[key] = value;
          }
          if (groupParam.hasOwnProperty(key)) {
            param.groupParam[key] = value;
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
            chartData: chartData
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
    const {
      chartData,
      chartParam,
      category_color,
      old_obj,
      category_color_bar,
      old_obj_bar
    } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          let category_arr = [];
          chartData.data.forEach(item => {
            for (let key in item) {
              category_arr.push(key);
            }
          });
          const category_color_arr = getCategoryMethod(
            category_arr,
            color_arr,
            false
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

        if (category_color_bar.length == 0 || name == "color_name_bar") {
          let backup_data = new_heatMapColor[chartParam.color_name_bar];
          let category_color_bar_arr = [
            { name: "lower", color: "", selected: true },
            { name: "high", color: "", selected: false }
          ];
          category_color_bar_arr.forEach((item, index) => {
            item.color = backup_data[index];
          });
          const old_data = getOldMethod(
            category_color_bar_arr,
            old_obj_bar,
            backup_data,
            chartParam.color_name_bar
          );
          this.setState(
            {
              category_color_bar: category_color_bar_arr,
              resetColor_bar: true,
              old_obj_bar: old_data
            },
            () => {
              this.setState({
                resetColor_bar: false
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

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("RingBarPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.RingBarPlot).then(res => {
      if (res.data.code === 2000) {
        const chartParam = this.state.chartParam;
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
        let all_arr = [],
          all_data = [];
        res.data.json.plot_data.data.forEach(item => {
          for (let key in item) {
            item[key].forEach(data => {
              all_arr.push(data);
            });
          }
        });
        all_arr.forEach(item => {
          item.forEach(data => {
            if (!isNaN(data)) {
              all_data.push(data);
            }
          });
        });
        let max_value = Math.max.apply(null, all_data);
        let min_value = Math.min.apply(null, all_data);
        chartParam.end_number = max_value + max_value * 0.1;
        chartParam.start_number = min_value - min_value * 0.1;
        this.setState(
          {
            plot_file_path: data.data_path,
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            chartParam: chartParam,
            chartData: res.data.json.plot_data || []
          },
          () => {
            this.resizeChange();
          }
        );
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.updateMethod(param, name);
    this.forceUpdate();
    this.updateFn();
  };

  updateMethod = (param_name, name) => {
    const { yaxisParam, xaxisParam, chartParam } = this.state;
    if (param_name == "xaxisParam") {
      this.xRenderer.labels.template.setAll({
        radius: 10,
        textType: "radial",
        centerY: am5.p50,
        fontSize: xaxisParam.x_text_size + "px",
        fontFamily: xaxisParam.x_text_font,
        fill: xaxisParam.x_text_color
      });
    } else if (param_name == "yaxisParam") {
      this.yRenderer.labels.template.setAll({
        centerX: am5.p50,
        fontSize: yaxisParam.y_text_size + "px",
        fontFamily: yaxisParam.y_text_font,
        fill: yaxisParam.y_text_color
      });
    } else {
      if (name == "color_name" || name == "color_name_bar") {
        this.resizeChange(name);
      } else {
        if (name == "grid_style") {
          this.xRenderer.grid.template.setAll({
            location: 0.5,
            strokeDasharray: chartParam.grid_style.split(","),
            strokeOpacity: chartParam.grid_opacity
          });
          this.yRenderer.grid.template.setAll({
            strokeDasharray: chartParam.grid_style.split(","),
            strokeOpacity: chartParam.grid_opacity
          });
        } else if (name == "start_number" || name == "end_number") {
        } else {
          this.createChart();
        }
      }
    }
  };

  submitClick = () => {
    this.createChart();
  };

  colorSelectWrap = () => {
    const { xaxisParam, yaxisParam, groupParam, labelParam } = this.state;
    this.colorSelect(
      xaxisParam,
      "x_text_color",
      ".xaxis-text-color",
      "xaxisParam"
    );
    this.colorSelect(
      yaxisParam,
      "y_text_color",
      ".yaxis-text-color",
      "yaxisParam"
    );
    this.colorSelect(
      groupParam,
      "group_color",
      ".group-text-color",
      "groupParam"
    );
    this.colorSelect(
      labelParam,
      "label_color",
      ".label-text-color",
      "labelParam"
    );
  };

  colorSelect = (param, key, val, param_name) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.updateMethod(param_name);
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  createChart = () => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      groupParam,
      labelParam,
      category_color,
      category_color_bar,
      chartData
    } = this.state;
    am5.disposeAllRootElements();
    let root = am5.Root.new("chartdiv");
    let currentYear = chartData.time;

    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    let colors_bar = [];
    category_color_bar.forEach(item => {
      colors_bar.push(item.color);
    });

    let chart = root.container.children.push(
      am5radar.RadarChart.new(root, {
        panX: false,
        panY: false,
        wheelX: "panX",
        wheelY: "zoomX",
        innerRadius: am5.percent(chartParam.inner_size),
        radius: am5.percent(chartParam.out_size),
        startAngle: 270 - 170,
        endAngle: 270 + 170
      })
    );
    this.xRenderer = am5radar.AxisRendererCircular.new(root, {
      minGridDistance: 10
    });
    this.xRenderer.labels.template.setAll({
      radius: 10,
      textType: "radial",
      centerY: am5.p50,
      fontSize: xaxisParam.x_text_size + "px",
      fontFamily: xaxisParam.x_text_font,
      fill: xaxisParam.x_text_color
    });
    this.xRenderer.grid.template.setAll({
      location: 0.5,
      strokeDasharray: chartParam.grid_style.split(","),
      strokeOpacity: chartParam.grid_opacity
    });
    this.yRenderer = am5radar.AxisRendererRadial.new(root, {
      axisAngle: 90
    });
    this.yRenderer.labels.template.setAll({
      centerX: am5.p50,
      fontSize: yaxisParam.y_text_size + "px",
      fontFamily: yaxisParam.y_text_font,
      fill: yaxisParam.y_text_color
    });
    this.yRenderer.grid.template.setAll({
      strokeDasharray: chartParam.grid_style.split(","),
      strokeOpacity: chartParam.grid_opacity
    });
    let categoryAxis = chart.xAxes.push(
      am5xy.CategoryAxis.new(root, {
        maxDeviation: 0,
        categoryField: "country",
        renderer: this.xRenderer
      })
    );

    let valueAxis = chart.yAxes.push(
      am5xy.ValueAxis.new(root, {
        min: Number(chartParam.start_number),
        max: Number(chartParam.end_number),
        renderer: this.yRenderer
      })
    );
    let series = chart.series.push(
      am5radar.RadarColumnSeries.new(root, {
        calculateAggregates: true,
        name: "Series",
        xAxis: categoryAxis,
        yAxis: valueAxis,
        valueYField: "value" + currentYear,
        categoryXField: "country"
      })
    );

    series.columns.template.set("strokeOpacity", 0);

    series.set("heatRules", [
      {
        target: series.columns.template,
        key: "fill",
        min: am5.color(colors_bar[0]),
        max: am5.color(colors_bar[1]),
        dataField: "valueY"
      }
    ]);
    chart.radarContainer.children.push(
      am5.Label.new(root, {
        fontSize: labelParam.label_size,
        fontFamily: labelParam.label_font,
        text: currentYear,
        centerX: am5.p50,
        centerY: am5.p50,
        fill: am5.color(labelParam.label_color)
      })
    );

    let data = generateRadarData();
    series.data.setAll(data);
    categoryAxis.data.setAll(data);

    function generateRadarData() {
      let data = [];
      let i = 0;
      chartData.data.forEach(item => {
        for (let continent in item) {
          let continentData = item[continent];
          continentData.forEach(country => {
            let rawDataItem = { country: country[0] };
            for (let y = 1; y < country.length; y++) {
              rawDataItem["value" + currentYear] = country[y];
            }
            data.push(rawDataItem);
          });
          createRange(continent, continentData, i);
          i++;
        }
      });
      return data;
    }

    function createRange(name, continentData, index) {
      let axisRange = categoryAxis.createAxisRange(
        categoryAxis.makeDataItem({ above: true })
      );
      axisRange.get("label").setAll({ text: name });
      axisRange.set("category", continentData[0][0]);
      axisRange.set("endCategory", continentData[continentData.length - 1][0]);
      let fill = axisRange.get("axisFill");
      fill.setAll({
        toggleKey: "active",
        cursorOverStyle: "pointer",
        fill: colors[index],
        visible: true,
        innerRadius: -25
      });
      axisRange.get("grid").set("visible", false);

      let label = axisRange.get("label");
      label.setAll({
        fill: am5.color(groupParam.group_color),
        fontSize: groupParam.group_size + "px",
        fontFamily: groupParam.group_font,
        textType: "circular",
        radius: -16
      });

      fill.events.on("click", event => {
        let dataItem = event.target.dataItem;
        if (event.target.get("active")) {
          categoryAxis.zoom(0, 1);
        } else {
          categoryAxis.zoomToCategories(
            dataItem.get("category"),
            dataItem.get("endCategory")
          );
        }
      });
    }
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.RingBarPlot, this.paramsFn(true)).then(res => {
      if (res.data.code === 2000) {
        let all_arr = [],
          all_data = [],
          chartParam = this.state.chartParam;
        res.data.plot_data.plot_data.data.forEach(item => {
          for (let key in item) {
            item[key].forEach(data => {
              all_arr.push(data);
            });
          }
        });
        all_arr.forEach(item => {
          item.forEach(data => {
            if (!isNaN(data)) {
              all_data.push(data);
            }
          });
        });
        let max_value = Math.max.apply(null, all_data);
        let min_value = Math.min.apply(null, all_data);
        chartParam.end_number = max_value + max_value * 0.1;
        chartParam.start_number = min_value - min_value * 0.1;
        this.setState(
          {
            submitState: 1,
            tab: 1,
            chartOpen: true,
            project_id: res.data.project_id,
            chartParam: chartParam,
            chartData: res.data.plot_data.plot_data || []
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

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      labelParam,
      groupParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      labelParam,
      groupParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      xaxisParam: stateValue.xaxisParam,
      yaxisParam: stateValue.yaxisParam,
      labelParam: stateValue.labelParam,
      groupParam: stateValue.groupParam,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      chartData: stateValue.chartData,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,
      old_obj: stateValue.old_obj,
      old_obj_bar: stateValue.old_obj_bar
    };
    setItem("RingBarPlot", plotparams);
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.RingBarPlot, this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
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

  downloadButton = () => {
    let canvas = document.querySelector("#chartdiv canvas");
    if (!canvas) {
      message.warning("暂无数据！");
      return;
    }
    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "环形分组柱状图";
    a.click();
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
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

  modalContent_bar = value => {
    this.setState({
      modalVisible_bar: value
    });
  };

  handleOk_bar = old_obj => {
    const chartParam = this.state.chartParam;
    chartParam.color_name_bar = old_obj.color_name;
    this.setState(
      {
        chartParam: chartParam,
        modalVisible_bar: false,
        category_color_bar: old_obj.category_color,
        old_obj_bar: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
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
      height,
      width,
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      xaxisParam,
      yaxisParam,
      groupParam,
      labelParam,
      category_color,
      modalVisible,
      resetColor,
      category_color_bar,
      modalVisible_bar,
      resetColor_bar,
      chartOpen,
      activeKey,
      old_obj,
      old_obj_bar
    } = this.state;

    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    return (
      <div className="plot">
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
        <ColorModalComponent
          {...{
            modalVisible: modalVisible_bar,
            handleCancel: this.modalContent_bar,
            handleOk: this.handleOk_bar,
            category_color: category_color_bar,
            coloArr: heatMapcoloArr,
            valueArr: new_heatMapColor,
            color_name: chartParam.color_name_bar,
            reset: resetColor_bar,
            old_obj: old_obj_bar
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
              className="plot-content-img-box pci-img-am5"
              id="plot-content-img-box"
            >
              <div
                id="chartdiv"
                style={{ height: height, width: width, paddingTop: "20px" }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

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
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name",
                        element_name: "分组颜色",
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContent,
                        isModal: true,
                        selectList: coloArr
                      }}
                    />
                    <ChartColorSelect
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "color_name_bar",
                        element_name: "柱形颜色",
                        formValueChange: this.formValueChange,
                        modalContent: this.modalContent_bar,
                        isModal: true,
                        selectList: heatMapcoloArr
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "grid_style",
                        element_name: "网格线样式",
                        selectArr: lineShapeArr,
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "grid_opacity",
                        element_name: "网格线透明度",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 1,
                        step: 0.1
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "inner_size",
                        element_name: "内径大小",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 100,
                        step: 10
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "out_size",
                        element_name: "外径大小",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 100,
                        step: 10
                      }}
                    />
                    <div
                      className="chart-color cancel-border-bottom"
                      style={{ marginTop: "30px", paddingBottom: 0 }}
                    >
                      <div className="chart-style-item1 new-chart-title">
                        Y轴范围
                      </div>
                      <div className="chart-style-item2">
                        <Input
                          value={chartParam.start_number}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "start_number",
                              "chartParam"
                            )
                          }
                          style={{ width: "60px", fontSize: "12px" }}
                          className="caption-item2"
                        />
                        <span
                          style={{ marginRight: "10px", marginLeft: "10px" }}
                        >
                          —
                        </span>
                        <Input
                          value={chartParam.end_number}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "end_number",
                              "chartParam"
                            )
                          }
                          style={{ width: "60px", fontSize: "12px" }}
                          className="caption-item2"
                        />
                        <Button
                          style={{ marginLeft: "5px", height: "35px" }}
                          onClick={this.submitClick}
                        >
                          确定
                        </Button>
                      </div>
                    </div>
                  </PanelList>
                )}

                {PanelContainer(
                  "X轴设置",
                  "xaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "Y轴设置",
                  "yaxisParam",
                  panelState,
                  chartOpen,
                  <PanelList>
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
                  </PanelList>
                )}

                {PanelContainer(
                  "分组设置",
                  "groupParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: groupParam,
                        param_name: "groupParam",
                        text_font: "group_font",
                        text_size: "group_size",
                        formValueChange: this.formValueChange,
                        classType: "group-text-color",
                        color_key: "group_color"
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "中心标签设置",
                  "labelParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <TagStyleComponent
                      {...{
                        param: labelParam,
                        param_name: "labelParam",
                        text_font: "label_font",
                        text_size: "label_size",
                        formValueChange: this.formValueChange,
                        classType: "label-text-color",
                        color_key: "label_color",
                        fontsize_list: fontsize_list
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

export default RingBarPlot;
