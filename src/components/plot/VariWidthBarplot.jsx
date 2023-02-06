import React, { Component } from "react";
import Highcharts from "highcharts";
import VariwideLib from "highcharts/modules/variwide";

import $ from "jquery";
import { Collapse, Icon, message, Spin, Tabs } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  discreateColorSpecies,
} from "../../utils/colorsSet";

import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson,
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";

import { font_list } from "../../utils/commonData";
import "./../../style/diffVenn.less";

import cloudApi from "../../fetch/newCloudPlot";

import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  FontSizeComponent,
  discreteColorsCollection,
  SelectComponent,
} from "../common/plotCommon/PlotComponent";
import {
  InputAddonComponent,
  MultiCheckboxComponent,
  SelectIconColumnStyle,
} from "../common/analysisCommon/FormComponent";

import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import { history } from "../../App";
const { Panel } = Collapse;
VariwideLib(Highcharts);
const chartColorArrs = [...discreteColors_first, ...discreateColorIconSpecies];
const discreteColors = {
  ...discreteColorsCollection,
  ...discreateColorSpecies,
};

export default class VariWidthBarplot extends Component {
  state = {
    tab: 0,
    columns: [],
    dataSource: [],
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    updateTxt: "更新绘图",
    tableVisible: false,
    activeKey: [],
    chartType: "variwide",
    chartColor: "NPG",
    numberVisible: false,
    add_grid: true,

    checkedArr: [
      {
        txt: "添加网络线",
        checked: true,
      },
      {
        txt: "显示数值",
        checked: false,
      },
    ],

    main_title: "",
    main_title_color: "#333333",
    main_title_size: "12",
    main_title_font: "Arial",

    x_title: "",
    x_title_font: "Arial",
    x_title_size: 12,
    x_text_size: 12,
    x_text_font: "Arial",
    x_text_rotate: 0,
    x_title_color: "#333333",
    x_text_color: "#000000",

    y_title: "",
    y_title_font: "Arial",
    y_title_size: 12,
    y_text_size: 12,
    y_text_font: "Arial",
    y_title_color: "#333333",
    y_text_color: "#000000",

    // legend_title: "44444444",
    // legend_title_font: "Arial",
    // legend_title_size: 12,
    // legend_title_color: "#000000",
    // legend_text_font: "Arial",
    // legend_text_size: 12,
    // legend_text_color: "#000000",
  };
  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id,
      });
    } else if (sessionStorage.getItem("VariWidthBarplot")) {
      this.setState(
        {
          ...JSON.parse(sessionStorage.getItem("VariWidthBarplot")),
        },
        () => {
          this.drawVariwide();
          this.collapseChange(this.state.activeKey);
        }
      );
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
    sessionStorage.removeItem("VariWidthBarplot");
  }

  // 示例接口
  sampleFn = (type) => {
    handleFetchGet(cloudApi.VariWidthBarplot)
      .then(({ data }) => {
        if (data.code === 2000) {
          let obj = {};
          if (type === "default") {
            const tableObj = columnsData(data.input);
            console.log(111);
            obj = {
              downloadUrl: {
                ...data.sample_data,
              },
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input.data_path,
              barData: data.plot_data.barData,
            };
          }
          obj.submitState = 0;
          this.setState(obj, () => {
            if (data.code === 2000 && type === "default") {
              this.updateFn();
              this.drawVariwide();
            }
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取数据失败！");
      });
  };

  // 提交分析
  submitImg = () => {
    const { loading, plot_file_path } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    }

    let params = this.saveArg();

    this.setState({
      submitState: 2,
    });
    console.log(params);
    handleFetchPostJson(cloudApi.VariWidthBarplot, {
      input: plot_file_path,
      plot_param: params,
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          // cloudPlotMsgSuccess(data.project_id)
          let obj = {};
          obj = {
            updateState: 2,
            barData: data.plot_data.bardata,
            submitState: 1,
            tab: 1,
            project_id: data.project_id,
          };
          console.log(obj);
          this.setState(obj, () => {
            if (data.code === 2000) {
              this.updateFn();
              this.drawVariwide();
            }
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            loading: false,
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "VariWidthBarplot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch((err) => {
        this.setState({
          submitState: 0,
          loading: false,
        });
      });
  };

  // 结果预览
  resultPreview = (id) => {
    handleFetchGet(`${cloudApi.VariWidthBarplot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const tableObj = columnsData(data.input);

          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data,
              },
              ...data.param_data,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              plot_file_path: data.input.path,
              barData: data.plot_data.bardata,
            },
            () => {
              sessionStorage.setItem(
                "VariWidthBarplot",
                JSON.stringify(this.state)
              );
              this.drawVariwide();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        message.error("获取失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (!project_id) return;
    handleFetchPut(cloudApi.VariWidthBarplot, {
      project_id: project_id,
      plot_param: {
        ...this.saveArg(),
      },
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          sessionStorage.setItem(
            "VariWidthBarplot",
            JSON.stringify(this.state)
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(() => {
        message.error("更新失败！");
      });
  };

  // 下载
  downloadButton = (value) => {
    const svg = document.querySelector("#plot-variwide svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "VariWidthBarplot",
      type: value,
      size: [svg.clientWidth, svg.clientHeight],
    }).then((res) => {
      window.location.href = res.data.file_url;
    });
  };

  collapseChange = (key) => {
    this.setState({
      activeKey: key,
    });
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#variwide-chart-color",
          "chartSet",
          "chartColor"
        );
      });
    }
    if (key.includes("subtitleSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-main-title-color",
          "subtitleSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-x-title-color",
          "XSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("XSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-xset-color", "XSet", "x_text_color");
      });
    }
    if (key.includes("YSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#chartSet-y-title-color",
          "YSet",
          "y_title_color"
        );
      });
    }
    if (key.includes("YSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-yset-color", "YSet", "y_text_color");
      });
    }
    // if (key.includes("legendSet")) {
    //   this.setState({}, () => {
    //     this.bindColpickMethods(
    //       "#chartSet-legendSet-title-color",
    //       "legendSet",
    //       "legend_title_color"
    //     );
    //   });
    // }
    // if (key.includes("legendSet")) {
    //   this.setState({}, () => {
    //     this.bindColpickMethods(
    //       "#chartSet-legendSet-color",
    //       "legendSet",
    //       "legend_text_color"
    //     );
    //   });
    // }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }

        this.setState(
          {
            [name]: "#" + hex,
          },
          () => {
            this.updateFn();
            this.drawVariwide();
          }
        );
        $(el).colpickHide();
      },
    });
  };

  drawVariwide = () => {
    const {
      columns,
      chartColor,
      add_grid,
      numberVisible,
      chartType,

      main_title,
      main_title_color,
      main_title_size,
      main_title_font,

      x_title,
      x_title_font,
      x_title_size,
      x_text_size,
      x_text_font,
      x_text_rotate,
      x_title_color,
      x_text_color,

      y_title,
      y_title_font,
      y_title_size,
      y_text_size,
      y_text_font,
      y_title_color,
      y_text_color,

      legend_title,
      legend_title_font,
      legend_title_size,
      legend_title_color,
      legend_text_font,
      legend_text_size,
      legend_text_color,
      barData,
    } = this.state;
    Highcharts.chart("plot-variwide", {
      chart: {
        type: chartType,
      },
      colors: discreteColors[chartColor],
      title: {
        text: main_title,
        style: {
          color: main_title_color,
          fontSize: main_title_size,
          fontFamily: main_title_font,
        },
      },
      tooltip: {
        // formatter: function () {
        //   console.log(this);
        //   return `
        //   <b>${this.point.name}</b><br/>
        //   <b></b>
        //   `;
        // },
        // pointFormatter: function (point) {
        //   console.log(point);
        //   return point.x;
        // },
        pointFormat: "<b>{point.y}</b><br>" + "<b>{point.z}</b><br>",
      },
      xAxis: {
        type: "category",
        title: {
          text: x_title,
          style: {
            color: x_title_color,
            fontSize: x_title_size,
            fontFamily: x_title_font,
          },
        },
        labels: {
          rotation: Number(x_text_rotate),
          style: {
            color: x_text_color,
            fontSize: x_text_size,
            fontFamily: x_text_font,
          },
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666",
      },

      yAxis: {
        title: {
          text: y_title,
          style: {
            color: y_title_color,
            fontSize: y_title_size,
            fontFamily: y_title_font,
          },
        },
        labels: {
          style: {
            color: y_text_color,
            fontSize: y_text_size,
            fontFamily: y_text_font,
          },
        },
        lineWidth: 1,
        gridLineColor: "#e6e6e6",
        gridLineWidth: add_grid ? 1 : 0,
        tickWidth: 1,
        lineColor: "#666",
        tickColor: "#666",
      },
      legend: {
        enabled: false,
        //   layout: "vertical",
        //   align: "right",
        //   verticalAlign: "top",
        //   title: {
        //     text: legend_title,
        //     style: {
        //       color: legend_title_color,
        //       fontSize: legend_title_size,
        //       fontFamily: legend_title_font,
        //     },
        //   },
        //   itemStyle: {
        //     color: legend_text_color,
        //     fontSize: legend_text_size,
        //     fontFamily: legend_text_font,
        //   },
      },

      plotOptions: {
        variwide: {
          dataLabels: {
            enabled: numberVisible,
            // format: `:{point.y},  {point.z}`,
            formatter: function () {
              return `${columns[1].title}: ${this.point.y}<br/>${columns[2].title}: ${this.point.z}`;
            },

            style: {
              fontWeight: 0,
              fontSize: "10px",
              color: "#000000",
            },
          },
        },
        series: {
          colorByPoint: true,
          //   colors: ["red", "blue"],
        },
      },
      series: [
        {
          data: barData,
        },
      ],
      credits: {
        enabled: false,
      },
    });
  };

  checkboxChartChange = (value, index) => {
    const { checkedArr } = this.state;
    checkedArr[index].checked = value;
    this.setState(
      {
        checkedArr,
        add_grid: checkedArr[0].checked ? true : false,
        numberVisible: checkedArr[1].checked ? true : false,
      },
      () => {
        this.updateFn();
        this.drawVariwide();
      }
    );
  };

  tabFn = (index) => {
    this.setState({
      tab: index,
    });
  };
  selectChange = (value, name, type) => {
    this.setState(
      {
        [name]: value,
      },
      () => {
        this.updateFn();
        this.drawVariwide();
      }
    );
  };
  inputChange = (value, name) => {
    let obj = {};
    this.setState({
      [name]: value,
      ...obj,
      update: true,
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.updateFn();
        this.drawVariwide();
      }
      this.setState({
        update: false,
      });
    }, 1000);
  };
  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path,
      });
    }
  };

  saveArg = () => {
    const {
      tab,
      loading,
      iconArr,
      plot_file_path,
      plotImg,
      submitState,
      updateState,
      columns,
      dataSource,
      downloadUrl,
      project_id,
      updateTxt,
      tableVisible,
      uploadState1,
      activeKey,
      plot_data,
      barData,

      ...other
    } = this.state;
    return other;
  };

  render() {
    const {
      tab,
      loading,
      project_id,
      updateState,
      plot_file_path,
      submitState,
      dataSource,
      columns,
      activeKey,
      checkedArr,

      chartColor,

      main_title_color,
      main_title_font,
      main_title_size,
      main_title,

      x_title,
      x_title_font,
      x_title_size,
      x_text_size,
      x_text_font,
      x_title_color,
      x_text_color,
      x_text_rotate,

      y_title,
      y_title_font,
      y_title_size,
      y_text_size,
      y_text_font,
      y_title_color,
      y_text_color,

      legend_title,
      legend_title_font,
      legend_title_size,
      legend_title_color,
      legend_text_font,
      legend_text_size,
      legend_text_color,
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={false}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            <div
              id="plot-variwide"
              style={{
                position: "relative",
                height: "calc(100% - 88px)",
                marginTop: 10,
              }}
            ></div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <SelectIconColumnStyle
                    value={chartColor}
                    labelName="图表颜色"
                    colorsArr={chartColorArrs}
                    selectChartChange={(value) =>
                      this.selectChange(value, "chartColor")
                    }
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 5,
                      marginBottom: 24,
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 28,
                    }}
                    labelNameStyle={{
                      marginRight: 15,
                    }}
                  />
                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={checkedArr}
                    checkboxChartChange={this.checkboxChartChange}
                    checkedContainer={{ marginTop: 8, marginLeft: 5 }}
                    checkedStyle={{ marginLeft: 34 }}
                    checkboxStyle={{ marginBottom: 8, marginRight: 5 }}
                    labelNameStyle={{ marginRight: 10 }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">文本样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 15,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />{" "}
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "subtitleSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 20,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 20,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={main_title_color}
                    labelName="颜色"
                    colorClass="chartSet-main-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 15,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="XSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={x_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "x_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "XSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_title_color}
                    labelName="颜色"
                    colorClass="chartSet-x-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_text_size" : "x_text_font";
                      this.selectChange(value, font, "XSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={x_text_color}
                    labelName="颜色"
                    colorClass="chartSet-xset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <SelectComponent
                    labelName="角度"
                    value={x_text_rotate}
                    selectArr={["0", "30", "45", "60", "90"]}
                    selectChange={(value) =>
                      this.selectChange(value, "x_text_rotate")
                    }
                    selectStyle={{
                      marginLeft: 32,
                      width: 210,
                    }}
                    selectBox={{
                      paddingLeft: 10,
                      marginTop: 20,
                    }}
                    labelNameStyle={{
                      marginRight: 30,
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="YSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={y_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "y_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "YSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_title_color}
                    labelName="颜色"
                    colorClass="chartSet-y-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_text_size" : "y_text_font";
                      this.selectChange(value, font, "YSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={y_text_color}
                    labelName="颜色"
                    colorClass="chartSet-yset-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel>
                {/* <Panel
                  className="header-new-location-set"
                  key="legendSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图例设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0,
                  }}
                >
                  <div className="subtitle-txt-style">标题样式</div>
                  <InputAddonComponent
                    labelName="标题"
                    value={legend_title}
                    inputAddonStyle={{
                      paddingLeft: 10,
                      marginTop: 5,
                      marginBottom: 24,
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "legend_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legend_title_size}
                    familyValue={legend_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_title_size"
                          : "legend_title_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 15,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 15,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legend_title_color}
                    labelName="颜色"
                    colorClass="chartSet-legendSet-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 25,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                  <div className="subtitle-txt-style">标签样式</div>
                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={legend_text_size}
                    familyValue={legend_text_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size"
                          ? "legend_text_size"
                          : "legend_text_font";
                      this.selectChange(value, font, "legendSet");
                    }}
                    fontStyle={{
                      paddingLeft: 5,
                      marginTop: 20,
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5,
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0,
                    }}
                    selectSizeStyle={{
                      width: 65,
                    }}
                  />
                  <CustomColorComponent
                    colorBg={legend_text_color}
                    labelName="颜色"
                    colorClass="chartSet-legendSet-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 10,
                      marginBottom: 5,
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0,
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff",
                    }}
                  />
                </Panel> */}
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
