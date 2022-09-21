import React, { Component } from "react";
import * as d3 from "d3";
import { message } from "antd";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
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
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  coloArr,
  valueArr,
  TextStyleComponent,
  TagStyleComponent,
  ChartColorSelect,
  ChartSelectPlot,
  ChartRadioComponent,
  ChartSliderInputPlot,
  ColorColpickComponent,
  getTokenFn,
  downloadArr
} from "../common/analysisCommon/FormComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";

const imageArr = [
  { img: "straigh_line", value: "0" },
  { img: "short_straight_line", value: "10 10" },
  { img: "point", value: "2 2" },
  { img: "dash_dot", value: "10 10 2 2" },
  { img: "long_dash", value: "2 10 2 2" }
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

class Ridgeline extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      tab: 0,
      plot_file_path: "",
      submitState: 0,
      columns: [],
      data: [],
      activeKey: [],
      chartParam: {
        color_type: "more_color",
        color_name: "first_color",
        chart_sign_color: "#dddddd",
        opacity: "0.5",
        line_style: "0",
        line_style_color: "#000000"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 12,
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_text_size: 12,
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000",
        x_text_rotate: 0
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_text_size: 12,
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 120,
        right: 50,
        bottom: 80,
        left: 0
      },
      chartData: {},
      modalVisible: false,
      category_color: [],
      chartOpen: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("Ridgeline")) {
      this.setState(
        {
          ...getItem("Ridgeline")
        },
        () => {
          this.colorSelectWrap();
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
    let { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    };
    handleFetchGet(`${cloudApi.InteLayerAreaPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          chartData = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param.xaxisParam[key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param.yaxisParam[key] = value;
          }
        }
        let data = dataReorganization(
          data_file.show_data.length > 51
            ? data_file.show_data.slice(0, 51)
            : data_file.show_data
        );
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
            this.colorSelectWrap();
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
    const { chartData, margin, chartParam, category_color, old_obj } =
      this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        const yLinesArr = [];
        chartData.series.forEach(item => {
          yLinesArr.push(item.name);
        });
        const maxLength = d3.max(yLinesArr, item => {
          return item.length;
        });
        margin.left = 50 + maxLength * 8;

        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            yLinesArr,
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

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("Ridgeline");
  }

  createChart = () => {
    const {
      margin,
      width,
      height,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      chartData,
      category_color
    } = this.state;

    const overlap = 4;
    d3.selectAll(".ridgelinePlot").select("svg").remove();
    const svg = d3
      .select(".ridgelinePlot")
      .append("svg")
      .attr("id", "ridgelinePlot")
      .attr("width", width)
      .attr("height", height);

    const xScale = d3
      .scalePoint()
      .domain(chartData.category)
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scalePoint()
      .domain(chartData.series.map(d => d.name))
      .range([margin.top, height - margin.bottom]);

    const zScale = d3
      .scaleLinear()
      .domain([0, d3.max(chartData.series, d => d3.max(d.values))])
      .nice()
      .range([0, -overlap * yScale.step()]);

    const xAxis = d3.axisBottom(xScale).ticks(6).tickSize(5);
    const yAxis = d3.axisLeft(yScale).ticks(6).tickSize(5);

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("text-anchor", "middle")
          .attr(
            "transform",
            `rotate(${xaxisParam.x_text_rotate} ${
              xaxisParam.x_text_rotate == "90" ? -12 : -15
            } ${25})`
          )
          .attr("fill", xaxisParam.x_text_color)
          .attr("font-size", xaxisParam.x_text_size)
          .attr("font-family", xaxisParam.x_text_font);
      });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yaxisParam.y_text_color)
          .attr("font-size", yaxisParam.y_text_size)
          .attr("font-family", yaxisParam.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          margin.top / 2
        })`
      )
      .append("text")
      .text(themeParam.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeParam.main_title_color)
      .attr("font-size", themeParam.main_title_size)
      .attr("font-family", themeParam.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left) / 2 + margin.left},${
          height - margin.bottom + 80
        })`
      )
      .append("text")
      .text(xaxisParam.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", xaxisParam.x_title_color)
      .attr("font-size", xaxisParam.x_title_size)
      .attr("font-family", xaxisParam.x_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${15},${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yaxisParam.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", yaxisParam.y_title_color)
      .attr("font-size", yaxisParam.y_title_size)
      .attr("font-family", yaxisParam.y_title_font);

    const area = d3
      .area()
      .curve(d3.curveBasis)
      .defined(d => !isNaN(d))
      .x((d, i) => xScale(chartData.category[i]))
      .y0(0)
      .y1(d => zScale(d));

    const line = area.lineY1();

    const group = svg
      .append("g")
      .selectAll("g")
      .data(chartData.series)
      .join("g")
      .attr("transform", d => `translate(0,${yScale(d.name) + 1})`);

    if (chartParam.color_type == "more_color") {
      group
        .append("path")
        .attr("fill", (d, index) => {
          return category_color[index].color;
        })
        .attr("d", d => area(d.values))
        .attr("opacity", chartParam.opacity);
    } else {
      group
        .append("path")
        .attr("fill", chartParam.chart_sign_color)
        .attr("d", d => area(d.values))
        .attr("opacity", chartParam.opacity);
    }

    group
      .append("path")
      .attr("fill", "none")
      .attr("stroke", chartParam.line_style_color)
      .attr("stroke-dasharray", chartParam.line_style)
      .attr("d", d => line(d.values));
  };

  sampleFn = () => {
    handleFetchGet(cloudApi.InteLayerAreaPlot).then(res => {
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
            columns: dataSource.columns,
            data: dataSource.data,
            submitState: 0,
            chartData: plot_data
          },
          () => {
            this.resizeChange("color_name");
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

  formValueChange = (value, name, param, types) => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.createChart();
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateMethod(param);
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      if (types == "tag") {
        this.updateMethodTag(param);
      } else {
        if (name == "x_text_rotate") {
          d3.selectAll(".xAxis-container")
            .selectAll("text")
            .attr(
              "transform",
              `rotate(${value} ${value == "90" ? -12 : -15} ${25})`
            );
        } else {
          this.updateMethod(param);
        }
      }
    } else {
      yaxisParam[name] = value;
      if (types == "tag") {
        this.updateMethodTag(param);
      } else {
        this.updateMethod(param);
      }
    }
    this.setState(
      {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      () => {
        if (name == "color_type") {
          this.colorSelectWrap();
        }
        this.updateFn();
      }
    );
  };

  updateMethodTag = type => {
    const { xaxisParam, yaxisParam } = this.state;
    const charts = d3.select(".ridgelinePlot");
    if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-container")
        .selectAll("text")
        .attr("fill", xaxisParam.x_text_color)
        .attr("font-size", xaxisParam.x_text_size)
        .attr("font-family", xaxisParam.x_text_font);
    } else {
      charts
        .selectAll(".yAxis-container")
        .selectAll("text")
        .attr("fill", yaxisParam.y_text_color)
        .attr("font-size", yaxisParam.y_text_size)
        .attr("font-family", yaxisParam.y_text_font);
    }
  };

  updateMethod = type => {
    const { themeParam, xaxisParam, yaxisParam } = this.state;
    const charts = d3.select(".ridgelinePlot");
    if (type == "themeParam") {
      charts
        .selectAll(".main-title-container")
        .selectAll("text")
        .text(themeParam.main_title)
        .attr("fill", themeParam.main_title_color)
        .attr("font-size", themeParam.main_title_size)
        .attr("font-family", themeParam.main_title_font);
    } else if (type == "xaxisParam") {
      charts
        .selectAll(".xAxis-title-container")
        .selectAll("text")
        .text(xaxisParam.x_title)
        .attr("fill", xaxisParam.x_title_color)
        .attr("font-size", xaxisParam.x_title_size)
        .attr("font-family", xaxisParam.x_title_font);
    } else {
      charts
        .selectAll(".yAxis-title-container")
        .selectAll("text")
        .text(yaxisParam.y_title)
        .attr("fill", yaxisParam.y_title_color)
        .attr("font-size", yaxisParam.y_title_size)
        .attr("font-family", yaxisParam.y_title_font);
    }
  };

  colorSelectWrap = () => {
    const { chartParam, themeParam, xaxisParam, yaxisParam } = this.state;
    this.colorSelect(
      chartParam,
      "chart_sign_color",
      ".chartParam-color",
      "chartParam"
    );
    this.colorSelect(
      chartParam,
      "line_style_color",
      ".line-style-color",
      "chartParam"
    );
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".theme-color",
      "themeParam"
    );
    this.colorSelect(xaxisParam, "x_title_color", ".xaxis-color", "xaxisParam");
    this.colorSelect(yaxisParam, "y_title_color", ".yaxis-color", "yaxisParam");
    this.colorSelect(
      xaxisParam,
      "x_text_color",
      ".xaxis-text-color",
      "xaxisParam",
      "tag"
    );
    this.colorSelect(
      yaxisParam,
      "y_text_color",
      ".yaxis-text-color",
      "yaxisParam",
      "tag"
    );
  };

  colorSelect = (param, key, val, param_name, type) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        if (param_name == "chartParam") {
          this.createChart();
        } else {
          if (type == "tag") {
            this.updateMethodTag(param_name);
          } else {
            this.updateMethod(param_name);
          }
        }
        this.forceUpdate();
        this.updateFn();
        $(val).colpickHide();
      }
    });
  };

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.InteLayerAreaPlot, this.paramsFn(false)).then(
      res => {
        if (res.data.code === 2000) {
          this.saveArg();
          this.resizeChange();
        } else {
          message.error(res.data.message);
        }
      }
    );
  });

  paramsFn = submit => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      plot_file_path,
      project_id
    } = this.state;
    let params = {};
    params.plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  submitImg = () => {
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InteLayerAreaPlot, this.paramsFn(true)).then(
      res => {
        if (res.data.code === 2000) {
          let chartData = res.data.plot_data.plot_data;
          this.setState(
            {
              submitState: 1,
              tab: 1,
              chartOpen: true,
              project_id: res.data.project_id,
              chartData: chartData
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
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      chartData: stateValue.chartData,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,
      old_obj: stateValue.old_obj
    };
    setItem("Ridgeline", plotparams);
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#ridgelinePlot");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "交互分层面积图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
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
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      modalVisible,
      category_color,
      chartOpen,
      activeKey,
      resetColor,
      old_obj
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
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box" id="plot-content-img-box">
              <div className="chart-conteiner">
                <div className="ridgelinePlot"></div>
              </div>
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
                    <ChartRadioComponent
                      {...{
                        param_name: "chartParam",
                        param: chartParam,
                        name: "color_type",
                        element_name: "颜色模式",
                        formValueChange: this.formValueChange,
                        radioArr: [
                          { name: "彩色", value: "more_color" },
                          { name: "单色", value: "sign_color" }
                        ]
                      }}
                    />

                    {chartParam.color_type == "more_color" ? (
                      <ChartColorSelect
                        {...{
                          param: chartParam,
                          param_name: "chartParam",
                          name: "color_name",
                          formValueChange: this.formValueChange,
                          selectList: coloArr,
                          isModal: true,
                          modalContent: this.modalContent
                        }}
                      />
                    ) : (
                      <ColorColpickComponent
                        {...{
                          classType: "chartParam-color",
                          colpick_color: chartParam.chart_sign_color,
                          title: "图表颜色"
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
                        step: 0.1
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param_name: "chartParam",
                        param: chartParam,
                        name: "line_style",
                        formValueChange: this.formValueChange,
                        element_name: "线条样式",
                        selectArr: lineShapeArr
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "line-style-color",
                        colpick_color: chartParam.line_style_color,
                        isChart: true,
                        title: "线条颜色"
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
                        color_key: "main_title_color"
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
                        color_key: "x_title_color"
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
                        isTag: true
                      }}
                    />
                    <ChartSelectPlot
                      {...{
                        param_name: "xaxisParam",
                        param: xaxisParam,
                        name: "x_text_rotate",
                        formValueChange: this.formValueChange,
                        element_name: "角度",
                        selectArr: [0, 30, 45, 60, 90],
                        style: { paddingTop: 0 }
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
                        title: "y_title",
                        title_font: "y_title_font",
                        title_size: "y_title_size",
                        formValueChange: this.formValueChange,
                        classType: "yaxis-color",
                        color_key: "y_title_color"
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
                        isTag: true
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

export default Ridgeline;
