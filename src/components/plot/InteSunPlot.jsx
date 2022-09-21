import React, { Component } from "react";
import Highcharts from "highcharts";
import sunburst from "highcharts/modules/sunburst";
import { message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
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
  TagStyleComponent,
  TextStyleComponent,
  valueArr,
  coloArr,
  ChartColorSelect,
  ChartCheckComponent,
  ChartSliderInputPlot,
  getTokenFn,
  downloadArr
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
sunburst(Highcharts);

class InteSunPlot extends Component {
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
        color_name: "first_color",
        opacity: 1
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: 14,
        main_title_color: "#000000"
      },
      tagParam: {
        tag_font: "Arial",
        tag_color: "#ffffff",
        tag_size: 14,
        tag_enabled: true
      },
      width: 0,
      height: 0,
      plot_data: [],
      chartOpen: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("InteSunPlot")) {
      this.setState(
        {
          ...getItem("InteSunPlot")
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
    let { chartParam, themeParam, tagParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      tagParam: tagParam
    };
    handleFetchGet(`${cloudApi.InteSunPlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          plot_data = res.data.plot_data.plot_data,
          param_data = res.data.param_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param.themeParam[key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param.tagParam[key] = value;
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
    const { plot_data, chartParam, category_color, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let new_arr = [];
        if (category_color.length == 0 || name == "color_name") {
          plot_data.forEach(item => {
            if (item.value == undefined && item.parent !== "") {
              new_arr.push(item);
            }
          });
          let color_arr = valueArr[chartParam.color_name];
          const category_color_arr = getCategoryMethod(
            new_arr,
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
    removeItem("InteSunPlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.InteSunPlot).then(res => {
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
            plot_data: plot_data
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

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
    this.updateMethod(param, name);
    this.updateFn();
  };

  updateMethod = (type, name) => {
    const { chartParam, themeParam, tagParam } = this.state;
    if (type == "chartParam") {
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.InteSunPlot.update({
          series: [
            {
              opacity: chartParam.opacity
            }
          ]
        });
      }
    } else if (type == "themeParam") {
      this.InteSunPlot.update({
        title: {
          text: themeParam.main_title,
          style: {
            color: themeParam.main_title_color,
            fontSize: themeParam.main_title_size,
            fontFamily: themeParam.main_title_font
          }
        }
      });
    } else {
      if (name == "tag_enabled") {
        this.InteSunPlot.update({
          series: [
            {
              dataLabels: {
                enabled: tagParam.tag_enabled
              }
            }
          ]
        });
      } else {
        this.InteSunPlot.update({
          series: [
            {
              dataLabels: {
                style: {
                  color: tagParam.tag_color,
                  fontFamily: tagParam.tag_font,
                  fontSize: tagParam.tag_size
                }
              }
            }
          ]
        });
      }
    }
    if (name == "tag_enabled") {
      this.setState({}, () => {
        this.colorSelectWrap();
      });
    }
  };

  colorSelectWrap = () => {
    const { themeParam, tagParam } = this.state;
    this.colorSelect(
      themeParam,
      "main_title_color",
      ".theme-color",
      "themeParam"
    );
    this.colorSelect(tagParam, "tag_color", ".tag-text-color", "tagParam");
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

  updateFn = debounceOther(() => {
    handleFetchPut(cloudApi.InteSunPlot, this.paramsFn(false)).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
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
    const { chartParam, themeParam, tagParam, plot_file_path, project_id } =
      this.state;
    let params = {};
    params.plot_param = Object.assign({}, chartParam, themeParam, tagParam);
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
    handleFetchPostJson(cloudApi.InteSunPlot, this.paramsFn(true)).then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.plot_data.plot_data;
        this.setState(
          {
            submitState: 1,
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
          submitState: 0
        });
        message.error(res.data.message);
      }
    });
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      themeParam: stateValue.themeParam,
      tagParam: stateValue.tagParam,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_file_path: stateValue.plot_file_path,
      plot_data: stateValue.plot_data,
      chartOpen: stateValue.chartOpen,
      tab: stateValue.tab,
      old_obj: stateValue.old_obj
    };
    setItem("InteSunPlot", plotparams);
  };

  createChart = () => {
    const { plot_data, chartParam, themeParam, tagParam, category_color } =
      this.state;
    const new_color = [];
    category_color.forEach(item => {
      new_color.push(item.color);
    });
    new_color.unshift("transparent");
    this.InteSunPlot = Highcharts.chart("InteSunPlot", {
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      colors: new_color,
      credits: { enabled: false },
      exporting: {
        enabled: false
      },
      series: [
        {
          type: "sunburst",
          data: plot_data,
          allowDrillToNode: true,
          cursor: "pointer",
          opacity: chartParam.opacity,
          dataLabels: {
            formatter: function () {
              var shape = this.point.node.shapeArgs;
              var innerArcFraction = (shape.end - shape.start) / (2 * Math.PI);
              var perimeter = 2 * Math.PI * shape.innerR;
              var innerArcPixels = innerArcFraction * perimeter;
              if (innerArcPixels > 16) {
                return this.point.name;
              }
            },
            enabled: tagParam.tag_enabled,
            style: {
              color: tagParam.tag_color,
              fontFamily: tagParam.tag_font,
              fontSize: tagParam.tag_size
            }
          },
          levels: [
            {
              level: 2,
              colorByPoint: true,
              dataLabels: {
                rotationMode: "parallel"
              }
            },
            {
              level: 3,
              colorVariation: {
                key: "brightness",
                to: -0.5
              }
            },
            {
              level: 4,
              colorVariation: {
                key: "brightness",
                to: 0.5
              }
            }
          ]
        }
      ],
      tooltip: {
        headerFormat: "",
        pointFormat: "<b>{point.name}</b>的值是：<b>{point.value}</b>"
      }
    });
    $("tspan.highcharts-text-outline").css("fill", "none");
    $("tspan.highcharts-text-outline").css("stroke", "none");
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
      prefix: "旭日图",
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
      width,
      height,
      tab,
      plot_file_path,
      columns,
      data,
      submitState,
      chartParam,
      themeParam,
      tagParam,
      chartOpen,
      activeKey,
      category_color,
      modalVisible,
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
              <div
                className="InteSunPlot"
                id="InteSunPlot"
                style={{ width: width, height: height, marginTop: "20px" }}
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
                  "标签设置",
                  "tagParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartCheckComponent
                      {...{
                        param: tagParam,
                        param_name: "tagParam",
                        name: "tag_enabled",
                        element_name: "标签",
                        check_name: "显示",
                        formValueChange: this.formValueChange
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
                          styleOther: { marginTop: "30px" }
                        }}
                      />
                    )}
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

export default InteSunPlot;
